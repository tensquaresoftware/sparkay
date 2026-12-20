import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, UIColors } from '@/constants/theme';
import { captureFormStyles as styles } from '@/features/capture/components/capture-form-styles';
import { useMainColor } from '@/hooks/use-main-color';
import { useTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/i18n/use-translation';

function useDisabledActionColors() {
  const theme = useTheme();
  const isDark = theme.background === Colors.dark.background;
  return {
    disabledBackground: isDark
      ? UIColors.state.inactiveFilledCapsuleBackgroundDark
      : theme.backgroundSelected,
    disabledText: isDark ? UIColors.state.inactiveFilledCapsuleLabelDark : theme.textSecondary,
  };
}

function CaptureActionButton({
  label,
  disabled,
  backgroundColor,
  pressedBackgroundColor,
  textColor,
  onPress,
}: {
  label: string;
  disabled: boolean;
  backgroundColor: string;
  pressedBackgroundColor: string;
  textColor: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.primaryButton,
        {
          backgroundColor: !disabled && pressed ? pressedBackgroundColor : backgroundColor,
          opacity: disabled ? 0.55 : 1,
        },
      ]}>
      <ThemedText style={[styles.primaryButtonText, { color: textColor }]}>{label}</ThemedText>
    </Pressable>
  );
}

export function CaptureFormActions({
  canReset,
  canSave,
  onReset,
  onSave,
}: {
  canReset: boolean;
  canSave: boolean;
  onReset: () => void;
  onSave: () => void;
}) {
  const { t } = useTranslation();
  const mainColor = useMainColor();
  const disabled = useDisabledActionColors();
  const resetBackground = canReset ? UIColors.feedback.error : disabled.disabledBackground;
  const saveBackground = canSave ? mainColor.mainColor : disabled.disabledBackground;

  return (
    <View style={styles.actions}>
      <CaptureActionButton
        label={t('common.reset')}
        disabled={!canReset}
        backgroundColor={resetBackground}
        pressedBackgroundColor={UIColors.feedback.errorPressed}
        textColor={!canReset ? disabled.disabledText : UIColors.neutral.white}
        onPress={onReset}
      />
      <CaptureActionButton
        label={t('common.save')}
        disabled={!canSave}
        backgroundColor={saveBackground}
        pressedBackgroundColor={mainColor.mainColorPressed}
        textColor={!canSave ? disabled.disabledText : UIColors.neutral.white}
        onPress={onSave}
      />
    </View>
  );
}
