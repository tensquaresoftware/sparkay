import type { ReactNode } from 'react';

import { ThemedText } from '@/components/themed-text';
import type { RichTextSegment } from '@/i18n/types';

type RichTextParagraphProps = {
  segments: readonly RichTextSegment[];
  color: string;
  style?: object;
  introStyle?: object;
};

export function RichTextParagraph({
  segments,
  color,
  style,
  introStyle,
}: RichTextParagraphProps) {
  const children: ReactNode[] = [];
  segments.forEach((segment, index) => {
    if ('b' in segment) {
      children.push(
        <ThemedText key={`b-${index}`} type="smallBold" style={{ color }}>
          {segment.b}
        </ThemedText>
      );
      return;
    }
    children.push(segment.t);
  });

  return (
    <ThemedText type="small" style={[{ color }, style, introStyle]}>
      {children}
    </ThemedText>
  );
}
