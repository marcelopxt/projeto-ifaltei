import { Ionicons } from '@expo/vector-icons';
import { Link, useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View, Alert } from 'react-native';

import { Txt } from '@/components/Txt';
import { FontFamily, Radius, Spacing, ThemeColors } from '@/constants/theme';
import { useTheme, useStyles } from '@/contexts/ThemeContext';
import { useState, useCallback } from 'react';
import { useBancoDeDados, Disciplina, Falta } from '@/database/useBancoDeDados';

function Header({ id }: { id: string | undefined }) {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  return (
    <View style={styles.header}>
      <Pressable onPress={() => router.back()} hitSlop={12}>
        <Ionicons name="arrow-back" size={24} color={colors.textMuted} />
      </Pressable>
      <Txt variant="title" color={colors.primaryLogo}>IFaltei</Txt>
      {id ? (
        <Link href={`/editar-disciplina?id=${id}` as any} asChild>
          <Pressable hitSlop={12}>
            <Ionicons name="create-outline" size={24} color={colors.text} />
          </Pressable>
        </Link>
      ) : (
        <Ionicons name="book-outline" size={24} color={colors.text} />
      )}
    </View>
  );
}

function formatDateStr(dateStr: string) {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return { month: '???', day: '??' };
  const [yyyy, mm, dd] = parts;
  const months = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
  return { month: months[parseInt(mm, 10) - 1], day: dd };
}

