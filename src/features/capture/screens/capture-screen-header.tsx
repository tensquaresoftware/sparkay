import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { HeaderHelpButton } from '@/features/help/components/header-help-button';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMainColor } from '@/hooks/use-main-color';
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';
import { screenHeaderBarStyles } from '@/shared/styles/screen-header-bar';
import { ScreenHeaderTitle } from '@/shared/styles/screen-header-title';
import { useTranslation } from '@/i18n/use-translation';

export function CaptureScreenHeader({ isEditMode }: { isEditMode: boolean }) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const isDark = useColorScheme() === 'dark';
  const mainColor = useMainColor();
  const title = isEditMode ? t('capture.editTitle') : t('capture.title');

  return (
    <View
      style={[
        screenHeaderBarStyles.bar,
        { paddingTop: insets.top + Spacing.half, backgroundColor: mainColor.mainColor },
        getHeaderBarShadowStyle(isDark, mainColor),
      ]}>
      <View style={screenHeaderBarStyles.content}>
        <ScreenHeaderTitle
          style={screenHeaderBarStyles.titleOverlay}
          accessibilityRole="header"
          accessibilityLabel={title}>
          {title}
        </ScreenHeaderTitle>
        <View style={screenHeaderBarStyles.helpSlot}>
          <HeaderHelpButton section="capture" accessibilityLabel={t('capture.openHelp')} />
        </View>
      </View>
    </View>
  );
}
