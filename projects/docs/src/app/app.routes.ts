import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Maestral: accessible Angular forms and themes',
    loadComponent: () => import('./pages/home'),
  },
  {
    path: 'installation',
    title: 'Installation · Maestral',
    loadComponent: () => import('./pages/installation-page'),
  },
  {
    path: 'changelog',
    title: 'Changelog · Maestral',
    loadComponent: () => import('./pages/changelog-page'),
  },
  {
    path: 'tokens',
    title: 'Design tokens · Maestral',
    loadComponent: () => import('./pages/tokens-page'),
  },
  {
    path: 'theme',
    title: 'Theme builder · Maestral',
    loadComponent: () => import('./pages/theme-page'),
  },
  {
    path: 'components/button',
    title: 'Button · Maestral',
    loadComponent: () => import('./pages/button-page'),
  },
  {
    path: 'components/field',
    title: 'Field and input · Maestral',
    loadComponent: () => import('./pages/field-page'),
  },
  {
    path: 'components/checkbox-and-radio',
    title: 'Checkbox and radio · Maestral',
    loadComponent: () => import('./pages/choice-page'),
  },
  {
    path: 'components/dialog',
    title: 'Dialog · Maestral',
    loadComponent: () => import('./pages/dialog-page'),
  },
  {
    path: 'components/error-summary',
    title: 'Error summary · Maestral',
    loadComponent: () => import('./pages/error-summary-page'),
  },
  {
    path: 'reactive-forms',
    title: 'Reactive Forms · Maestral',
    loadComponent: () => import('./pages/reactive-forms-page'),
  },
  { path: '**', redirectTo: '' },
];
