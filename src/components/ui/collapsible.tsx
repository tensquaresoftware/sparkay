import { SymbolView } from 'expo-symbols';
import { PropsWithChildren, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing } from '@/constants/theme';
import { useMainColor } from '@/hooks/use-main-color';
import { useTheme } from '@/hooks/use-theme';

type CollapsibleProps = PropsWithChildren & {
  title: string;
  indicator?: 'chevron' | 'radio';
  contentVariant?: 'default' | 'accent';
  contentDensity?: 'normal' | 'compact';
  /** `inset` indents content under the heading; `full` matches sibling section card width (e.g. Capture). */
  contentWidth?: 'inset' | 'full';
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function Collapsible({
  children,
  title,
  indicator = 'chevron',
  contentVariant = 'default',
  contentDensity = 'normal',
  contentWidth = 'inset',
  open: openProp,
  defaultOpen = false,
  onOpenChange,
}: CollapsibleProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = openProp !== undefined;
  const isOpen = isControlled ? openProp : uncontrolledOpen;

  function setOpen(next: boolean) {
    if (!isControlled) {
      setUncontrolledOpen(next);
    }
    onOpenChange?.(next);
  }
  const theme = useTheme();
  const mainColor = useMainColor();
  const accentBackground =
    theme.background === Colors.dark.background ? mainColor.mainColorSurfaceDark : mainColor.mainColorSurface;

  return (
    <ThemedView>
      <Pressable
        style={({ pressed }) => [styles.heading, pressed && styles.pressedHeading]}
        onPress={() => setOpen(!isOpen)}>
        {indicator === 'radio' ? (
          <View style={[styles.radioOuter, { borderColor: mainColor.mainColor }]}>
            {isOpen ? <View style={[styles.radioInner, { backgroundColor: mainColor.mainColor }]} /> : null}
          </View>
        ) : (
          <ThemedView type="backgroundElement" style={styles.button}>
            <SymbolView
              name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
              size={14}
              weight="bold"
              tintColor={theme.text}
              style={{ transform: [{ rotate: isOpen ? '-90deg' : '90deg' }] }}
            />
          </ThemedView>
        )}

        <ThemedText type="smallBold">{title}</ThemedText>
      </Pressable>
      {isOpen && (
        <Animated.View entering={FadeIn.duration(200)}>
          <ThemedView
            type="backgroundElement"
            style={[
              styles.content,
              contentVariant === 'accent'
                ? [styles.contentAccent, { backgroundColor: accentBackground, borderColor: mainColor.mainColor }]
                : null,
              contentDensity === 'compact' ? styles.contentCompact : null,
              contentWidth === 'full' ? styles.contentFullWidth : null,
            ]}>
            {children}
          </ThemedView>
        </Animated.View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  pressedHeading: {
    opacity: 0.7,
  },
  button: {
    width: Spacing.four,
    height: Spacing.four,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  content: {
    marginTop: Spacing.three,
    borderRadius: Spacing.three,
    marginLeft: Spacing.four,
    padding: Spacing.four,
  },
  contentAccent: {
    borderWidth: 1,
  },
  contentCompact: {
    padding: Spacing.two,
    marginLeft: Spacing.two,
  },
  contentFullWidth: {
    marginLeft: 0,
    borderRadius: 14,
  },
});
