import { StyleSheet, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

/** Fixed label column widths for aligned label/value rows. */
export const LabeledRowLabelWidth = {
  compact: 60,
  wide: 92,
} as const;

export const labeledRowStyles = StyleSheet.create({
  body: {
    marginTop: Spacing.one,
    gap: Spacing.one,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  label: {
    flexShrink: 0,
  },
  value: {
    fontWeight: '700',
    flex: 1,
  },
});

export type LabeledRow = {
  label: string;
  value: string | number;
};

type LabeledRowsProps = {
  rows: readonly LabeledRow[];
  labelWidth: number;
  labelStyle?: StyleProp<TextStyle>;
  valueStyle?: StyleProp<TextStyle>;
  bodyStyle?: StyleProp<ViewStyle>;
};

export function LabeledRows({
  rows,
  labelWidth,
  labelStyle,
  valueStyle,
  bodyStyle,
}: LabeledRowsProps) {
  return (
    <View style={[labeledRowStyles.body, bodyStyle]}>
      {rows.map((row) => (
        <View key={row.label} style={labeledRowStyles.row}>
          <ThemedText type="small" style={[labeledRowStyles.label, { width: labelWidth }, labelStyle]}>
            {row.label}
          </ThemedText>
          <ThemedText type="small" style={[labeledRowStyles.value, valueStyle]}>
            {row.value}
          </ThemedText>
        </View>
      ))}
    </View>
  );
}
