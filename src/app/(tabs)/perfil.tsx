import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Txt } from '@/components/Txt';
import { TopAppBar } from '@/components/TopAppBar';
import { Colors, Radius, Spacing } from '@/constants/theme';

export default function PerfilScreen() {
  return (
    <View style={styles.screen}>
      <TopAppBar />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={36} color={Colors.onPrimary} />
          </View>
          <Txt variant="h2">Marcelo Peixoto</Txt>
          <Txt variant="body" color={Colors.textMuted}>
            Engenharia de Software • 2024.1
          </Txt>
        </View>

        <View style={styles.placeholder}>
          <Ionicons name="settings-outline" size={40} color={Colors.textMuted} />
          <Txt variant="body" color={Colors.textMuted}>
            Configurações do perfil em construção.
          </Txt>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl, gap: Spacing.xxl },
  profileHeader: { alignItems: 'center', gap: Spacing.sm, paddingTop: Spacing.xl },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  placeholder: {
    backgroundColor: Colors.surfaceVariant,
    borderRadius: Radius.xl,
    padding: Spacing.xxxl,
    alignItems: 'center',
    gap: Spacing.md,
  },
});
