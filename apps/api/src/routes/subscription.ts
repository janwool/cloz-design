import { Router } from 'express';
import Stripe from 'stripe';
import { Subscription } from '../models/Subscription';
import { User } from '../models/User';
import { AppError } from '../middleware/errorHandler';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16'
});

const PLAN_PRICES = {
  pro: process.env.STRIPE_PRO_PRICE_ID || '',
  business: process.env.STRIPE_BUSINESS_PRICE_ID || ''
};

router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const subscription = await Subscription.findOne({ userId: req.user._id });

    if (!subscription) {
      return res.json({
        plan: 'free',
        status: 'active',
        usage: {
          projects: { used: 0, limit: 3 },
          exports: { used: 0, limit: 10 },
          storage: { used: 0, limit: 100 },
          aiGenerations: { used: 0, limit: 0 }
        }
      });
    }

    res.json({ subscription });
  } catch (error) {
    next(error);
  }
});

router.post('/checkout', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { plan, successUrl, cancelUrl } = req.body;

    if (!['pro', 'business'].includes(plan)) {
      throw new AppError('Invalid plan', 400);
    }

    let subscription = await Subscription.findOne({ userId: req.user._id });

    if (!subscription) {
      const customer = await stripe.customers.create({
        email: req.user.email,
        metadata: { userId: req.user._id.toString() }
      });

      subscription = await Subscription.create({
        userId: req.user._id,
        plan: 'free',
        status: 'active',
        stripeCustomerId: customer.id
      });

      await User.findByIdAndUpdate(req.user._id, {
        'subscription.stripeCustomerId': customer.id
      });
    }

    const session = await stripe.checkout.sessions.create({
      customer: subscription.stripeCustomerId,
      line_items: [
        {
          price: PLAN_PRICES[plan as keyof typeof PLAN_PRICES],
          quantity: 1
        }
      ],
      mode: 'subscription',
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        userId: req.user._id.toString(),
        plan
      }
    });

    res.json({ sessionId: session.id, url: session.url });
  } catch (error) {
    next(error);
  }
});

router.post('/portal', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const subscription = await Subscription.findOne({ userId: req.user._id });

    if (!subscription?.stripeCustomerId) {
      throw new AppError('No subscription found', 404);
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: subscription.stripeCustomerId,
      return_url: req.body.returnUrl
    });

    res.json({ url: session.url });
  } catch (error) {
    next(error);
  }
});

router.post('/webhook', async (req, res, next) => {
  try {
    const sig = req.headers['stripe-signature'] as string;
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

    let event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    } catch (err: any) {
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        const plan = session.metadata?.plan;

        if (userId && plan) {
          await Subscription.findOneAndUpdate(
            { userId },
            {
              plan,
              status: 'active',
              stripeSubscriptionId: session.subscription as string,
              currentPeriodStart: new Date(),
              currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
            }
          );

          await User.findByIdAndUpdate(userId, {
            'subscription.plan': plan,
            'subscription.status': 'active'
          });
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;

        await Subscription.findOneAndUpdate(
          { stripeCustomerId: customerId },
          { status: 'past_due' }
        );
        break;
      }

      case 'customer.subscription.deleted': {
        const stripeSubscription = event.data.object as Stripe.Subscription;
        const customerId = stripeSubscription.customer as string;

        await Subscription.findOneAndUpdate(
          { stripeCustomerId: customerId },
          {
            plan: 'free',
            status: 'canceled',
            stripeSubscriptionId: undefined
          }
        );

        const subscription = await Subscription.findOne({ stripeCustomerId: customerId });
        if (subscription) {
          await User.findByIdAndUpdate(subscription.userId, {
            'subscription.plan': 'free',
            'subscription.status': 'canceled'
          });
        }
        break;
      }
    }

    res.json({ received: true });
  } catch (error) {
    next(error);
  }
});

export default router;
