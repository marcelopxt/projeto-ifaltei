import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Txt } from '@/components/Txt';
import { TopAppBar } from '@/components/TopAppBar';
import { FontFamily, Radius, Spacing, ThemeColors } from '@/constants/theme';
import { useTheme, useStyles } from '@/contexts/ThemeContext';

function ProgressBar({ percent, color }: { percent: number; color: string }) {
  const styles = useStyles(themeStyles);
  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${percent}%`, backgroundColor: color }]} />
    </View>
  );
}

function SectionHeader({ title, subtitle }: { title: string; subtitle: string }) {
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  return (
    <View style={styles.sectionHeader}>
      <Txt variant="title">{title}</Txt>
      <Txt variant="body" color={colors.textMuted}>
        {subtitle}
      </Txt>
    </View>
  );
}

function SettingsItem({
  icon,
  iconColor,
  title,
  subtitle,
  badgeText,
  badgeColor,
  badgeTextColor,
  showArrow,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  title: string;
  subtitle: string;
  badgeText?: string;
  badgeColor?: string;
  badgeTextColor?: string;
  showArrow?: boolean;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  return (
    <Pressable style={styles.settingsItem} onPress={onPress}>
      <View style={styles.itemIconWrap}>
        <Ionicons name={icon} size={20} color={iconColor} />
      </View>
      <View style={styles.itemTextWrap}>
        <View style={styles.itemTitleRow}>
          <Txt variant="label">{title}</Txt>
          {badgeText && badgeColor && (
            <View style={[styles.badge, { backgroundColor: badgeColor }]}>
              <Txt variant="caption" color={badgeTextColor || colors.onPrimary} style={{ fontSize: 9, fontFamily: FontFamily.bold }}>
                {badgeText}
              </Txt>
            </View>
          )}
        </View>
        <Txt variant="caption" color={colors.textMuted}>
          {subtitle}
        </Txt>
      </View>
      {showArrow && (
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      )}
    </Pressable>
  );
}

export default function PerfilScreen() {
  const { colors, mode, setMode } = useTheme();
  const styles = useStyles(themeStyles);

  return (
    <View style={styles.screen}>
      <TopAppBar />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarBorder}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={48} color={colors.onPrimary} />
            </View>
          </View>
          <View style={styles.profileInfo}>
            <Txt variant="eyebrow" color={colors.primaryLogo}>
              Conta de Estudante
            </Txt>
            <Txt variant="h2">Arthur Mendes</Txt>
            <Txt variant="body" color={colors.textMuted}>
              Engenharia de Software • IFSEMG
            </Txt>
          </View>
        </View>

        {/* Stats Card */}
        <View style={styles.statsCard}>
          <View style={styles.statsHeader}>
            <View style={styles.statsHeaderLeft}>
              <View style={styles.statsIconWrap}>
                <Ionicons name="school" size={16} color={colors.onPrimary} />
              </View>
              <Txt variant="caption" color={colors.onPrimary} style={{ opacity: 0.9 }}>
                Frequência Geral
              </Txt>
            </View>
            <View style={styles.activeBadge}>
              <Txt variant="caption" color={colors.onPrimary} style={{ fontFamily: FontFamily.bold }}>
                ATIVA
              </Txt>
            </View>
          </View>
          <Txt
            color={colors.onPrimary}
            style={{ fontFamily: FontFamily.displayExtra, fontSize: 48, lineHeight: 52 }}>
            92%
          </Txt>
          <ProgressBar percent={92} color={colors.onPrimary} />
        </View>

        {/* Section: Experiência */}
        <View style={styles.sectionGroup}>
          <SectionHeader
            title="Experiência"
            subtitle="Personalize sua interface e comportamento."
          />
          <View style={styles.cardList}>
            <SettingsItem
              icon="moon-outline"
              iconColor={colors.primaryLogo}
              title="Tema Visual"
              subtitle={`Alternar tema (Atual: ${mode === 'dark' ? 'Escuro' : mode === 'light' ? 'Claro' : 'Sistema'})`}
              onPress={() => setMode(mode === 'dark' ? 'light' : 'dark')}
            />
            <View style={styles.divider} />
            <SettingsItem
              icon="cloud-offline-outline"
              iconColor={colors.warningText}
              title="Disponibilidade Offline"
              subtitle="Última sincronização: há 2 minutos"
              badgeText="SINCRONIZADO"
              badgeColor={colors.warningContainer}
              badgeTextColor={colors.warningText}
            />
          </View>
        </View>

        {/* Section: Controles do Semestre */}
        <View style={styles.sectionGroup}>
          <SectionHeader
            title="Controles do Semestre"
            subtitle="Gerencie seus dados históricos acadêmicos."
          />
          <View style={styles.cardList}>
            <SettingsItem
              icon="calendar-clear-outline"
              iconColor={colors.danger}
              title="Finalizar Semestre"
              subtitle="Arquivar turmas atuais e resetar"
              showArrow
            />
            <View style={styles.divider} />
            <SettingsItem
              icon="list-outline"
              iconColor={colors.textSecondary}
              title="Dados e Armazenamento"
              subtitle="Exportar ou limpar seu histórico"
              showArrow
            />
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.ifLogo}>
            <Txt variant="title" color={colors.primaryLogo}>
              IF
            </Txt>
          </View>
          <View style={{ alignItems: 'center', gap: Spacing.xs }}>
            <Txt variant="label">Curador Acadêmico • v2.4.0</Txt>
            <Txt variant="caption" color={colors.textMuted} style={{ textAlign: 'center', paddingHorizontal: Spacing.xl }}>
              Projetado para elevar a experiência acadêmica. Seus dados são processados
              localmente com os mais altos padrões de privacidade e foco educacional.
            </Txt>
          </View>
          <View style={styles.footerActions}>
            <Pressable style={[styles.footerBtn, { backgroundColor: colors.primaryLogo }]}>
              <Txt variant="navLabel" color={colors.onPrimary}>
                APOIAR DEV
              </Txt>
            </Pressable>
            <Pressable style={[styles.footerBtn, { backgroundColor: colors.surfaceMuted }]}>
              <Txt variant="navLabel" color={colors.text}>
                PRIVACIDADE
              </Txt>
            </Pressable>
          </View>
        </View>

      </ScrollView>
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: Spacing.xl, gap: Spacing.xl, paddingBottom: 100 },
  
  // Profile Card
  profileCard: {
    backgroundColor: colors.surfaceTint,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatarBorder: {
    padding: 6,
    borderRadius: Radius.pill,
    backgroundColor: colors.background,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: Radius.pill,
    backgroundColor: '#4a90e2', // Simulated image background
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    alignItems: 'center',
    gap: 2,
  },
  
  // Stats Card
  statsCard: {
    backgroundColor: colors.primaryLogo,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  statsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statsHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  statsIconWrap: {
    width: 32,
    height: 32,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  track: {
    height: 6,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
  },
  fill: {
    height: 6,
    borderRadius: Radius.pill,
  },

  // Sections
  sectionGroup: {
    gap: Spacing.md,
  },
  sectionHeader: {
    gap: 2,
  },
  cardList: {
    backgroundColor: colors.surfaceVariant,
    borderRadius: Radius.xl,
    overflow: 'hidden',
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  itemIconWrap: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTextWrap: {
    flex: 1,
    gap: 2,
  },
  itemTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 68, // Aligned with text
  },

  // Footer
  footer: {
    alignItems: 'center',
    gap: Spacing.xl,
    marginTop: Spacing.xl,
  },
  ifLogo: {
    width: 48,
    height: 48,
    borderRadius: Radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  footerBtn: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.pill,
  },
});
