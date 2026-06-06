import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Txt } from '@/components/Txt';
import { TopAppBar } from '@/components/TopAppBar';
import { Colors, FontFamily, Radius, Spacing } from '@/constants/theme';

type SubjectData = {
  id: string;
  name: string;
  subtitle: string;
  absences: number;
  limit: number;
  icon: keyof typeof Ionicons.glyphMap;
};

const SUBJECTS: SubjectData[] = [
  { id: '1', name: 'Matemática', subtitle: 'Cálculo Aplicado II', absences: 10, limit: 12, icon: 'calculator-outline' },
  { id: '2', name: 'Física', subtitle: 'Mecânica Clássica', absences: 4, limit: 12, icon: 'flash-outline' },
  { id: '3', name: 'Algoritmos', subtitle: 'Estruturas de Dados III', absences: 0, limit: 16, icon: 'code-slash-outline' },
  { id: '4', name: 'Inglês', subtitle: 'Escrita Técnica', absences: 2, limit: 20, icon: 'globe-outline' },
];

function getSubjectStatus(absences: number, limit: number) {
  const percent = limit > 0 ? absences / limit : 0;
  if (percent >= 0.75) {
    return { level: 'CRÍTICO', color: Colors.danger, bg: Colors.dangerContainer, text: Colors.onPrimary };
  }
  if (percent >= 0.5) {
    return { level: 'ATENÇÃO', color: Colors.warning, bg: Colors.warningContainer, text: Colors.warningText };
  }
  return { level: 'SAUDÁVEL', color: Colors.success, bg: Colors.successContainer, text: Colors.onSuccessContainer };
}

function SubjectCard({ subject }: { subject: SubjectData }) {
  const percent = subject.limit > 0 ? Math.round((subject.absences / subject.limit) * 100) : 0;
  const status = getSubjectStatus(subject.absences, subject.limit);

  return (
    <Link href={`/disciplina/${subject.id}`} asChild>
      <Pressable style={styles.subjectCard}>
        <View style={styles.cardHeader}>
          <View style={[styles.iconBox, { backgroundColor: status.bg }]}>
            <Ionicons name={subject.icon} size={20} color={status.color} />
          </View>
          <View style={[styles.badge, { backgroundColor: status.level === 'CRÍTICO' ? Colors.danger : status.bg }]}>
            <Txt variant="caption" color={status.level === 'CRÍTICO' ? Colors.onPrimary : status.text} style={{ fontSize: 9, fontFamily: FontFamily.bold }}>
              {status.level}
            </Txt>
          </View>
        </View>

        <View style={{ gap: 2 }}>
          <Txt variant="title">{subject.name}</Txt>
          <Txt variant="caption" color={Colors.textSecondary}>
            {subject.subtitle}
          </Txt>
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressLabels}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
              <Txt style={{ fontFamily: FontFamily.displayExtra, fontSize: 32, lineHeight: 36, color: status.color }}>
                {subject.absences}
              </Txt>
              <Txt variant="body" color={Colors.textMuted}>/ {subject.limit}</Txt>
            </View>
            <Txt variant="eyebrow" color={Colors.textMuted} style={{ fontSize: 10 }}>
              LIMITE {percent}%
            </Txt>
          </View>

          <View style={styles.track}>
            <View style={[styles.fill, { width: `${percent}%`, backgroundColor: status.color }]} />
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

export default function DisciplinasScreen() {
  return (
    <View style={styles.screen}>
      <TopAppBar />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        <View style={styles.hero}>
          <Txt variant="eyebrow" color={Colors.primaryLogo}>
            SEMESTRE ATUAL
          </Txt>
          <Txt variant="h1" style={{ fontSize: 36, lineHeight: 40 }}>Portfólio{'\n'}Acadêmico</Txt>
          <Txt variant="body" color={Colors.textSecondary}>
            Gerencie seu limite de faltas com precisão. Mantenha sua contagem de ausências dentro dos limites estabelecidos para garantir o sucesso acadêmico.
          </Txt>
        </View>

        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Filtrar disciplinas..."
            placeholderTextColor={Colors.textMuted}
          />
        </View>

        <View style={styles.list}>
          {SUBJECTS.map(sub => (
            <SubjectCard key={sub.id} subject={sub} />
          ))}

          <Link href="/nova-disciplina" asChild>
            <Pressable style={styles.newSubjectCard}>
              <View style={styles.newSubjectIcon}>
                <Ionicons name="add" size={24} color={Colors.primaryLogo} />
              </View>
              <View style={{ alignItems: 'center', gap: 2 }}>
                <Txt variant="label">Nova Disciplina</Txt>
                <Txt variant="caption" color={Colors.textMuted}>
                  Adicione um novo desafio acadêmico
                </Txt>
              </View>
            </Pressable>
          </Link>
        </View>

        <View style={styles.banner}>
          <Txt variant="h2" color={Colors.onPrimary}>
            Organize seu{'\n'}semestre com{'\n'}precisão.
          </Txt>
          <Pressable style={styles.bannerBtn}>
            <Txt variant="label" color={Colors.primaryDark}>Ver Relatório do Semestre</Txt>
            <Ionicons name="arrow-forward" size={16} color={Colors.primaryDark} />
          </Pressable>
        </View>

      </ScrollView>

      <Pressable style={styles.fab}>
        <Ionicons name="add" size={32} color={Colors.onPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl, gap: Spacing.xl, paddingBottom: 120 },
  hero: { gap: Spacing.xs },
  
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    height: 48,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: 16,
    color: Colors.text,
  },

  list: { gap: Spacing.lg },

  subjectCard: {
    backgroundColor: Colors.surfaceVariant,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  progressSection: {
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  track: {
    height: 6,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceTrack,
    overflow: 'hidden',
  },
  fill: {
    height: 6,
    borderRadius: Radius.pill,
  },

  newSubjectCard: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.borderStrong,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  newSubjectIcon: {
    width: 48,
    height: 48,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  banner: {
    backgroundColor: Colors.primaryLogo,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.xl,
  },
  bannerBtn: {
    backgroundColor: '#86efac', // Light green
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radius.pill,
    gap: Spacing.sm,
  },

  fab: {
    position: 'absolute',
    right: Spacing.xl,
    bottom: Spacing.xl,
    width: 64,
    height: 64,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primaryLogo,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});
