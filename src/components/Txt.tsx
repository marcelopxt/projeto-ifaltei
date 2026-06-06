import { Text, type TextProps, type TextStyle } from 'react-native';

import { Typography } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';

type Variant = keyof typeof Typography;

type TxtProps = TextProps & {
  variant?: Variant;
  color?: string;
};

/** Texto tipado que aplica a escala tipográfica do IFALTEI. */
export function Txt({
  variant = 'body',
  color,
  style,
  ...rest
}: TxtProps) {
  const { colors } = useTheme();
  const textColor = color ?? colors.text;
  return <Text style={[Typography[variant] as TextStyle, { color: textColor }, style]} {...rest} />;
}
