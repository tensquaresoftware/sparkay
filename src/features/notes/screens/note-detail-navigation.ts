import type { useRouter } from 'expo-router';

import { APP_ROUTES } from '@/shared/constants/app-routes';

type AppRouter = ReturnType<typeof useRouter>;

export type NoteNavContext = {
  from: string | undefined;
  sourceOriginId: string;
  sessionId: string | undefined;
  idsParam: string | undefined;
  sourceQuery: string | undefined;
};

export function replaceNoteDetail(router: AppRouter, targetId: string, ctx: NoteNavContext) {
  router.replace({
    pathname: '/note/[id]',
    params: {
      id: targetId,
      from: ctx.from ?? '',
      focusedNoteId: targetId,
      originId: ctx.sourceOriginId,
      sessionId: ctx.sessionId ?? '',
      ids: ctx.idsParam ?? '',
      q: ctx.sourceQuery ?? '',
    },
  });
}

export function returnToNoteList(
  router: AppRouter,
  source: string | undefined,
  focusedTargetId: string,
  sourceQuery: string | undefined,
) {
  if (source === APP_ROUTES.search) {
    router.push({
      pathname: `/${APP_ROUTES.search}`,
      params: {
        focusedNoteId: focusedTargetId,
        focusTick: String(Date.now()),
        q: sourceQuery ?? '',
      },
    });
    return;
  }
  if (source === APP_ROUTES.home) {
    router.push({
      pathname: `/${APP_ROUTES.home}`,
      params: {
        focusedNoteId: focusedTargetId,
        focusTick: String(Date.now()),
      },
    });
    return;
  }
  router.replace(`/${APP_ROUTES.home}`);
}

export function replaceNoteListAfterDelete(
  router: AppRouter,
  source: string | undefined,
  focusedTargetId: string,
  sourceQuery: string | undefined,
) {
  if (source === APP_ROUTES.search) {
    router.replace({
      pathname: `/${APP_ROUTES.search}`,
      params: {
        focusedNoteId: focusedTargetId,
        focusTick: String(Date.now()),
        q: sourceQuery ?? '',
      },
    });
    return;
  }
  if (source === APP_ROUTES.home) {
    router.replace({
      pathname: `/${APP_ROUTES.home}`,
      params: {
        focusedNoteId: focusedTargetId,
        focusTick: String(Date.now()),
      },
    });
    return;
  }
  router.replace(`/${APP_ROUTES.home}`);
}
