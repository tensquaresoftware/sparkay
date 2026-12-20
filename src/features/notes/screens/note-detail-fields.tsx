import { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { getWebLinkProviderLabel } from '@/shared/utils/get-web-link-provider-label';
import { useTranslation } from '@/i18n/use-translation';
import { noteDetailStyles as styles } from '@/features/notes/screens/note-detail-styles';

const COMMENT_INLINE_MAX_LENGTH = 44;

type CommentsLayoutMode = 'inline' | 'block';

function resolveCommentsLayoutMode(trimmed: string): CommentsLayoutMode {
  if (trimmed.includes('\n') || trimmed.length > COMMENT_INLINE_MAX_LENGTH) {
    return 'block';
  }
  return 'inline';
}

async function openNoteWebLink(url: string) {
  try {
    const canOpen = await Linking.canOpenURL(url);
    if (!canOpen) {
      return;
    }
    await Linking.openURL(url);
  } catch {
    // Ignore failed opens (invalid URL on device).
  }
}

export function LabeledValue({
  label,
  value,
  useLightThemeText = false,
}: {
  label: string;
  value: string;
  useLightThemeText?: boolean;
}) {
  return (
    <View style={styles.row}>
      {useLightThemeText ? (
        <ThemedText type="small" style={[styles.label, { color: Colors.light.textSecondary }]}>
          {label}
        </ThemedText>
      ) : (
        <ThemedText type="small" themeColor="textSecondary" style={styles.label}>
          {label}
        </ThemedText>
      )}
      {useLightThemeText ? (
        <ThemedText type="small" style={[styles.value, { color: Colors.light.text }]}>
          {value}
        </ThemedText>
      ) : (
        <ThemedText type="small" style={styles.value}>
          {value}
        </ThemedText>
      )}
    </View>
  );
}

type LinkLabeledValueProps = {
  label: string;
  rawValue: string;
  formattedEmpty: string;
  linkColor: string;
};

export function LinkLabeledValue(props: LinkLabeledValueProps) {
  const { t } = useTranslation();
  const trimmed = props.rawValue.trim();
  if (!trimmed) {
    return <LabeledValue label={props.label} value={props.formattedEmpty} />;
  }
  const provider = getWebLinkProviderLabel(trimmed);
  const capsuleLabel = provider?.displayLabel ?? t('noteDetail.webLinkProviderGeneric');

  return (
    <View style={[styles.row, styles.webLinkRow]}>
      <ThemedText type="small" themeColor="textSecondary" style={styles.label}>
        {props.label}
      </ThemedText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('noteDetail.openWebLink', { provider: capsuleLabel })}
        onPress={() => {
          void openNoteWebLink(trimmed);
        }}
        style={({ pressed }) => [
          styles.webLinkCapsule,
          { backgroundColor: props.linkColor, opacity: pressed ? 0.82 : 1 },
        ]}>
        <ThemedText type="smallBold" style={styles.webLinkCapsuleText} numberOfLines={1}>
          {capsuleLabel}
        </ThemedText>
      </Pressable>
    </View>
  );
}

function CommentsBlockValue({
  label,
  value,
  pageBackgroundColor,
}: {
  label: string;
  value: string;
  pageBackgroundColor: string;
}) {
  return (
    <View style={styles.commentsBlockSection}>
      <ThemedText type="small" themeColor="textSecondary" style={styles.commentsBlockLabel}>
        {label}
      </ThemedText>
      <View style={[styles.commentsPane, { backgroundColor: pageBackgroundColor }]}>
        <ThemedText type="small" style={styles.commentsPaneText}>
          {value}
        </ThemedText>
      </View>
    </View>
  );
}

function CommentsInlineValue({
  label,
  value,
  onWrap,
}: {
  label: string;
  value: string;
  onWrap: () => void;
}) {
  const [valueColumnWidth, setValueColumnWidth] = useState(0);
  return (
    <View style={styles.row}>
      <ThemedText type="small" themeColor="textSecondary" style={styles.label}>
        {label}
      </ThemedText>
      <View
        style={styles.commentsValueColumn}
        onLayout={(event) => {
          const width = Math.round(event.nativeEvent.layout.width);
          if (width > 0) {
            setValueColumnWidth((current) => (current === width ? current : width));
          }
        }}>
        <ThemedText
          key={valueColumnWidth > 0 ? `w${valueColumnWidth}` : 'w0'}
          type="small"
          style={[
            styles.commentsInlineValueText,
            valueColumnWidth > 0 ? { width: valueColumnWidth } : styles.commentsInlineValueFlex,
          ]}
          onTextLayout={(event) => {
            if (event.nativeEvent.lines.length > 1) {
              onWrap();
            }
          }}>
          {value}
        </ThemedText>
      </View>
    </View>
  );
}

type CommentsLabeledValueProps = {
  label: string;
  rawValue: string;
  formattedEmpty: string;
  pageBackgroundColor: string;
};

export function CommentsLabeledValue(props: CommentsLabeledValueProps) {
  const trimmed = props.rawValue.trim();
  const [forceBlockFromLineCount, setForceBlockFromLineCount] = useState(false);

  useEffect(() => {
    setForceBlockFromLineCount(false);
  }, [trimmed]);

  const layoutMode = useMemo((): CommentsLayoutMode => {
    if (forceBlockFromLineCount) {
      return 'block';
    }
    return resolveCommentsLayoutMode(trimmed);
  }, [forceBlockFromLineCount, trimmed]);

  if (!trimmed) {
    return <LabeledValue label={props.label} value={props.formattedEmpty} />;
  }
  if (layoutMode === 'block') {
    return (
      <CommentsBlockValue
        label={props.label}
        value={trimmed}
        pageBackgroundColor={props.pageBackgroundColor}
      />
    );
  }
  return (
    <CommentsInlineValue
      label={props.label}
      value={trimmed}
      onWrap={() => setForceBlockFromLineCount(true)}
    />
  );
}
