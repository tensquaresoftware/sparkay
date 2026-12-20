import { APP_ROUTES } from '@/shared/constants/app-routes';

/** Tab routes Help can return to when opened from a header shortcut. */
export type HelpBackTabRoute =
  | typeof APP_ROUTES.home
  | typeof APP_ROUTES.capture
  | typeof APP_ROUTES.search;

const HELP_BACK_TAB_ROUTES: readonly HelpBackTabRoute[] = [
  APP_ROUTES.home,
  APP_ROUTES.capture,
  APP_ROUTES.search,
];

export function isHelpBackTabRoute(route: string | undefined): route is HelpBackTabRoute {
  return route !== undefined && (HELP_BACK_TAB_ROUTES as readonly string[]).includes(route);
}

export type HeaderHelpSection = 'about' | 'capture' | 'backup' | 'userInterface';

/** Stack paths under the System tab (not bottom-tab routes). */
export const HELP_BACK_TOOLS_DATABASE = 'tools/database' as const;
export const HELP_BACK_TOOLS_SETTINGS = 'tools/settings' as const;

export type HelpBackRoute =
  | HelpBackTabRoute
  | typeof HELP_BACK_TOOLS_DATABASE
  | typeof HELP_BACK_TOOLS_SETTINGS;

export const HEADER_HELP_RETURN_TO: Partial<Record<HeaderHelpSection, HelpBackRoute>> = {
  about: APP_ROUTES.home,
  capture: APP_ROUTES.capture,
  backup: HELP_BACK_TOOLS_DATABASE,
  userInterface: HELP_BACK_TOOLS_SETTINGS,
};

export type HelpBackHref =
  | '/home'
  | '/capture'
  | '/search'
  | '/tools/database'
  | '/tools/settings';

export function resolveHelpBackHref(returnTo: string | undefined): HelpBackHref | null {
  if (returnTo === undefined) {
    return null;
  }
  if (returnTo === APP_ROUTES.home) {
    return '/home';
  }
  if (returnTo === APP_ROUTES.capture) {
    return '/capture';
  }
  if (returnTo === APP_ROUTES.search) {
    return '/search';
  }
  if (returnTo === HELP_BACK_TOOLS_DATABASE) {
    return '/tools/database';
  }
  if (returnTo === HELP_BACK_TOOLS_SETTINGS) {
    return '/tools/settings';
  }
  return null;
}
