import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@stores/auth';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Landing',
      component: () => import('@views/Landing.vue'),
      meta: {
        seo: {
          title: 'Cloz Design | Online 3D Clothing Design, CLO3D Mockups & ZPRJ Resources',
          description: 'Design garments online in 3D, explore CLO3D mockups, and download ZPRJ-ready fashion resources for digital apparel design, mockups, and creative workflows.',
          keywords: ['online 3d clothing design', '3d fashion design tool', 'clo3d mockups', 'zprj resources', '3d garment design']
        }
      }
    },
    {
      path: '/auth',
      name: 'Auth',
      component: () => import('@views/Auth.vue'),
      meta: {
        guestOnly: true,
        noindex: true,
        seo: {
          title: 'Sign In | Cloz Design',
          description: 'Access your Cloz Design account to create, edit, and manage 3D garment projects online.',
          robots: 'noindex, nofollow'
        }
      }
    },
    {
      path: '/templates',
      redirect: (to) => ({
        path: '/mockups',
        query: to.query
      })
    },
    {
      path: '/templates/:slug',
      redirect: (to) => `/mockups/${to.params.slug}`
    },
    {
      path: '/t-shirt-mockup',
      name: 'TShirtMockup',
      component: () => import('@views/TShirtMockup.vue'),
      meta: {
        seo: {
          title: 'Free T-Shirt Mockup Generator | Create T-Shirt Mockups Online',
          description: 'Upload your design and create realistic t-shirt mockups online. Choose from model, flat lay, black, white, oversized, front and back templates. Download high-resolution mockups for free.',
          keywords: ['t shirt mockup', 't-shirt mockup', 't shirt mockup generator', 'free t shirt mockup generator', 'free t shirt mockup']
        }
      }
    },
    {
      path: '/mockups',
      name: 'Templates',
      component: () => import('@views/Templates.vue'),
      meta: {
        seo: {
          title: 'CLO3D Mockups and 3D Fashion Design Mockups | Cloz Design',
          description: 'Browse customizable CLO3D mockups and 3D fashion design mockups for garments, mockups, digital sampling, and creative apparel workflows.',
          keywords: ['clo3d mockups', '3d fashion mockups', 'garment design mockups', 'clothing mockup']
        }
      }
    },
    {
      path: '/mockups/category/:categorySlug',
      redirect: (to) => `/mockups/${to.params.categorySlug}`,
    },
    {
      path: '/mockups/:slug',
      name: 'MockupRoute',
      component: () => import('@views/MockupRoute.vue'),
      meta: {
        seo: {
          title: 'CLO3D Mockups and 3D Fashion Mockups | Cloz Design',
          description: 'Explore category-specific and template-specific garment mockups built for online editing, 3D previews, and digital fashion workflows.',
          keywords: ['clo3d mockups', '3d fashion mockups', 'apparel mockup categories', 'garment mockup collection']
        }
      }
    },
    {
      path: '/editor/:projectId?',
      name: 'Editor',
      component: () => import('@views/Editor.vue'),
      meta: {
        noindex: true,
        seo: {
          title: '3D Garment Editor | Cloz Design',
          description: 'Edit garment projects in the Cloz Design browser editor.',
          robots: 'noindex, nofollow'
        }
      }
    },
    {
      path: '/share/:projectId',
      name: 'ShareProject',
      component: () => import('@views/ShareProject.vue'),
      meta: {
        noindex: true,
        seo: {
          title: 'Shared Garment Preview | Cloz Design',
          description: 'Preview a shared garment project from Cloz Design.',
          robots: 'noindex, nofollow'
        }
      }
    },
    {
      path: '/dashboard',
      name: 'Dashboard',
      component: () => import('@views/Dashboard.vue'),
      meta: {
        requiresAuth: true,
        noindex: true,
        seo: {
          title: 'Dashboard | Cloz Design',
          description: 'Manage your Cloz Design projects, mockups, and account.',
          robots: 'noindex, nofollow'
        }
      }
    },
    {
      path: '/renders',
      name: 'RenderLibrary',
      component: () => import('@views/RenderLibrary.vue'),
      meta: {
        requiresAuth: true,
        noindex: true,
        seo: {
          title: 'Render Library | Cloz Design',
          description: 'Browse and download browser-rendered project images saved to your Cloz Design workspace.',
          robots: 'noindex, nofollow'
        }
      }
    },
    {
      path: '/try-on',
      name: 'TryOnStudio',
      component: () => import('@views/TryOnStudio.vue'),
      meta: {
        requiresAuth: true,
        noindex: true,
        seo: {
          title: 'AI Try-On Studio | Cloz Design',
          description: 'Select a project render, upload a model photo, and manage AI try-on jobs in Cloz Design.',
          robots: 'noindex, nofollow'
        }
      }
    },
    {
      path: '/settings',
      name: 'Settings',
      component: () => import('@views/Settings.vue'),
      meta: {
        requiresAuth: true,
        noindex: true,
        seo: {
          title: 'Account Settings | Cloz Design',
          description: 'Update your Cloz Design profile and workspace preferences.',
          robots: 'noindex, nofollow'
        }
      }
    },
    {
      path: '/pricing',
      name: 'Pricing',
      component: () => import('@views/Pricing.vue'),
      meta: {
        seo: {
          title: 'Pricing for Online 3D Fashion Design | Cloz Design',
          description: 'Compare Cloz Design plans for online 3D garment design, mockup access, exports, and team workflows.',
          keywords: ['3d fashion design pricing', 'online garment design tool pricing', 'clo3d mockup access']
        }
      }
    },
    {
      path: '/resources',
      name: 'Resources',
      component: () => import('@views/Resources.vue'),
      meta: {
        seo: {
          title: 'CLO3D Mockups, ZPRJ Downloads & 3D Garment Resources | Cloz Design',
          description: 'Explore CLO3D mockups, ZPRJ downloads, and 3D garment design resources organized for fashion mockups, digital sampling, and reusable apparel workflows.',
          keywords: ['clo3d mockups', 'zprj download', '3d garment resources', 'fashion design assets', 'clothing mockup resources']
        }
      }
    },
    {
      path: '/resources/clo3d-templates',
      name: 'ResourceClo3dTemplates',
      component: () => import('@views/ResourceClo3dTemplates.vue'),
      meta: {
        seo: {
          title: 'CLO3D Mockups for 3D Garment Design and Mockups | Cloz Design',
          description: 'Browse CLO3D mockups for 3D garment design, apparel mockups, digital sampling, and reusable fashion workflows.',
          keywords: ['clo3d mockups', 'clothing mockups for clo3d', 'garment mockups for clo3d', '3d fashion mockups']
        }
      }
    },
    {
      path: '/resources/clo3d-templates/t-shirts',
      name: 'ResourceClo3dTemplatesTshirts',
      component: () => import('@views/ResourceClo3dTemplatesTshirts.vue'),
      meta: {
        seo: {
          title: 'T-Shirt CLO3D Mockups for Mockups and Digital Sampling | Cloz Design',
          description: 'Explore t-shirt CLO3D mockups for apparel mockups, print placement, digital sampling, and reusable product-visual workflows.',
          keywords: ['t-shirt clo3d mockup', 't-shirt mockup', 'clo3d t-shirt', 'apparel mockup t-shirt']
        }
      }
    },
    {
      path: '/resources/clo3d-templates/jackets',
      name: 'ResourceClo3dTemplatesJackets',
      component: () => import('@views/ResourceClo3dTemplatesJackets.vue'),
      meta: {
        seo: {
          title: 'Jacket CLO3D Mockups for Outerwear Mockups | Cloz Design',
          description: 'Explore jacket CLO3D mockups for outerwear design, layered apparel previews, and reusable fashion mockup workflows.',
          keywords: ['jacket clo3d mockup', 'outerwear mockup', 'clo3d jacket', 'jacket garment mockup']
        }
      }
    },
    {
      path: '/resources/clo3d-templates/hoodies',
      name: 'ResourceClo3dTemplatesHoodies',
      component: () => import('@views/ResourceClo3dTemplatesHoodies.vue'),
      meta: {
        seo: {
          title: 'Hoodie CLO3D Mockups for Streetwear Mockups | Cloz Design',
          description: 'Explore hoodie CLO3D mockups for streetwear mockups, oversized garments, creator merch, and digital product previews.',
          keywords: ['hoodie clo3d mockup', 'streetwear mockup', 'clo3d hoodie', 'hoodie garment mockup']
        }
      }
    },
    {
      path: '/resource-detail/:slug',
      name: 'ResourceDetail',
      component: () => import('@views/ResourceDetail.vue'),
      meta: {
        seo: {
          title: 'CLO3D Resource Download | Cloz Design',
          description: 'Download CLO3D resource files, SVG patterns, and Markdown documentation for reusable digital garment workflows.',
          keywords: ['clo3d resource download', 'clo3d svg pattern', 'garment markdown documentation', 'clo3d template download']
        }
      }
    },
    {
      path: '/resources/zprj-downloads',
      name: 'ResourceZprjDownloads',
      component: () => import('@views/ResourceZprjDownloads.vue'),
      meta: {
        seo: {
          title: 'ZPRJ Downloads for Fashion and 3D Design Workflows | Cloz Design',
          description: 'Explore ZPRJ downloads and workflow-ready resources for sculpting support, digital fashion concepts, and connected garment design pipelines.',
          keywords: ['zprj download', 'zprj files', 'zbrush project resources', 'fashion sculpting workflow']
        }
      }
    },
    {
      path: '/resources/3d-garment-patterns',
      name: 'ResourceGarmentPatterns',
      component: () => import('@views/ResourceGarmentPatterns.vue'),
      meta: {
        seo: {
          title: '3D Garment Pattern Resources for Digital Fashion Design | Cloz Design',
          description: 'Explore 3D garment pattern resources, apparel structure pages, and reusable mockup content for digital fashion and mockup workflows.',
          keywords: ['3d garment patterns', 'garment pattern resources', 'clothing pattern mockups', 'digital fashion patterns']
        }
      }
    },
    {
      path: '/fashion-models',
      name: 'FashionModels',
      component: () => import('@views/FashionModels.vue'),
      meta: {
        seo: {
          title: 'Fashion Model Avatars and Fit Reference Models | Cloz Design',
          description: 'Explore fashion model avatars, fit-reference presentation models, and styling workflows that support 3D garment previews, lookbooks, and try-on planning.',
          keywords: ['fashion model avatars', '3d fashion models', 'garment fit avatars', 'digital fashion model library']
        }
      }
    },
    {
      path: '/blog',
      name: 'Blog',
      component: () => import('@views/Blog.vue'),
      meta: {
        seo: {
          title: 'Digital Fashion Tutorials, CLO3D Guides & ZPRJ Articles | Cloz Design',
          description: 'Read digital fashion tutorials, CLO3D beginner guides, ZPRJ workflow articles, and comparison content that connects learning intent with real resources.',
          keywords: ['clo3d tutorial', 'how to use clo3d', 'how to open zprj files', 'digital fashion guide']
        }
      }
    },
    {
      path: '/blog/how-to-use-clo3d-for-beginners',
      name: 'BlogClo3dBeginners',
      component: () => import('@views/BlogClo3dBeginners.vue'),
      meta: {
        seo: {
          title: 'How to Use CLO3D for Beginners: A Practical Guide | Cloz Design',
          description: 'Learn how to use CLO3D for beginner-friendly garment design, mockup-based workflows, and digital fashion exploration.',
          keywords: ['how to use clo3d', 'clo3d tutorial for beginners', 'clo3d basics']
        }
      }
    },
    {
      path: '/blog/how-to-open-zprj-files',
      name: 'BlogZprjFiles',
      component: () => import('@views/BlogZprjFiles.vue'),
      meta: {
        seo: {
          title: 'How to Open ZPRJ Files and Understand the Workflow | Cloz Design',
          description: 'Learn what ZPRJ files are, when they matter, and how they fit larger 3D design and digital fashion workflows.',
          keywords: ['how to open zprj files', 'what is a zprj file', 'zprj workflow']
        }
      }
    },
    {
      path: '/blog/clo3d-vs-zbrush-for-fashion-design',
      name: 'BlogClo3dVsZbrush',
      component: () => import('@views/BlogClo3dVsZbrush.vue'),
      meta: {
        seo: {
          title: 'CLO3D vs ZBrush for Fashion Design: Which Workflow Fits Better? | Cloz Design',
          description: 'Compare CLO3D and ZBrush for fashion design, garment workflows, sculpting needs, and digital presentation use cases.',
          keywords: ['clo3d vs zbrush', 'clo3d vs zbrush for fashion design', 'fashion design software comparison']
        }
      }
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('@views/NotFound.vue'),
      meta: {
        noindex: true,
        seo: {
          title: 'Page Not Found | Cloz Design',
          description: 'The page you requested could not be found.',
          robots: 'noindex, nofollow'
        }
      }
    }
  ]
});

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next({ name: 'Auth', query: { redirect: to.fullPath } });
  } else if (to.meta.guestOnly && authStore.isAuthenticated) {
    next({ name: 'Dashboard' });
  } else {
    next();
  }
});

export default router;
