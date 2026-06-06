import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { Txt } from '@/components/Txt';
import { FontFamily, Spacing, ThemeColors } from '@/constants/theme';
import { useTheme, useStyles } from '@/contexts/ThemeContext';

export function TopAppBar() {
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);

  return (
    <View style={styles.bar}>
      <View style={styles.brand}>
        <Ionicons name="school" size={24} color={colors.primaryLogo} />
        <Txt style={styles.logo}>IFaltei</Txt>
      </View>
      <Pressable hitSlop={12}>
        <Ionicons name="notifications-outline" size={22} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  logo: {
    fontFamily: FontFamily.displayExtra,
    fontSize: 24,
    color: colors.text,
  },
});
