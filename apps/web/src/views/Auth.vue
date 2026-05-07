<template>
  <div class="auth-page">
    <div class="auth-wrapper">
      <div class="brand-panel">
        <div class="brand-logo">
          <span class="brand-logo-text">Cloz<span class="brand-logo-dot"></span></span>
        </div>
        <div class="brand-quote">
          <blockquote>"The future of fashion design is here. Create, visualize, and share your designs in 3D."</blockquote>
          <div class="quote-attribution">— The Cloz Design Team</div>
        </div>
        <div class="brand-footer">
          <div class="brand-footer-stat">
            <div class="brand-footer-avatars">
              <div class="brand-footer-avatar" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);"></div>
              <div class="brand-footer-avatar" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); margin-left: -8px;"></div>
              <div class="brand-footer-avatar" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); margin-left: -8px;"></div>
            </div>
            <span>50K+ designers trust Cloz</span>
          </div>
        </div>
      </div>

      <div class="form-panel">
        <div class="form-container">
          <div class="form-header">
            <h1>{{ isSignUp ? 'Create your account' : 'Welcome back' }}</h1>
            <p>{{ isSignUp ? 'Start designing in 3D today' : 'Sign in to continue designing' }}</p>
          </div>

          <div class="oauth-buttons">
            <button class="oauth-btn google" @click="loginWithGoogle">
              <svg width="18" height="18" viewBox="0 0 18 18">
                <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.842 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"/>
                <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.58-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"/>
                <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"/>
                <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"/>
              </svg>
              Continue with Google
            </button>
            <button class="oauth-btn github" @click="loginWithGithub">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
                <path fill-rule="evenodd" clip-rule="evenodd" d="M9 0C4.027 0 0 4.027 0 9c0 3.975 2.578 7.347 6.154 8.54.45.082.617-.195.617-.433 0-.213-.008-.778-.012-1.527-2.503.543-3.031-1.207-3.031-1.207-.41-1.04-1-1.317-1-1.317-.817-.558.062-.547.062-.547.903.064 1.378.927 1.378.927.803 1.375 2.107.978 2.62.747.082-.58.314-.978.571-1.203-1.998-.227-4.1-.999-4.1-4.447 0-.982.351-1.785.927-2.415-.093-.228-.402-1.143.088-2.383 0 0 .756-.242 2.475.922A8.65 8.65 0 0 1 9 4.354c.772.003 1.55.104 2.277.307 1.718-1.164 2.473-.922 2.473-.922.491 1.24.182 2.155.09 2.383.576.63.925 1.433.925 2.415 0 3.456-2.105 4.218-4.11 4.44.323.278.61.825.61 1.663 0 1.2-.01 2.168-.01 2.463 0 .24.157.518 1.06.43C15.425 16.343 18 12.973 18 9c0-4.973-4.027-9-9-9z"/>
              </svg>
              Continue with GitHub
            </button>
          </div>

          <div class="divider">
            <span>or</span>
          </div>

          <form @submit.prevent="handleSubmit" class="auth-form">
            <div v-if="isSignUp" class="form-row">
              <div class="form-group">
                <label>First Name</label>
                <input
                  v-model="form.firstName"
                  type="text"
                  placeholder="John"
                  required
                />
              </div>
              <div class="form-group">
                <label>Last Name</label>
                <input
                  v-model="form.lastName"
                  type="text"
                  placeholder="Doe"
                  required
                />
              </div>
            </div>

            <div class="form-group">
              <label>Email</label>
              <input
                v-model="form.email"
                type="email"
                placeholder="you@example.com"
                required
              />
            </div>

            <div class="form-group">
              <label>Password</label>
              <input
                v-model="form.password"
                type="password"
                placeholder="••••••••"
                required
                minlength="8"
              />
              <span v-if="isSignUp" class="field-hint">At least 8 characters</span>
            </div>

            <div v-if="error" class="error-message">
              {{ error }}
            </div>

            <button
              type="submit"
              class="submit-btn"
              :disabled="authStore.loading"
            >
              <span v-if="authStore.loading" class="spinner"></span>
              <span v-else>{{ isSignUp ? 'Create Account' : 'Sign In' }}</span>
            </button>
          </form>

          <div class="form-footer">
            <p v-if="isSignUp">
              Already have an account?
              <a href="#" @click.prevent="toggleMode">Sign in</a>
            </p>
            <p v-else>
              Don't have an account?
              <a href="#" @click.prevent="toggleMode">Create one</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from '@/router/mpa-compat';
