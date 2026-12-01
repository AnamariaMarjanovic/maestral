import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * Every page is prerendered to static HTML at build time (ADR-0022). The
 * docs have no per-request data, so no server is needed in production.
 */
export const serverRoutes: ServerRoute[] = [{ path: '**', renderMode: RenderMode.Prerender }];
