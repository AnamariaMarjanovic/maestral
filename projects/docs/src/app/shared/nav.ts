export interface NavItem {
  readonly label: string;
  readonly path: string;
}

export interface NavGroup {
  readonly title: string;
  readonly items: readonly NavItem[];
}

/** The documentation's structure. Sidebar, mobile menu and pager all read it. */
export const NAV: readonly NavGroup[] = [
  {
    title: 'Get started',
    items: [
      { label: 'Introduction', path: '/' },
      { label: 'Installation', path: '/installation' },
      { label: 'Changelog', path: '/changelog' },
    ],
  },
  {
    title: 'Forms',
    items: [
      { label: 'Field and input', path: '/components/field' },
      { label: 'Checkbox and radio', path: '/components/checkbox-and-radio' },
      { label: 'Error summary', path: '/components/error-summary' },
      { label: 'Reactive Forms', path: '/reactive-forms' },
    ],
  },
  {
    title: 'Actions and overlays',
    items: [
      { label: 'Button', path: '/components/button' },
      { label: 'Dialog', path: '/components/dialog' },
    ],
  },
  {
    title: 'Theming',
    items: [
      { label: 'Design tokens', path: '/tokens' },
      { label: 'Theme builder', path: '/theme' },
    ],
  },
];

/** Every page in reading order, for the previous and next links. */
export const NAV_ITEMS: readonly NavItem[] = NAV.flatMap((group) => group.items);

/** The path part of a router URL, without query or fragment. */
export function pathOf(url: string): string {
  return url.split(/[?#]/)[0] || '/';
}
