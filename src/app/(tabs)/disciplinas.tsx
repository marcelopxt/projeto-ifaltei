import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Txt } from '@/components/Txt';
import { TopAppBar } from '@/components/TopAppBar';
import { Colors, Radius, Spacing } from '@/constants/theme';

export default function DisciplinasScreen() {
  return (
    <View style={styles.screen}>
      <TopAppBar />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Txt variant="eyebrow" color={Colors.primary}>
            Grade do Semestre
          </Txt>
          <Txt variant="h1">Disciplinas</Txt>
          <Txt variant="bodyLarge" color={Colors.textSecondary}>
            Acompanhe a frequência de cada matéria.
          </Txt>
        </View>

        <View style={styles.placeholder}>
          <Ionicons name="book-outline" size={40} color={Colors.textMuted} />
          <Txt variant="body" color={Colors.textMuted}>
            Lista de disciplinas em construção.
          </Txt>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl, gap: Spacing.xxl },
  hero: { gap: Spacing.xs },
  placeholder: {
    backgroundColor: Colors.surfaceVariant,
    borderRadius: Radius.xl,
    padding: Spacing.xxxl,
    alignItems: 'center',
    gap: Spacing.md,
  },
});
