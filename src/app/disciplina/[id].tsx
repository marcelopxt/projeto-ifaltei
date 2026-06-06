import { Ionicons } from '@expo/vector-icons';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Txt } from '@/components/Txt';
import { FontFamily, Radius, Spacing, ThemeColors } from '@/constants/theme';
import { useTheme, useStyles } from '@/contexts/ThemeContext';

type HistoryItem = {
  id: string;
  month: string;
  day: string;
  title: string;
  details: string;
  status: 'PENDENTE' | 'JUSTIFICADA';
};

const HISTORY: HistoryItem[] = [
  { id: '1', month: 'OUT', day: '14', title: 'Aula Dupla', details: '2 horas • Sessão de Lab', status: 'PENDENTE' },
  { id: '2', month: 'OUT', day: '12', title: 'Aula Normal', details: '1 hora • Teórica\nSala 4', status: 'JUSTIFICADA' },
  { id: '3', month: 'SET', day: '28', title: 'Oficina', details: '4 horas • Atividade Extra', status: 'PENDENTE' },
];

function Header() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  return (
    <View style={styles.header}>
      <Pressable onPress={() => router.back()} hitSlop={12}>
        <Ionicons name="arrow-back" size={24} color={colors.textMuted} />
      </Pressable>
      <Txt variant="title" color={colors.primaryLogo}>IFaltei</Txt>
      <Ionicons name="book-outline" size={24} color={colors.text} />
    </View>
  );
}

export default function SubjectDetailsScreen() {
  const { id } = useLocalSearchParams();
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);

  return (
    <View style={styles.screen}>
      <Header />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Title Section */}
        <View style={styles.titleSection}>
          <Txt variant="eyebrow" color={colors.warningText}>
            INFORMÁTICA / 1º SEMESTRE
          </Txt>
          <Txt variant="h1" style={{ fontSize: 40, lineHeight: 44 }}>Programação I</Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.xs }}>
            <View style={styles.statusBadge}>
              <Txt variant="caption" color={colors.onPrimary}>Em Curso</Txt>
            </View>
            <Txt variant="body" color={colors.textSecondary}>
              85% Pontuação de Presença
            </Txt>
          </View>
        </View>

        {/* Current Absences Card */}
        <View style={styles.absencesCard}>
          <Txt variant="eyebrow" color={colors.onPrimary} style={{ opacity: 0.8 }}>
            FALTAS ATUAIS
          </Txt>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: Spacing.xs }}>
            <Txt style={{ fontFamily: FontFamily.displayExtra, fontSize: 64, lineHeight: 70, color: colors.onPrimary }}>
              12
            </Txt>
            <Txt variant="h3" color={colors.onPrimary} style={{ opacity: 0.8 }}>
              / 20 Limite
            </Txt>
          </View>

          <View style={styles.track}>
            <View style={styles.fill} />
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="information-circle-outline" size={16} color={colors.onPrimary} />
            <Txt variant="caption" color={colors.onPrimary} style={{ flex: 1 }}>
              Você pode faltar mais 8 aulas antes de reprovar.
            </Txt>
          </View>
        </View>

        {/* Warning Card */}
        <View style={styles.warningCard}>
          <Ionicons name="warning-outline" size={24} color={colors.warningText} />
          <View style={{ gap: 2 }}>
            <Txt variant="title" color={colors.warningText}>Aviso de Proximidade</Txt>
            <Txt variant="body" color={colors.warningText} style={{ opacity: 0.8 }}>
              Aproximando-se do limite de 75%.
            </Txt>
          </View>
        </View>

        {/* History Section */}
        <View style={styles.historySection}>
          <View style={styles.historyHeader}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt variant="h2">Histórico</Txt>
              <Txt variant="body" color={colors.textSecondary}>
                Lista detalhada de faltas registradas.
              </Txt>
            </View>
            <Pressable style={styles.filterBtn}>
              <Ionicons name="filter" size={16} color={colors.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.historyList}>
            {HISTORY.map((item) => {
              const isPending = item.status === 'PENDENTE';
              const badgeColor = isPending ? colors.danger : colors.success;
              const badgeBg = isPending ? colors.dangerContainer : colors.successContainer;
              const badgeIcon = isPending ? 'alert-circle-outline' : 'checkmark-circle-outline';

              return (
                <Link key={item.id} href={`/falta/${item.id}` as any} asChild>
                  <Pressable style={styles.historyItem}>
                    <View style={styles.dateCol}>
                      <Txt variant="eyebrow" style={{ fontSize: 10 }}>{item.month}</Txt>
                      <Txt variant="h2">{item.day}</Txt>
                    </View>
                    <View style={styles.infoCol}>
                      <Txt variant="title">{item.title}</Txt>
                      <Txt variant="caption" color={colors.textSecondary}>
                        {item.details}
                      </Txt>
                    </View>
                    <View style={[styles.itemBadge, { backgroundColor: badgeBg }]}>
                      <Ionicons name={badgeIcon} size={12} color={badgeColor} />
                      <Txt variant="caption" color={badgeColor} style={{ fontSize: 9, fontFamily: FontFamily.bold }}>
                        {item.status}
                      </Txt>
                    </View>
                  </Pressable>
                </Link>
              );
            })}
          </View>
        </View>

      </ScrollView>

      {/* Main FAB */}
      <View style={styles.fabContainer}>
        <Link href={`/nova-falta?subjectId=${id}`} asChild>
          <Pressable style={styles.mainFab}>
            <Ionicons name="add" size={20} color={colors.onPrimary} />
            <Txt variant="label" color={colors.onPrimary}>Registrar Falta</Txt>
          </Pressable>
        </Link>
      </View>
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
  },
  content: {
    padding: Spacing.xl,
    gap: Spacing.xl,
    paddingBottom: 100,
  },
  titleSection: {
    gap: Spacing.xs,
  },
  statusBadge: {
    backgroundColor: colors.primaryLogo,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.pill,
  },

  // Absences Card
  absencesCard: {
    backgroundColor: colors.primaryLogo,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  track: {
    height: 8,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: Spacing.xs,
  },
  fill: {
    width: '60%',
    height: 8,
    borderRadius: Radius.pill,
    backgroundColor: colors.onPrimary,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },

  // Warning Card
  warningCard: {
    backgroundColor: colors.warningContainer,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },

  // History Section
  historySection: {
    gap: Spacing.lg,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  filterBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyList: {
    gap: Spacing.md,
  },
  historyItem: {
    backgroundColor: colors.surfaceVariant,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  dateCol: {
    alignItems: 'center',
    width: 40,
  },
  infoCol: {
    flex: 1,
    gap: 2,
  },
  itemBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },

  // FAB
  fabContainer: {
    position: 'absolute',
    bottom: Spacing.xl,
    left: 0,
    right: 0,
    alignItems: 'flex-end',
    paddingHorizontal: Spacing.xl,
  },
  mainFab: {
    backgroundColor: colors.primaryDark,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.pill,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});
