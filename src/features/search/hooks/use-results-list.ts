import { useEffect, useMemo, useState } from 'react';

import type { RecentNote } from '@/features/home/store/recent-notes-store';
import type { ListDisplayMode } from '@/features/search/store/list-display-mode-store';

const PAGINATION_PAGE_SIZE = 3;
const INITIAL_INFINITE_RENDER_LIMIT = 120;
export const INFINITE_RENDER_INCREMENT = 120;

function clampPage(page: number, totalPages: number) {
  if (page < 1) {
    return 1;
  }
  if (page > totalPages) {
    return totalPages;
  }
  return page;
}

function useResultsListPerfLog(
  displayMode: ListDisplayMode,
  shown: number,
  total: number,
  renderStartedAt: number,
) {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && total >= 1000) {
      console.info(
        `[SearchPerf] ResultsList ${displayMode} committed ${shown}/${total} notes in ${
          Date.now() - renderStartedAt
        }ms`,
      );
    }
  }, [displayMode, shown, total, renderStartedAt]);
}

export function useResultsList(
  notes: RecentNote[],
  displayMode: ListDisplayMode,
  paginationResetKey: string | undefined,
) {
  const renderStartedAt = Date.now();
  const [currentPage, setCurrentPage] = useState(1);
  const [infiniteRenderLimit, setInfiniteRenderLimit] = useState(INITIAL_INFINITE_RENDER_LIMIT);
  const totalPages = Math.max(1, Math.ceil(notes.length / PAGINATION_PAGE_SIZE));

  useEffect(() => {
    setCurrentPage(1);
  }, [displayMode, paginationResetKey]);

  useEffect(() => {
    if (notes.length === 0) {
      setCurrentPage(1);
      return;
    }
    setCurrentPage((page) => clampPage(page, totalPages));
  }, [notes.length, totalPages]);

  useEffect(() => {
    if (displayMode !== 'pagination') {
      setInfiniteRenderLimit(Math.min(INITIAL_INFINITE_RENDER_LIMIT, notes.length));
    }
  }, [displayMode, notes.length, paginationResetKey]);

  const displayedNotes = useMemo(() => {
    if (displayMode !== 'pagination') {
      return notes.slice(0, infiniteRenderLimit);
    }
    const start = (currentPage - 1) * PAGINATION_PAGE_SIZE;
    return notes.slice(start, start + PAGINATION_PAGE_SIZE);
  }, [currentPage, displayMode, infiniteRenderLimit, notes]);

  const isInfiniteListTruncated = displayMode !== 'pagination' && notes.length > infiniteRenderLimit;
  const remainingInfiniteNotes = Math.max(0, notes.length - infiniteRenderLimit);

  useResultsListPerfLog(displayMode, displayedNotes.length, notes.length, renderStartedAt);

  return {
    currentPage,
    setCurrentPage,
    totalPages,
    displayedNotes,
    isInfiniteListTruncated,
    remainingInfiniteNotes,
    infiniteRenderLimit,
    loadMore: () =>
      setInfiniteRenderLimit((limit) => Math.min(notes.length, limit + INFINITE_RENDER_INCREMENT)),
  };
}
