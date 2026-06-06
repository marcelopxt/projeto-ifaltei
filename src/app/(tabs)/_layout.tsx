import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Txt } from '@/components/Txt';
import { Radius, Spacing, ThemeColors } from '@/constants/theme';
import { useTheme, useStyles } from '@/contexts/ThemeContext';

type IconName = keyof typeof Ionicons.glyphMap;

const TABS: { name: string; label: string; icon: IconName }[] = [
  { name: 'index', label: 'INÍCIO', icon: 'home' },
  { name: 'disciplinas', label: 'DISCIPLINAS', icon: 'book' },
  { name: 'perfil', label: 'PERFIL', icon: 'person' },
];

export default function TabsLayout() {
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={({ state, navigation }: any) => (
        <View style={styles.bar}>
          {TABS.map((tab, index) => {
            const focused = state.index === index;
            return (
              <Pressable
                key={tab.name}
                style={styles.tab}
                onPress={() => navigation.navigate(tab.name)}>
                <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
                  <Ionicons
                    name={focused ? tab.icon : (`${tab.icon}-outline` as IconName)}
                    size={20}
                    color={focused ? colors.primaryDark : colors.textMuted}
                  />
                </View>
                <Txt
                  variant="navLabel"
                  color={focused ? colors.primaryDark : colors.textMuted}>
                  {tab.label}
                </Txt>
              </Pressable>
            );
          })}
        </View>
      )}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="disciplinas" />
      <Tabs.Screen name="perfil" />
    </Tabs>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  iconWrap: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: 6,
    borderRadius: Radius.lg,
  },
  iconWrapActive: {
    backgroundColor: colors.primaryContainer,
  },
});

