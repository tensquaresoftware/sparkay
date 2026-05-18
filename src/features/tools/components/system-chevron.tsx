import { Ionicons } from '@expo/vector-icons';

type SystemChevronProps = {
  direction: 'back' | 'forward';
  color: string;
  size?: number;
};

const DEFAULT_SIZE = 22;

/** Plain Ionicons chevron for System hub rows and sub-page headers (no disc). */
export function SystemChevron({ direction, color, size = DEFAULT_SIZE }: SystemChevronProps) {
  return (
    <Ionicons
      name={direction === 'back' ? 'chevron-back' : 'chevron-forward'}
      size={size}
      color={color}
    />
  );
}
