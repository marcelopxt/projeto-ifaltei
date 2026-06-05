import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Txt } from '@/components/Txt';
import { Colors, Radius, Spacing } from '@/constants/theme';

type IconName = keyof typeof Ionicons.glyphMap;

const TABS: { name: string; label: string; icon: IconName }[] = [
  { name: 'index', label: 'INÍCIO', icon: 'home' },
  { name: 'disciplinas', label: 'DISCIPLINAS', icon: 'book' },
  { name: 'perfil', label: 'PERFIL', icon: 'person' },
];

export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={({ state, navigation }) => (
        <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, Spacing.md) }]}>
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
                    color={focused ? Colors.primaryDark : Colors.textMuted}
                  />
                </View>
                <Txt
                  variant="navLabel"
                  color={focused ? Colors.primaryDark : Colors.textMuted}>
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

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.sm,
    paddingHorizontal: Spacing.sm,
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
    backgroundColor: Colors.primaryContainer,
  },
});
