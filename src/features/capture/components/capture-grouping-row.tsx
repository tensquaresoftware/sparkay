import { Pressable, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { Colors, UIColors } from '@/constants/theme';
import { captureFormStyles as styles } from '@/features/capture/components/capture-form-styles';
import { useMainColor } from '@/hooks/use-main-color';
import { useTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/i18n/use-translation';

function CaptureCheckbox({
  checked,
  label,
  onPress,
}: {
  checked: boolean;
  label: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  const mainColor = useMainColor();
  const fieldBorderColor =
    theme.background === Colors.light.background ? UIColors.input.borderLight : theme.backgroundSelected;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.checkboxItem, { opacity: pressed ? 0.75 : 1 }]}>
      <View
        style={[
          styles.checkboxBox,
          {
            borderColor: fieldBorderColor,
            backgroundColor: theme.background,
          },
        ]}>
        {checked ? <MaterialCommunityIcons name="check-bold" size={15} color={mainColor.mainColor} /> : null}
      </View>
      <ThemedText type="small" style={styles.darkLabel}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

export function CaptureGroupingRow({
  isCompilation,
  isMix,
  onToggleCompilation,
  onToggleMix,
}: {
  isCompilation: boolean;
  isMix: boolean;
  onToggleCompilation: () => void;
  onToggleMix: () => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.field}>
      <View style={styles.groupingBlock}>
        <ThemedText type="smallBold" style={styles.darkLabel}>
          {t('capture.grouping')}
        </ThemedText>
        <View style={styles.checkboxRow}>
          <CaptureCheckbox
            checked={isCompilation}
            label={t('capture.fields.compilation')}
            onPress={onToggleCompilation}
          />
          <CaptureCheckbox checked={isMix} label={t('capture.fields.mix')} onPress={onToggleMix} />
        </View>
      </View>
    </View>
  );
}
