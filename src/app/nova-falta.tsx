import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Txt } from '@/components/Txt';
import { FontFamily, Radius, Spacing, ThemeColors } from '@/constants/theme';
import { useTheme, useStyles } from '@/contexts/ThemeContext';
import { useState } from 'react';

export default function NovaFaltaScreen() {
  const router = useRouter();
  const { subjectId } = useLocalSearchParams<{ subjectId?: string }>();
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);

  const [aulasPerdidas, setAulasPerdidas] = useState(2);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <View style={styles.logoRow}>
          <Ionicons name="book-outline" size={24} color={colors.primaryLogo} />
          <Txt variant="title" color={colors.text}>IFaltei</Txt>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.titleSection}>
          <Txt variant="eyebrow" color={colors.primaryLogo}>CURADOR / FREQUÊNCIA</Txt>
          <Txt variant="h1" style={{ fontSize: 36, lineHeight: 40 }}>Registrar Falta</Txt>
          <Txt variant="body" color={colors.textSecondary} style={{ marginTop: Spacing.xs }}>
            Cada registro é um passo deliberado em sua jornada acadêmica. Documente-o com precisão.
          </Txt>
        </View>

        <View style={styles.formCard}>
          {/* Disciplina */}
          <View style={styles.field}>
            <Txt variant="label" color={colors.textSecondary}>DISCIPLINA</Txt>
            <View style={styles.inputBox}>
              <Txt variant="body" color={colors.text} style={{ fontFamily: FontFamily.medium }}>
                {subjectId ? 'Programação I' : 'Matemática Avançada II'}
              </Txt>
              <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
            </View>
          </View>

          {/* Data da Aula */}
          <View style={styles.field}>
            <Txt variant="label" color={colors.textSecondary}>DATA DA AULA</Txt>
            <View style={styles.inputBox}>
              <Txt variant="body" color={colors.text} style={{ fontFamily: FontFamily.medium }}>
                10/24/2023
              </Txt>
              <Ionicons name="calendar-outline" size={20} color={colors.textMuted} />
            </View>
          </View>

          {/* Aulas Perdidas */}
          <View style={styles.field}>
            <Txt variant="label" color={colors.textSecondary}>AULAS PERDIDAS</Txt>
            <View style={styles.stepperBox}>
              <Pressable 
                onPress={() => setAulasPerdidas(Math.max(1, aulasPerdidas - 1))}
                hitSlop={12}
              >
                <Ionicons name="remove" size={24} color={colors.primaryLogo} />
              </Pressable>
              <Txt style={{ fontFamily: FontFamily.displayBold, fontSize: 20, color: colors.text }}>
                {aulasPerdidas}
              </Txt>
              <Pressable 
                onPress={() => setAulasPerdidas(aulasPerdidas + 1)}
                hitSlop={12}
              >
                <Ionicons name="add" size={24} color={colors.primaryLogo} />
              </Pressable>
            </View>
          </View>

          {/* Impact Card */}
          <View style={styles.impactCard}>
            <View style={styles.impactHeader}>
              <View style={{ flex: 1 }}>
                <Txt variant="label" color={colors.text}>Impacto na Projeção</Txt>
                <Txt variant="caption" color={colors.textSecondary} style={{ marginTop: 2 }}>
                  Taxa de Presença em Matemática II
                </Txt>
              </View>
              <View style={styles.alertBadge}>
                <Txt variant="caption" color={colors.warningText} style={{ fontSize: 9, fontFamily: FontFamily.bold }}>
                  ZONA DE ALERTA
                </Txt>
              </View>
            </View>

            <View style={styles.progressSection}>
              <View style={styles.progressLabels}>
                <Txt variant="caption" color={colors.textSecondary}>Atual: 88%</Txt>
                <Txt variant="label" color={colors.dangerStrong} style={{ fontSize: 16 }}>Após: 82%</Txt>
              </View>
              <View style={styles.track}>
                <View style={[styles.fill, { width: '88%', backgroundColor: colors.primaryLogo }]}>
                  {/* Fake regression red bar right-aligned in the current progress */}
                  <View style={{ position: 'absolute', right: 0, width: '15%', height: '100%', backgroundColor: colors.danger, borderTopRightRadius: Radius.pill, borderBottomRightRadius: Radius.pill }} />
                </View>
              </View>
            </View>

            <View style={styles.warningRow}>
              <Ionicons name="information-circle-outline" size={16} color={colors.dangerStrong} />
              <Txt variant="caption" color={colors.textSecondary} style={{ flex: 1 }}>
                Com 82%, você está a apenas 2 faltas do limite de reprovação (75%).
              </Txt>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actions}>
            <Pressable style={styles.btnPrimary}>
              <Txt variant="label" color={colors.onPrimary}>Confirmar Falta</Txt>
            </Pressable>
            <Pressable style={styles.btnSecondary} onPress={() => router.back()}>
              <Txt variant="label" color={colors.textSecondary}>Cancelar</Txt>
            </Pressable>
          </View>
        </View>

        <Txt variant="caption" color={colors.textMuted} style={styles.footerText}>
          IFALTEI © 2026
        </Txt>
      </ScrollView>
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  backBtn: {
    marginRight: Spacing.lg,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  content: {
    padding: Spacing.xl,
    gap: Spacing.xl,
    paddingBottom: 60,
  },
  titleSection: {
    gap: 4,
  },
  
  formCard: {
    backgroundColor: colors.surfaceTint,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.xl,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
  },

  field: {
    gap: Spacing.sm,
  },
  inputBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    height: 48,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
  },
  stepperBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    height: 48,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
  },

  // Impact Card
  impactCard: {
    backgroundColor: colors.surfaceVariant,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  impactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  alertBadge: {
    backgroundColor: colors.warningContainer,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  progressSection: {
    gap: Spacing.sm,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  track: {
    height: 10,
    backgroundColor: colors.surfaceTrack,
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: 10,
    borderRadius: Radius.pill,
  },
  warningRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
  },

  // Actions
  actions: {
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  btnPrimary: {
    backgroundColor: colors.primaryDark,
    height: 52,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSecondary: {
    backgroundColor: colors.surfaceMuted,
    height: 52,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },

  footerText: {
    textAlign: 'center',
    letterSpacing: 2,
    marginTop: Spacing.xl,
  },
});
