export interface PublicNavigationItem {
  label: string;
  to: string;
  activeBasePath?: string;
}

export const publicNavigation: PublicNavigationItem[] = [
  {
    label: '3D Garment Models',
    to: '/mockups'
  },
  {
    label: 'CLO3D Resources',
    to: '/resources',
    activeBasePath: '/resources'
  },
  {
    label: 'Model Avatars',
    to: '/fashion-models'
  },
  {
    label: 'Blog',
    to: '/blog'
  },
  {
    label: 'Pricing',
    to: '/pricing'
  }
];

export const publicFocusLinks: PublicNavigationItem[] = [
  {
    label: 'CLO3D Template Library',
    to: '/resources/clo3d-templates',
    activeBasePath: '/resources/clo3d-templates'
  },
  {
    label: 'ZPRJ Downloads',
    to: '/resources/zprj-downloads',
    activeBasePath: '/resources/zprj-downloads'
  },
  {
    label: 'Fashion Model Avatars',
    to: '/fashion-models'
  }
];
