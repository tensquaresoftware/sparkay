import { SymbolView } from 'expo-symbols';
import { PropsWithChildren, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing, UIColors } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type CollapsibleProps = PropsWithChildren & {
  title: string;
  indicator?: 'chevron' | 'radio';
  contentVariant?: 'default' | 'accent';
  contentDensity?: 'normal' | 'compact';
};

export function Collapsible({
  children,
  title,
  indicator = 'chevron',
  contentVariant = 'default',
  contentDensity = 'normal',
}: CollapsibleProps) {
  const [isOpen, setIsOpen] = useState(false);
  const theme = useTheme();
  const accentBackground =
    theme.background === Colors.dark.background ? UIColors.brand.secondaryDark : UIColors.brand.secondary;

  return (
    <ThemedView>
      <Pressable
        style={({ pressed }) => [styles.heading, pressed && styles.pressedHeading]}
        onPress={() => setIsOpen((value) => !value)}>
        {indicator === 'radio' ? (
          <View style={[styles.radioOuter, { borderColor: UIColors.brand.primary }]}>
            {isOpen ? <View style={styles.radioInner} /> : null}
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
              contentVariant === 'accent' ? [styles.contentAccent, { backgroundColor: accentBackground }] : null,
              contentDensity === 'compact' ? styles.contentCompact : null,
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
    backgroundColor: UIColors.brand.primary,
  },
  content: {
    marginTop: Spacing.three,
    borderRadius: Spacing.three,
    marginLeft: Spacing.four,
    padding: Spacing.four,
  },
  contentAccent: {
    backgroundColor: UIColors.brand.secondary,
    borderColor: UIColors.brand.primary,
    borderWidth: 1,
  },
  contentCompact: {
    padding: Spacing.two,
    marginLeft: Spacing.two,
  },
});
