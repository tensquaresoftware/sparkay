import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { UIColors } from '@/constants/theme';
import { requestCaptureFocusRestoreOnReturn } from '@/features/capture/constants/capture-focus-restore';
import {
  HEADER_HELP_RETURN_TO,
  type HeaderHelpSection,
} from '@/features/help/constants/help-navigation';
import { APP_ROUTES } from '@/shared/constants/app-routes';
import { useMainColor } from '@/hooks/use-main-color';

export type { HeaderHelpSection };

const DISC_SIZE = 22;
const HELP_GLYPH_SIZE = 13;

type HeaderHelpButtonProps = {
  section: HeaderHelpSection;
  accessibilityLabel: string;
};

export function HeaderHelpButton({ section, accessibilityLabel }: HeaderHelpButtonProps) {
  const router = useRouter();
  const mainColor = useMainColor();

  return (
    <Pressable
      onPress={() => {
        if (section === 'capture') {
          requestCaptureFocusRestoreOnReturn();
        }
        const returnTo = HEADER_HELP_RETURN_TO[section];
        router.push({
          pathname: `/${APP_ROUTES.help}`,
          params: {
            section,
            showBack: '1',
            ...(returnTo ? { returnTo } : {}),
          },
        });
      }}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.button, pressed ? styles.pressed : null]}>
      <View
        style={[styles.disc, { backgroundColor: mainColor.mainColorSubdued }]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants">
        <Ionicons name="help" size={HELP_GLYPH_SIZE} color={UIColors.neutral.white} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disc: {
    width: DISC_SIZE,
    height: DISC_SIZE,
    borderRadius: DISC_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