export default function SubjectDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  const db = useBancoDeDados();

  const [subject, setSubject] = useState<(Disciplina & { total_faltas: number }) | null>(null);
  const [history, setHistory] = useState<Falta[]>([]);
  const [filterMode, setFilterMode] = useState<'Todas' | 'Justificadas' | 'Não Justificadas'>('Todas');

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      const fetchData = async () => {
        if (!id) return;
        try {
          const subjects = await db.listarDisciplinasComFaltas();
          const target = subjects.find(s => s.id === Number(id));
          if (target && isActive) setSubject(target);

          const historyData = await db.obterFaltasDaDisciplina(Number(id));
          if (isActive) setHistory(historyData);
        } catch (error) {
          console.error(error);
          Alert.alert('Erro', 'Não foi possível carregar as informações da disciplina.');
        }
      };
      fetchData();
      return () => { isActive = false; };
    }, [id])
  );

  if (!subject) {
    return (
      <View style={[styles.screen, { justifyContent: 'center', alignItems: 'center' }]}>
        <Txt color={colors.textSecondary}>Carregando...</Txt>
      </View>
    );
  }

  const totalAulas = subject.total_aulas || 0;
  const currentAbsences = subject.total_faltas || 0;
  const limitPercent = subject.limite_faltas_percentual || 0;
  const safeLimitAulas = (totalAulas * limitPercent) / 100;
  
  const presenceScore = totalAulas > 0 ? Math.max(0, ((totalAulas - currentAbsences) / totalAulas) * 100) : 100;
  const remainingAbsences = Math.floor(safeLimitAulas - currentAbsences);
  const percentUsed = safeLimitAulas > 0 ? (currentAbsences / safeLimitAulas) * 100 : 0;
  
  const isDanger = currentAbsences >= safeLimitAulas;
  const isWarning = percentUsed >= 75 && !isDanger;

  const handleFilter = () => {
    Alert.alert('Filtrar Histórico', 'Qual tipo de falta deseja visualizar?', [
      { text: 'Todas as Faltas', onPress: () => setFilterMode('Todas') },
      { text: 'Apenas Justificadas', onPress: () => setFilterMode('Justificadas') },
      { text: 'Não Justificadas', onPress: () => setFilterMode('Não Justificadas') }
    ], { cancelable: true });
  };

  const filteredHistory = history.filter(item => {
    if (filterMode === 'Justificadas') return item.status === 'Justificada';
    if (filterMode === 'Não Justificadas') return item.status !== 'Justificada';
    return true;
  });

  return (
    <View style={styles.screen}>
      <Header id={id} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Title Section */}
        <View style={styles.titleSection}>
          <Txt variant="eyebrow" color={colors.warningText}>
            DISCIPLINA
          </Txt>
          <Txt variant="h1" style={{ fontSize: 40, lineHeight: 44 }}>{subject.nome}</Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.xs }}>
            <View style={styles.statusBadge}>
              <Txt variant="caption" color={colors.onPrimary}>Em Curso</Txt>
            </View>
            <Txt variant="body" color={colors.textSecondary}>
              {presenceScore.toFixed(1)}% Pontuação de Presença
            </Txt>
          </View>
        </View>

        {/* Current Absences Card */}
        <View style={[styles.absencesCard, isDanger && { backgroundColor: colors.danger }]}>
          <Txt variant="eyebrow" color={colors.onPrimary} style={{ opacity: 0.8 }}>
            FALTAS ATUAIS
          </Txt>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: Spacing.xs }}>
            <Txt style={{ fontFamily: FontFamily.displayExtra, fontSize: 64, lineHeight: 70, color: colors.onPrimary }}>
              {currentAbsences}
            </Txt>
            <Txt variant="h3" color={colors.onPrimary} style={{ opacity: 0.8 }}>
              / {safeLimitAulas} Permitidas
            </Txt>
          </View>

          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.min(100, percentUsed)}%`, backgroundColor: isDanger ? 'rgba(255,255,255,0.8)' : colors.onPrimary }]} />
          </View>

          <View style={styles.infoRow}>
            <Ionicons name={isDanger ? "warning" : "information-circle-outline"} size={16} color={colors.onPrimary} />
            <Txt variant="caption" color={colors.onPrimary} style={{ flex: 1 }}>
              {isDanger 
                ? 'Você ultrapassou o limite máximo de faltas. Reprovação por falta!' 
                : remainingAbsences === 0 
                  ? 'Você não pode mais faltar, está exatamente no limite!' 
                  : `Você pode faltar mais ${remainingAbsences} aulas antes de reprovar.`}
            </Txt>
          </View>
        </View>

        {/* Warning Card */}
        {isWarning && (
          <View style={styles.warningCard}>
            <Ionicons name="warning-outline" size={24} color={colors.warningText} />
            <View style={{ gap: 2 }}>
              <Txt variant="title" color={colors.warningText}>Aviso de Proximidade</Txt>
              <Txt variant="body" color={colors.warningText} style={{ opacity: 0.8 }}>
                Aproximando-se do limite. Faltas atingiram {percentUsed.toFixed(0)}% da quantidade limite permitida.
              </Txt>
            </View>
          </View>
        )}

        {/* History Section */}
        <View style={styles.historySection}>
          <View style={styles.historyHeader}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt variant="h2">Histórico</Txt>
              <Txt variant="body" color={colors.textSecondary}>
                Lista detalhada de faltas registradas.
              </Txt>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
              {filterMode !== 'Todas' && (
                <Txt variant="caption" color={colors.primaryLogo}>{filterMode}</Txt>
              )}
              <Pressable style={styles.filterBtn} onPress={handleFilter}>
                <Ionicons name={filterMode === 'Todas' ? 'filter-outline' : 'filter'} size={16} color={filterMode === 'Todas' ? colors.textSecondary : colors.primaryLogo} />
              </Pressable>
            </View>
          </View>

          <View style={styles.historyList}>
            {filteredHistory.length === 0 ? (
              <Txt variant="body" color={colors.textMuted} style={{ textAlign: 'center', paddingVertical: Spacing.xl }}>
                Nenhuma falta encontrada.
              </Txt>
            ) : (
              filteredHistory.map((item) => {
                const dateParts = formatDateStr(item.data_falta);
                return (
                  <Link key={item.id} href={`/falta/${item.id}` as any} asChild>
                    <Pressable style={styles.historyItem}>
                      <View style={styles.dateCol}>
                        <Txt variant="eyebrow" style={{ fontSize: 10 }}>{dateParts.month}</Txt>
                        <Txt variant="h2">{dateParts.day}</Txt>
                      </View>
                      <View style={styles.infoCol}>
                        <Txt variant="title">{item.quantidade > 1 ? `${item.quantidade} Aulas Perdidas` : 'Falta Única'}</Txt>
                        <Txt variant="caption" color={colors.textSecondary}>
                          Registrada via App
                        </Txt>
                      </View>
                      <View style={[styles.itemBadge, { backgroundColor: item.status === 'Justificada' ? colors.successContainer : colors.dangerContainer }]}>
                        <Ionicons name={item.status === 'Justificada' ? 'checkmark-circle-outline' : 'alert-circle-outline'} size={12} color={item.status === 'Justificada' ? colors.success : colors.danger} />
                        <Txt variant="caption" color={item.status === 'Justificada' ? colors.success : colors.danger} style={{ fontSize: 9, fontFamily: FontFamily.bold }}>
                          {item.status === 'Justificada' ? 'JUSTIFICADA' : 'NÃO JUSTIFICADA'}
                        </Txt>
                      </View>
                    </Pressable>
                  </Link>
                );
              })
            )}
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
