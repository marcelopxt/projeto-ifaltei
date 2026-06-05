import { Text, type TextProps, type TextStyle } from 'react-native';

import { Colors, Typography } from '@/constants/theme';

type Variant = keyof typeof Typography;

type TxtProps = TextProps & {
  variant?: Variant;
  color?: string;
};

/** Texto tipado que aplica a escala tipográfica do IFALTEI. */
export function Txt({
  variant = 'body',
  color = Colors.text,
  style,
  ...rest
}: TxtProps) {
  return <Text style={[Typography[variant] as TextStyle, { color }, style]} {...rest} />;
}
