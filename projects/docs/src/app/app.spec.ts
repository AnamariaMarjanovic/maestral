import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { NAV_ITEMS } from './shared/nav';

describe('App', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  it('renders a skip link to the main content', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('.skip-link')?.getAttribute('href')).toBe('#main');
    expect(root.querySelector('main#main')).not.toBeNull();
  });

  it('groups the navigation by topic', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const sidebar = (fixture.nativeElement as HTMLElement).querySelector('.sidebar')!;
    const headings = Array.from(sidebar.querySelectorAll('h2'), (h) => h.textContent?.trim());
    expect(headings).toEqual(['Get started', 'Forms', 'Actions and overlays', 'Theming']);
    const links = Array.from(sidebar.querySelectorAll('a'), (a) => a.textContent?.trim());
    expect(links).toEqual(NAV_ITEMS.map((item) => item.label));
  });

  it('has a route for every page in the navigation', () => {
    const paths = routes.map((route) => '/' + (route.path ?? ''));
    for (const item of NAV_ITEMS) {
      expect(paths).toContain(item.path);
    }
  });
});
