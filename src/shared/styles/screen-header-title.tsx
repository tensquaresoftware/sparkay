import { type ComponentProps } from 'react';

import { ThemedText } from '@/components/themed-text';

import { screenHeaderBarStyles } from '@/shared/styles/screen-header-bar';

type ScreenHeaderTitleProps = ComponentProps<typeof ThemedText>;

/** Single-line title; long labels (e.g. Edit Note) shrink instead of growing the bar. */
export function ScreenHeaderTitle({ style, ...rest }: ScreenHeaderTitleProps) {
  return (
    <ThemedText
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={0.75}
      style={[screenHeaderBarStyles.title, style]}
      {...rest}
    />
  );
}