import { useAuthStore } from '@stores/auth';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const isSignUp = ref(false);
const error = computed(() => authStore.error);

const form = ref({
  email: '',
  password: '',
  firstName: '',
  lastName: ''
});

onMounted(() => {
  if (route.query.signup === 'true') {
    isSignUp.value = true;
  }
});

const toggleMode = () => {
  isSignUp.value = !isSignUp.value;
  authStore.error = null;
};

const handleSubmit = async () => {
  try {
    if (isSignUp.value) {
      await authStore.register(
        form.value.email,
        form.value.password,
        form.value.firstName,
        form.value.lastName
      );
    } else {
      await authStore.login(form.value.email, form.value.password);
    }

    const redirect = route.query.redirect as string;
    router.push(redirect || '/dashboard');
  } catch (err) {
    // Error is handled by store
  }
};

const loginWithGoogle = () => {
  // TODO: Implement OAuth
  console.log('Google login');
};

const loginWithGithub = () => {
  // TODO: Implement OAuth
  console.log('GitHub login');
};
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
}

.auth-wrapper {
  display: flex;
  width: 100%;
  min-height: 100vh;
}

.brand-panel {
  width: 45%;
  background: var(--dark);
  color: #fff;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 40px 48px;
  overflow: hidden;
  flex-shrink: 0;
}

.brand-panel::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
  background-size: 60px 60px;
  pointer-events: none;
}

.brand-logo {
  position: relative;
  z-index: 1;
}

.brand-logo-text {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 26px;
  color: #fff;
  letter-spacing: -0.02em;
}

.brand-logo-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  background: var(--accent);
  border-radius: 50%;
  margin-left: 2px;
}

.brand-quote {
  position: relative;
  z-index: 1;
  max-width: 380px;
}

.brand-quote blockquote {
  font-family: var(--font-display);
  font-size: 32px;
  font-weight: 400;
  font-style: italic;
  line-height: 1.35;
  color: rgba(255,255,255,0.9);
}

.quote-attribution {
  margin-top: 20px;
  font-size: 13px;
  color: rgba(255,255,255,0.4);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.brand-footer {
  position: relative;
  z-index: 1;
}

.brand-footer-stat {
  display: flex;
  align-items: center;
  gap: 16px;
}

.brand-footer-avatars {
  display: flex;
}

.brand-footer-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid var(--dark);
}

.brand-footer span {
  font-size: 13px;
  color: rgba(255,255,255,0.6);
}

.form-panel {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  background: var(--bg);
}

.form-container {
  width: 100%;
  max-width: 400px;
}

.form-header {
  text-align: center;
  margin-bottom: 32px;
}

.form-header h1 {
  font-family: var(--font-display);
  font-size: 32px;
  font-weight: 600;
  color: var(--dark);
  margin-bottom: 8px;
}

.form-header p {
  font-size: 15px;
  color: var(--text-secondary);
}

.oauth-buttons {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.oauth-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 12px 24px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-weight: 500;
  color: var(--text);
  transition: all 0.2s;
}

.oauth-btn:hover {
  background: var(--bg-warm);
  border-color: var(--text-muted);
}

.divider {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
  color: var(--text-muted);
  font-size: 13px;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--border);
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
}

.form-group input {
  padding: 12px 16px;
  font-size: 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--text);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.form-group input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-glow);
}

.field-hint {
  font-size: 12px;
  color: var(--text-muted);
}

.error-message {
  padding: 12px 16px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: var(--radius-sm);
  color: #dc2626;
  font-size: 13px;
}

.submit-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px 24px;
  background: var(--accent);
  color: #fff;
  border: none;
  border-radius: var(--radius-sm);
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.25s;
}

.submit-btn:hover:not(:disabled) {
  background: var(--accent-hover);
  transform: translateY(-1px);
}

.submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.form-footer {
  margin-top: 24px;
  text-align: center;
  font-size: 14px;
  color: var(--text-secondary);
}

.form-footer a {
  color: var(--accent);
  font-weight: 500;
}

.form-footer a:hover {
  text-decoration: underline;
}

@media (max-width: 768px) {
  .brand-panel {
    display: none;
  }

  .form-panel {
    padding: 24px;
  }
}
</style>
