import { View } from 'react-native';

import { ScreenScrollLayout } from '@/components/screen-scroll-layout';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useNoteDetailScreen } from '@/features/notes/hooks/use-note-detail-screen';
import { NoteDetailBody } from '@/features/notes/screens/note-detail-body';
import { NoteDetailHeader } from '@/features/notes/screens/note-detail-header';
import { noteDetailStyles as styles } from '@/features/notes/screens/note-detail-styles';

function NoteDetailMissing({ title, body }: { title: string; body: string }) {
  return (
    <ThemedView type="backgroundElement" style={styles.sectionCard}>
      <ThemedText type="smallBold">{title}</ThemedText>
      <ThemedText type="small">{body}</ThemedText>
    </ThemedView>
  );
}

export function NoteDetailScreen() {
  const screen = useNoteDetailScreen();

  return (
    <ScreenScrollLayout
      contentContainerStyle={styles.scrollContent}
      header={
        <NoteDetailHeader
          noteId={screen.note?.id}
          isFavorite={screen.isFavorite}
          hasFirst={screen.hasFirst}
          hasPrevious={screen.hasPrevious}
          hasNext={screen.hasNext}
          hasLast={screen.hasLast}
          onFirst={screen.onFirst}
          onPrevious={screen.onPrevious}
          onNext={screen.onNext}
          onLast={screen.onLast}
          onReturnToList={screen.onReturnToList}
        />
      }>
      <ThemedView style={styles.container}>
        <View style={styles.content}>
          {screen.isLoading ? (
            <ThemedText type="small">{screen.t('noteDetail.loading')}</ThemedText>
          ) : !screen.note ? (
            <NoteDetailMissing
              title={screen.t('noteDetail.notFoundTitle')}
              body={screen.t('noteDetail.notFoundBody')}
            />
          ) : (
            <NoteDetailBody
              note={screen.note}
              isDeleting={screen.isDeleting}
              onDelete={screen.handleDelete}
              onEdit={screen.handleEdit}
            />
          )}
        </View>
      </ThemedView>
    </ScreenScrollLayout>
  );
}
