import type { PropsWithChildren } from 'react';
import { Keyboard, Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

type DismissKeyboardPressableProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  onPress?: PressableProps['onPress'];
}>;

export function DismissKeyboardPressable({
  children,
  style,
  onPress,
}: DismissKeyboardPressableProps) {
  return (
    <Pressable
      style={style}
      onPress={(event) => {
        Keyboard.dismiss();
        onPress?.(event);
      }}>
      {children}
    </Pressable>
  );
}
