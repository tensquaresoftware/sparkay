import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

import { listAllNotes } from '@/data/db/notes-db';
import { mapPersistedNotesToRecentNotes, type RecentNote } from '@/features/home/store/recent-notes-store';

export function useSearchNotes(): RecentNote[] {
  const [notes, setNotes] = useState<RecentNote[]>([]);

  const reload = useCallback(() => {
    void listAllNotes().then((rows) => {
      setNotes(mapPersistedNotesToRecentNotes(rows));
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  return notes;
}
