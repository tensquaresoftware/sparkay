import type { ReactNode } from 'react';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import type { HelpRichTextSegment } from '@/i18n/help/types';

type HelpRichTextBodyProps = {
  segments: readonly HelpRichTextSegment[];
  color: string;
  iconColor: string;
  /** When set, `{ b }` segments use this color instead of `color` (e.g. main accent in a bullet lead). */
  boldColor?: string;
  style?: object;
};

/** Inline rich text for help bullets; icons nest inside one Text so wrapping stays natural. */
export function HelpRichTextBody({
  segments,
  color,
  iconColor,
  boldColor,
  style,
}: HelpRichTextBodyProps) {
  const children: ReactNode[] = [];
  segments.forEach((segment, index) => {
    if ('i' in segment) {
      children.push(
        <Ionicons
          key={`i-${index}`}
          name={segment.i.name}
          size={segment.i.size ?? 15}
          color={iconColor}
        />
      );
      return;
    }
    if ('b' in segment) {
      children.push(
        <ThemedText key={`b-${index}`} type="smallBold" style={{ color: boldColor ?? color }}>
          {segment.b}
        </ThemedText>
      );
      return;
    }
    children.push(segment.t);
  });

  return (
    <ThemedText type="small" style={[{ color }, style]}>
      {children}
    </ThemedText>
  );
}
