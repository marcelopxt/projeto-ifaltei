import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Txt } from '@/components/Txt';
import { TopAppBar } from '@/components/TopAppBar';
import { Colors, FontFamily, Radius, Spacing } from '@/constants/theme';

type CriticalSubject = {
  name: string;
  teacher: string;
  absences: number;
  limit: number;
  usage: number;
  level: 'critical' | 'warning';
};

const CRITICAL_SUBJECTS: CriticalSubject[] = [
  {
    name: 'Cálculo Avançado IV',
    teacher: 'Prof. Ricardo Mendes • Seg/Qua',
    absences: 9,
    limit: 10,
    usage: 90,
    level: 'critical',
  },
  {
    name: 'Estruturas de Dados',
    teacher: 'Prof. Helena Silva • Ter/Qui',
    absences: 6,
    limit: 8,
    usage: 75,
    level: 'warning',
  },
];

function ProgressBar({ percent, color }: { percent: number; color: string }) {
  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${percent}%`, backgroundColor: color }]} />
    </View>
  );
}

function RiskCard() {
  return (
    <View style={styles.riskCard}>
      <View style={styles.rowGap8}>
        <Ionicons name="warning" size={18} color={Colors.warningText} />
        <Txt variant="eyebrow" color={Colors.warningText}>
          Nível de risco
        </Txt>
      </View>
      <Txt
        color={Colors.warningText}
        style={{ fontFamily: FontFamily.displayExtra, fontSize: 36, lineHeight: 42 }}>
        Moderado
      </Txt>
      <Txt variant="body" color={Colors.textSecondary}>
        Você está próximo do limite em 2 disciplinas. Tenha cautela nas próximas 3 semanas.
      </Txt>
      <ProgressBar percent={67} color={Colors.warningText} />
    </View>
  );
}

function HeroStatsCard() {
  return (
    <View style={styles.heroStats}>
      <View style={styles.decorCircle} />
      <View style={styles.heroTop}>
        <View style={{ flex: 1 }}>
          <Txt variant="caption" color={Colors.onPrimary} style={{ opacity: 0.85 }}>
            Frequência Geral
          </Txt>
          <Txt
            color={Colors.onPrimary}
            style={{ fontFamily: FontFamily.displayExtra, fontSize: 48, lineHeight: 52 }}>
            88.4%
          </Txt>
        </View>
        <View style={styles.heroIcon}>
          <Ionicons name="trending-up" size={26} color={Colors.surfaceTint} />
        </View>
      </View>
      <View style={styles.heroDivider} />
      <View style={styles.heroBottom}>
        <View style={{ flex: 1 }}>
          <Txt variant="eyebrow" color={Colors.onPrimary} style={{ opacity: 0.8 }}>
            Total de Faltas
          </Txt>
          <Txt variant="title" color={Colors.onPrimary}>
            12 Aulas
          </Txt>
        </View>
        <View style={styles.heroVLine} />
        <View style={{ flex: 1 }}>
          <Txt variant="eyebrow" color={Colors.onPrimary} style={{ opacity: 0.8 }}>
            Limite Seguro
          </Txt>
          <Txt variant="title" color={Colors.onPrimary}>
            18 Disponíveis
          </Txt>
        </View>
      </View>
    </View>
  );
}

function SubjectCard({ subject }: { subject: CriticalSubject }) {
  const critical = subject.level === 'critical';
  const accent = critical ? Colors.danger : Colors.warning;
  const chipBg = critical ? Colors.dangerContainer : Colors.warningContainer;
  const chipText = critical ? Colors.onDangerContainer : Colors.warningText;
  const tag = critical ? 'Risco Crítico' : 'Atenção';

  return (
    <View style={styles.subjectCard}>
      <View style={styles.subjectHeader}>
        <View style={[styles.subjectBadge, { backgroundColor: accent }]}>
          <Ionicons
            name={critical ? 'alert' : 'time'}
            size={28}
            color={Colors.onPrimary}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Txt variant="title">{subject.name}</Txt>
          <Txt variant="body" color={Colors.textMuted}>
            {subject.teacher}
          </Txt>
        </View>
      </View>

      <View style={styles.subjectMeta}>
        <Txt variant="label" color={Colors.textSecondary}>
          {subject.absences} / {subject.limit} FALTAS
        </Txt>
        <Txt variant="label" color={accent}>
          {subject.usage}% USO
        </Txt>
      </View>
      <ProgressBar percent={subject.usage} color={accent} />

      <View style={[styles.tag, { backgroundColor: chipBg }]}>
        <Txt variant="caption" color={chipText}>
          {tag}
        </Txt>
      </View>
    </View>
  );
}

function NextClassCard() {
  return (
    <View style={styles.nextClass}>
      <View style={{ flex: 1, gap: Spacing.xs }}>
        <Txt variant="title">Próxima Aula</Txt>
        <Txt variant="body" color={Colors.textSecondary}>
          Redes de Computadores
        </Txt>
        <Txt variant="label" color={Colors.primary}>
          Começa em 45 min • Sala 402
        </Txt>
      </View>
      <View style={styles.nextClassIcon}>
        <Ionicons name="time-outline" size={22} color={Colors.primary} />
      </View>
    </View>
  );
}

export default function DashboardScreen() {
  return (
    <View style={styles.screen}>
      <TopAppBar />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Txt variant="eyebrow" color={Colors.primary}>
            Visão Geral Acadêmica
          </Txt>
          <Txt
            color={Colors.text}
            style={{ fontFamily: FontFamily.displayExtra, fontSize: 40, lineHeight: 44 }}>
            Semestre Atual: 2024.1
          </Txt>
          <Txt variant="bodyLarge" color={Colors.textSecondary}>
            Gerencie sua frequência com precisão cirúrgica.
          </Txt>
        </View>

        <RiskCard />
        <HeroStatsCard />

        <View style={styles.sectionHeader}>
          <View style={{ flex: 1 }}>
            <Txt variant="h1">Disciplinas Críticas</Txt>
            <Txt variant="bodyLarge" color={Colors.textSecondary}>
              Itens que exigem atenção imediata
            </Txt>
          </View>
          <Link href="/disciplinas" asChild>
            <Pressable style={styles.linkBtn}>
              <Txt variant="label" color={Colors.primary}>
                Ver Grade
              </Txt>
              <Ionicons name="arrow-forward" size={16} color={Colors.primary} />
            </Pressable>
          </Link>
        </View>

        <View style={{ gap: Spacing.lg }}>
          {CRITICAL_SUBJECTS.map((s) => (
            <SubjectCard key={s.name} subject={s} />
          ))}
        </View>

        <NextClassCard />
      </ScrollView>

      <Pressable style={styles.fab}>
        <Ionicons name="add" size={22} color={Colors.onPrimary} />
        <Txt variant="label" color={Colors.onPrimary} style={{ fontSize: 16 }}>
          Lançar Falta
        </Txt>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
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
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  track: {
    height: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceTrack,
    overflow: 'hidden',
  },
  fill: {
    height: 8,
    borderRadius: Radius.pill,
  },
  // Hero stats card
  heroStats: {
    backgroundColor: Colors.primary,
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
    backgroundColor: Colors.onPrimary,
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
    backgroundColor: Colors.surfaceVariant,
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
    backgroundColor: Colors.surfaceTrack,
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
    backgroundColor: Colors.surface,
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
    backgroundColor: Colors.primary,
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
