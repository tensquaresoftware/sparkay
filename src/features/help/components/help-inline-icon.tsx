import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import type { HelpInlineIconSpec } from '@/i18n/help/types';

type HelpInlineIconProps = {
  spec: HelpInlineIconSpec;
  color: string;
};

export function HelpInlineIcon({ spec, color }: HelpInlineIconProps) {
  return <Ionicons name={spec.name} size={spec.size ?? 15} color={color} />;
}

type HelpInlineIconRowProps = {
  icons: readonly HelpInlineIconSpec[];
  color: string;
};

export function HelpInlineIconRow({ icons, color }: HelpInlineIconRowProps) {
  if (icons.length === 0) {
    return null;
  }
  return (
    <View style={styles.row}>
      {icons.map((spec, index) => (
        <HelpInlineIcon key={`${spec.name}-${index}`} spec={spec} color={color} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
