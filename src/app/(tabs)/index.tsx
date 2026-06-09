import { Ionicons } from '@expo/vector-icons';
import { Link, useFocusEffect } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View, Alert } from 'react-native';

import { Txt } from '@/components/Txt';
import { TopAppBar } from '@/components/TopAppBar';
import { FontFamily, Radius, Spacing, ThemeColors } from '@/constants/theme';
import { useTheme, useStyles } from '@/contexts/ThemeContext';
import { useState, useCallback, useMemo } from 'react';
import { useBancoDeDados, Disciplina } from '@/database/useBancoDeDados';

type ProcessedSubject = Disciplina & {
  total_faltas: number;
  limitAulas: number;
  usagePercent: number;
  level: 'critical' | 'warning' | 'safe';
};

function ProgressBar({ percent, color }: { percent: number; color: string }) {
  const styles = useStyles(themeStyles);
  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${Math.min(100, percent)}%`, backgroundColor: color }]} />
    </View>
  );
}

function RiskCard({ criticalCount, isHighRisk }: { criticalCount: number, isHighRisk: boolean }) {
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  
  if (criticalCount === 0) {
    return (
      <View style={[styles.riskCard, { backgroundColor: colors.successContainer }]}>
        <View style={styles.rowGap8}>
          <Ionicons name="checkmark-circle" size={18} color={colors.onSuccessContainer} />
          <Txt variant="eyebrow" color={colors.onSuccessContainer}>
            Status Acadêmico
          </Txt>
        </View>
        <Txt
          color={colors.onSuccessContainer}
          style={{ fontFamily: FontFamily.displayExtra, fontSize: 36, lineHeight: 42 }}>
          Seguro
        </Txt>
        <Txt variant="body" color={colors.onSuccessContainer} style={{ opacity: 0.8 }}>
          Nenhuma disciplina em risco no momento. Continue o bom trabalho!
        </Txt>
        <ProgressBar percent={100} color={colors.success} />
      </View>
    );
  }

  const mainColor = isHighRisk ? colors.danger : colors.warningText;
  const bgMain = isHighRisk ? colors.dangerContainer : colors.warningContainer;
  const textMain = isHighRisk ? colors.onDangerContainer : colors.warningText;

  return (
    <View style={[styles.riskCard, { backgroundColor: bgMain }]}>
      <View style={styles.rowGap8}>
        <Ionicons name="warning" size={18} color={textMain} />
        <Txt variant="eyebrow" color={textMain}>
          Nível de risco
        </Txt>
      </View>
      <Txt
        color={textMain}
        style={{ fontFamily: FontFamily.displayExtra, fontSize: 36, lineHeight: 42 }}>
        {isHighRisk ? 'Alto' : 'Moderado'}
      </Txt>
      <Txt variant="body" color={textMain} style={{ opacity: 0.8 }}>
        Você está próximo do limite (ou já ultrapassou) em {criticalCount} {criticalCount === 1 ? 'disciplina' : 'disciplinas'}.
      </Txt>
      <ProgressBar percent={isHighRisk ? 90 : 75} color={mainColor} />
    </View>
  );
}

function HeroStatsCard({ presence, totalAbsences, availableAbsences }: { presence: number, totalAbsences: number, availableAbsences: number }) {
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  return (
    <View style={styles.heroStats}>
      <View style={styles.decorCircle} />
      <View style={styles.heroTop}>
        <View style={{ flex: 1 }}>
          <Txt variant="caption" color={colors.onPrimary} style={{ opacity: 0.85 }}>
            Frequência Geral
          </Txt>
          <Txt
            color={colors.onPrimary}
            style={{ fontFamily: FontFamily.displayExtra, fontSize: 48, lineHeight: 52 }}>
            {presence.toFixed(1)}%
          </Txt>
        </View>
        <Link href="/relatorio" asChild>
          <Pressable style={styles.heroIcon}>
            <Ionicons name="trending-up" size={26} color={colors.surfaceTint} />
          </Pressable>
        </Link>
      </View>
      <View style={styles.heroDivider} />
      <View style={styles.heroBottom}>
        <View style={{ flex: 1 }}>
          <Txt variant="eyebrow" color={colors.onPrimary} style={{ opacity: 0.8 }}>
            Total de Faltas
          </Txt>
          <Txt variant="title" color={colors.onPrimary}>
            {totalAbsences} {totalAbsences === 1 ? 'Aula' : 'Aulas'}
          </Txt>
        </View>
        <View style={styles.heroVLine} />
        <View style={{ flex: 1 }}>
          <Txt variant="eyebrow" color={colors.onPrimary} style={{ opacity: 0.8 }}>
            Limite Seguro
          </Txt>
          <Txt variant="title" color={colors.onPrimary}>
            {availableAbsences} {availableAbsences === 1 ? 'Disponível' : 'Disponíveis'}
          </Txt>
        </View>
      </View>
    </View>
  );
}

function SubjectCard({ subject }: { subject: ProcessedSubject }) {
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  const critical = subject.level === 'critical';
  const accent = critical ? colors.danger : colors.warning;
  const chipBg = critical ? colors.dangerContainer : colors.warningContainer;
  const chipText = critical ? colors.onDangerContainer : colors.warningText;
  const tag = critical ? 'Risco Crítico' : 'Atenção';

  return (
    <Link href={`/disciplina/${subject.id}` as any} asChild>
      <Pressable style={styles.subjectCard}>
        <View style={styles.subjectHeader}>
          <View style={[styles.subjectBadge, { backgroundColor: accent }]}>
            <Ionicons
              name={critical ? 'alert' : 'time'}
              size={28}
              color={colors.onPrimary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Txt variant="title">{subject.nome}</Txt>
          </View>
        </View>

        <View style={styles.subjectMeta}>
          <Txt variant="label" color={colors.textSecondary}>
            {subject.total_faltas} / {subject.limitAulas} AULAS PERDIDAS
          </Txt>
          <Txt variant="label" color={accent}>
            {subject.usagePercent.toFixed(0)}% USO
          </Txt>
        </View>
        <ProgressBar percent={subject.usagePercent} color={accent} />

        <View style={[styles.tag, { backgroundColor: chipBg }]}>
          <Txt variant="caption" color={chipText}>
            {tag}
          </Txt>
        </View>
      </Pressable>
    </Link>
  );
}

function NextClassCard() {
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  return (
    <View style={styles.nextClass}>
      <View style={{ flex: 1, gap: Spacing.xs }}>
        <Txt variant="title">Organize sua rotina</Txt>
        <Txt variant="body" color={colors.textSecondary}>
          Mantenha sua grade curricular sempre atualizada para evitar surpresas no fim do semestre.
        </Txt>
      </View>
      <View style={styles.nextClassIcon}>
        <Ionicons name="calendar-outline" size={22} color={colors.primary} />
      </View>
    </View>
  );
}

export default function DashboardScreen() {
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  const db = useBancoDeDados();

  const [subjects, setSubjects] = useState<(Disciplina & { total_faltas: number })[]>([]);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      const fetchSubjects = async () => {
        try {
          const data = await db.listarDisciplinasComFaltas();
          if (isActive) {
            setSubjects(data);
          }
        } catch (error) {
          console.error(error);
          Alert.alert('Erro', 'Não foi possível carregar os dados do painel.');
        }
      };
      fetchSubjects();
      return () => {
        isActive = false;
      };
    }, [])
  );

  const stats = useMemo(() => {
    let totalCarga = 0;
    let totalFaltas = 0;
    let totalLimite = 0;
    const processed: ProcessedSubject[] = [];

    subjects.forEach(sub => {
      totalCarga += sub.total_aulas;
      totalFaltas += sub.total_faltas;
      
      const limitAulas = Math.round((sub.total_aulas * sub.limite_faltas_percentual) / 100);
      totalLimite += limitAulas;

      const usagePercent = limitAulas > 0 ? (sub.total_faltas / limitAulas) * 100 : 0;
      let level: 'critical' | 'warning' | 'safe' = 'safe';
      if (usagePercent >= 100) level = 'critical';
      else if (usagePercent >= 75) level = 'warning';

      processed.push({ ...sub, limitAulas, usagePercent, level });
    });

    const presence = totalCarga > 0 ? Math.max(0, ((totalCarga - totalFaltas) / totalCarga) * 100) : 100;
    const availableAbsences = Math.max(0, totalLimite - totalFaltas);

    const criticalList = processed.filter(s => s.level !== 'safe').sort((a, b) => b.usagePercent - a.usagePercent);
    const criticalCount = criticalList.length;
    const isHighRisk = criticalList.some(s => s.level === 'critical');

    return { presence, totalFaltas, availableAbsences, criticalList, criticalCount, isHighRisk };
  }, [subjects]);

  return (
    <View style={styles.screen}>
      <TopAppBar />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Txt variant="eyebrow" color={colors.primary}>
            Visão Geral Acadêmica
          </Txt>
          <Txt
            color={colors.text}
            style={{ fontFamily: FontFamily.displayExtra, fontSize: 40, lineHeight: 44 }}>
            Início
          </Txt>
          <Txt variant="bodyLarge" color={colors.textSecondary}>
            Gerencie sua frequência com precisão cirúrgica.
          </Txt>
        </View>

        <RiskCard criticalCount={stats.criticalCount} isHighRisk={stats.isHighRisk} />
        <HeroStatsCard presence={stats.presence} totalAbsences={stats.totalFaltas} availableAbsences={stats.availableAbsences} />

        <View style={styles.sectionHeader}>
          <View style={{ flex: 1 }}>
            <Txt variant="h1">Disciplinas Críticas</Txt>
            <Txt variant="bodyLarge" color={colors.textSecondary}>
              {stats.criticalCount > 0 ? 'Itens que exigem atenção imediata' : 'Nenhuma disciplina em risco.'}
            </Txt>
          </View>
          <Link href="/disciplinas" asChild>
            <Pressable style={styles.linkBtn}>
              <Txt variant="label" color={colors.primary}>
                Ver Todas
              </Txt>
              <Ionicons name="arrow-forward" size={16} color={colors.primary} />
            </Pressable>
          </Link>
        </View>

        {stats.criticalList.length > 0 && (
          <View style={{ gap: Spacing.lg }}>
            {stats.criticalList.map((s) => (
              <SubjectCard key={s.id} subject={s} />
            ))}
          </View>
        )}

        <NextClassCard />
      </ScrollView>

      <Link href="/nova-falta" asChild>
        <Pressable style={styles.fab}>
          <Ionicons name="add" size={22} color={colors.onPrimary} />
          <Txt variant="label" color={colors.onPrimary} style={{ fontSize: 16 }}>
            Lançar Falta
          </Txt>
        </Pressable>
      </Link>
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: Spacing.xl,
    gap: Spacing.xxl,
    paddingBottom: 120,
  },
  hero: {
    gap: Spacing.xs,
  },
  rowGap8: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  // Risk card
  riskCard: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  track: {
    height: 8,
    borderRadius: Radius.pill,
    backgroundColor: colors.surfaceTrack,
    overflow: 'hidden',
  },
  fill: {
    height: 8,
    borderRadius: Radius.pill,
  },
  // Hero stats card
  heroStats: {
    backgroundColor: colors.primary,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.lg,
    overflow: 'hidden',
  },
  decorCircle: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: Radius.pill,
    backgroundColor: colors.onPrimary,
    opacity: 0.06,
    right: -60,
    top: -60,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: Radius.lg,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  heroBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  heroVLine: {
    width: 1,
    height: 36,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  // Section header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
  },
  // Subject card
  subjectCard: {
    backgroundColor: colors.surfaceVariant,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  subjectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  subjectBadge: {
    width: 56,
    height: 56,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subjectMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  // Next class
  nextClass: {
    backgroundColor: colors.surfaceTrack,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  nextClassIcon: {
    width: 48,
    height: 48,
    borderRadius: Radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // FAB
  fab: {
    position: 'absolute',
    right: Spacing.xl,
    bottom: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    borderRadius: Radius.pill,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});
