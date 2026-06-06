import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { Txt } from '@/components/Txt';
import { Colors, FontFamily, Spacing } from '@/constants/theme';

export function TopAppBar() {
  return (
    <View style={styles.bar}>
      <View style={styles.brand}>
        <Ionicons name="school" size={24} color={Colors.primaryLogo} />
        <Txt style={styles.logo}>IFaltei</Txt>
      </View>
      <Pressable hitSlop={12}>
        <Ionicons name="notifications-outline" size={22} color={Colors.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  logo: {
    fontFamily: FontFamily.displayExtra,
    fontSize: 24,
    color: Colors.text,
  },
});
