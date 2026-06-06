import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Txt } from '@/components/Txt';
import { FontFamily, Radius, Spacing, ThemeColors } from '@/constants/theme';
import { useTheme, useStyles } from '@/contexts/ThemeContext';

function Header() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  return (
    <View style={styles.header}>
      <Pressable onPress={() => router.back()} hitSlop={12} style={styles.backBtn}>
        <Ionicons name="arrow-back" size={20} color={colors.primaryLogo} />
        <Txt variant="label" color={colors.primaryLogo}>Detalhes da Falta</Txt>
      </Pressable>
      <Txt variant="title" color={colors.text}>IFaltei</Txt>
    </View>
  );
}

function InfoBox({ icon, line1, line2 }: { icon: keyof typeof Ionicons.glyphMap; line1: string; line2: string }) {
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  return (
    <View style={styles.infoBox}>
      <Ionicons name={icon} size={18} color={colors.primaryLogo} style={{ marginTop: 2 }} />
      <View>
        <Txt variant="label">{line1}</Txt>
        <Txt variant="body" color={colors.textSecondary}>{line2}</Txt>
      </View>
    </View>
  );
}

export default function AbsenceDetailsScreen() {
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
            HISTÓRICO DO CURSO
          </Txt>
          <Txt variant="h1" style={{ fontSize: 40, lineHeight: 44 }}>Algoritmos e Lógica</Txt>
        </View>

        {/* Info Cards */}
        <View style={styles.infoRow}>
          <InfoBox icon="calendar-outline" line1="24 de" line2="Outubro, 2023" />
          <InfoBox icon="time-outline" line1="2 Aulas" line2="(08:00 - 09:40)" />
        </View>

        {/* Status Card */}
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <View style={styles.statusBadge}>
              <Txt variant="caption" color={colors.onPrimary} style={{ fontSize: 9, fontFamily: FontFamily.bold }}>
                ESTADO ATUAL
              </Txt>
            </View>
            <Ionicons name="document-text-outline" size={24} color={colors.onPrimary} />
          </View>
          <View style={{ gap: Spacing.xs }}>
            <Txt variant="h3" color={colors.onPrimary}>Status: Justificada</Txt>
            <Txt variant="caption" color={colors.onPrimary} style={{ opacity: 0.9 }}>
              Um atestado médico foi anexado. Nota: Faltas justificadas explicam o motivo, 
              mas não reduzem a contagem total de RF.
            </Txt>
          </View>
        </View>

        {/* Documentos Comprobatórios */}
        <View style={styles.docsSection}>
          <View style={styles.docsHeader}>
            <Txt variant="title" style={{ flex: 1 }}>Documentos{'\n'}Comprobatórios</Txt>
            <View style={styles.docsBadge}>
              <Txt variant="caption" color={colors.warningText} style={{ fontSize: 10, textAlign: 'center' }}>
                Necessário para{'\n'}recurso de RF
              </Txt>
            </View>
          </View>

          <View style={styles.uploadedDoc}>
            <View style={styles.pdfIcon}>
              <Ionicons name="document" size={20} color={colors.danger} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt variant="label">atestado_medico_24_10.pdf</Txt>
              <Txt variant="caption" color={colors.textMuted}>Enviado em 25 Out, 2023 • 1.2 MB</Txt>
            </View>
            <Pressable hitSlop={12}>
              <Ionicons name="trash-outline" size={20} color={colors.textSecondary} />
            </Pressable>
          </View>

          <Pressable style={styles.dashedBtn}>
            <Ionicons name="cloud-upload-outline" size={24} color={colors.textSecondary} />
            <Txt variant="label">Enviar PDF</Txt>
          </Pressable>

          <Pressable style={styles.dashedBtn}>
            <Ionicons name="camera-outline" size={24} color={colors.textSecondary} />
            <Txt variant="label">Tirar Foto</Txt>
          </Pressable>
        </View>

        {/* Zona de Perigo */}
        <View style={styles.dangerSection}>
          <Txt variant="eyebrow" color={colors.dangerStrong}>
            ZONA DE PERIGO
          </Txt>
          <View style={styles.dangerCard}>
            <View style={{ gap: 2 }}>
              <Txt variant="label" color={colors.dangerStrong}>Excluir Registro de Falta</Txt>
              <Txt variant="caption" color={colors.dangerStrong}>
                Esta ação é permanente e resetará sua contagem para este dia.
              </Txt>
            </View>
            <Pressable style={styles.dangerBtn}>
              <Txt variant="label" color={colors.onPrimary}>Excluir Falta</Txt>
            </Pressable>
          </View>
        </View>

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
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
  },
  backBtn: {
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
    gap: Spacing.xs,
  },
  
  // Info Row
  infoRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  infoBox: {
    flex: 1,
    backgroundColor: colors.surfaceVariant,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    flexDirection: 'row',
    gap: Spacing.sm,
  },

  // Status Card
  statusCard: {
    backgroundColor: colors.primaryLogo,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },

  // Documents Section
  docsSection: {
    gap: Spacing.md,
  },
  docsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xs,
  },
  docsBadge: {
    backgroundColor: colors.warningContainer,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  uploadedDoc: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: Radius.md,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  pdfIcon: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dashedBtn: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
  },

  // Danger Section
  dangerSection: {
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  dangerCard: {
    backgroundColor: colors.dangerContainer,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  dangerBtn: {
    backgroundColor: colors.dangerStrong,
    paddingVertical: Spacing.md,
    borderRadius: Radius.pill,
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.xl,
  },
});
