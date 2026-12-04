import { DEPARTMENTS } from '../data/departments';

export const ROUTES = {
  home: '/',
  shop: '/shop',
  category: (slug) => `/shop/${slug}`,
  newIn: '/new-in',
  pcBuilder: '/pc-builder',
  offers: '/offers',
  search: '/search',
  signIn: '/sign-in',
  register: '/register',
  profile: '/account',
  orders: '/account/orders',
  wishlist: '/wishlist',
  cart: '/cart',
  contact: '/contact',
  faq: '/faq',
};

export const PRIMARY_NAV = [
  { label: 'Shop', to: ROUTES.shop },
  { label: 'New In', to: ROUTES.newIn },
  { label: 'PC Builder', to: ROUTES.pcBuilder },
  { label: 'Offers', to: ROUTES.offers },
];

export const FOOTER_NAV = [
  {
    title: 'Shop',
    links: DEPARTMENTS.map((d) => ({ label: d.name, to: ROUTES.category(d.slug) })),
  },
  {
    title: 'Account',
    links: [
      { label: 'Profile', to: ROUTES.profile },
      { label: 'Orders', to: ROUTES.orders },
      { label: 'Wishlist', to: ROUTES.wishlist },
      { label: 'Cart', to: ROUTES.cart },
      { label: 'Sign In', to: ROUTES.signIn },
      { label: 'Create Account', to: ROUTES.register },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Contact', to: ROUTES.contact },
      { label: 'FAQ', to: ROUTES.faq },
      { label: 'Offers', to: ROUTES.offers },
    ],
  },
];
