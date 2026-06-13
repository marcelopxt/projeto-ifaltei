import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, ScrollView, StyleSheet, View, Alert, TextInput, KeyboardAvoidingView, Platform, Linking } from 'react-native';
import { useState, useCallback } from 'react';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { useFocusEffect } from 'expo-router';

import { Txt } from '@/components/Txt';
import { TopAppBar } from '@/components/TopAppBar';
import { FontFamily, Radius, Spacing, ThemeColors } from '@/constants/theme';
import { useTheme, useStyles } from '@/contexts/ThemeContext';
import { useBancoDeDados, Perfil } from '@/database/useBancoDeDados';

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

function ThemeOption({ 
  name, 
  color, 
  isSelected, 
  onPress 
}: { 
  name: string; 
  color: string; 
  isSelected: boolean; 
  onPress: () => void; 
}) {
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);

  return (
    <Pressable 
      style={[
        styles.themeOptionCard, 
        isSelected && { borderColor: colors.primaryLogo, borderWidth: 1.5, backgroundColor: colors.surface }
      ]}
      onPress={onPress}
    >
      <View style={styles.themeCircleBorder}>
        <View style={[styles.themeCircle, { backgroundColor: color }]} />
      </View>
      {isSelected && (
        <View style={styles.checkIcon}>
          <Ionicons name="checkmark-circle" size={20} color={colors.primaryLogo} />
        </View>
      )}
      <Txt variant="label" style={{ fontSize: 13, marginTop: Spacing.sm }}>{name}</Txt>
    </Pressable>
  );
}

export default function PerfilScreen() {
  const { colors, mode, setMode } = useTheme();
  const styles = useStyles(themeStyles);
  const db = useBancoDeDados();
  
  const [themeModalVisible, setThemeModalVisible] = useState(false);
  const [tempMode, setTempMode] = useState(mode);
  const [globalPresence, setGlobalPresence] = useState(100);

  // Profile Form States
  const [perfil, setPerfil] = useState<Perfil>({ id: 1, nome: '', curso: '', semestre: '' });
  const [isEditProfileVisible, setIsEditProfileVisible] = useState(false);
  const [editNome, setEditNome] = useState('');
  const [editCurso, setEditCurso] = useState('');
  const [editSemestre, setEditSemestre] = useState('');

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      const fetchStats = async () => {
        try {
          // Fetch Profile
          const p = await db.obterPerfil();
          if (isActive) {
            setPerfil(p);
            setEditNome(p.nome);
            setEditCurso(p.curso);
            setEditSemestre(p.semestre);
          }

          // Fetch Faltas
          const data = await db.listarDisciplinasComFaltas();
          if (isActive) {
            let totalCarga = 0;
            let totalFaltas = 0;
            data.forEach(sub => {
              totalCarga += sub.total_aulas;
              totalFaltas += sub.total_faltas;
            });
            const presence = totalCarga > 0 ? Math.max(0, ((totalCarga - totalFaltas) / totalCarga) * 100) : 100;
            setGlobalPresence(presence);
          }
        } catch (error) {
          console.error(error);
        }
      };
      fetchStats();
      return () => { isActive = false; };
    }, [])
  );

  const handleOpenThemeModal = () => {
    setTempMode(mode);
    setThemeModalVisible(true);
  };

  const handleConfirmTheme = () => {
    setMode(tempMode);
    setThemeModalVisible(false);
  };

  const handleSaveProfile = async () => {
    try {
      await db.atualizarPerfil(editNome, editCurso, editSemestre);
      setPerfil({ id: 1, nome: editNome, curso: editCurso, semestre: editSemestre });
      setIsEditProfileVisible(false);
    } catch (e) {
      Alert.alert("Erro", "Não foi possível salvar o perfil.");
    }
  };

  const handleClearDatabase = () => {
    Alert.alert(
      "Finalizar Semestre",
      "Tem certeza que deseja apagar todas as disciplinas e faltas? Esta ação não pode ser desfeita. (O perfil não será apagado)",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Apagar Tudo", 
          style: "destructive", 
          onPress: async () => {
            try {
              await db.limparBancoDeDados();
              Alert.alert("Sucesso", "As disciplinas e faltas foram apagadas. Você pode começar um novo semestre!");
              setGlobalPresence(100); 
            } catch (e) {
              Alert.alert("Erro", "Não foi possível limpar o banco.");
            }
          } 
        }
      ]
    );
  };

  const handleExportData = async () => {
    try {
      const data = await db.exportarDadosParaJSON();
      const jsonStr = JSON.stringify(data, null, 2);
      const fileUri = FileSystem.documentDirectory + 'ifaltei_backup.json';
      await FileSystem.writeAsStringAsync(fileUri, jsonStr, { encoding: 'utf8' });
      
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'application/json',
          dialogTitle: 'Exportar Backup do IFaltei',
          UTI: 'public.json'
        });
      } else {
        Alert.alert("Erro", "O compartilhamento não está disponível neste dispositivo.");
      }
    } catch (e) {
      console.error(e);
      Alert.alert("Erro", "Não foi possível gerar o arquivo de exportação.");
    }
  };

  return (
    <View style={styles.screen}>
      <TopAppBar />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <Pressable 
            style={styles.editProfileBtn}
            onPress={() => setIsEditProfileVisible(true)}
            hitSlop={12}
          >
            <Ionicons name="pencil" size={20} color={colors.textMuted} />
          </Pressable>
          <View style={styles.avatarBorder}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={48} color={colors.onPrimary} />
            </View>
          </View>
          <View style={styles.profileInfo}>
            <Txt variant="eyebrow" color={colors.primaryLogo}>
              Conta de Estudante
            </Txt>
            <Txt variant="h2">{perfil.nome || 'Estudante'}</Txt>
            <Txt variant="body" color={colors.textMuted} style={{ textAlign: 'center' }}>
              {(perfil.curso || 'Seu Curso')} • {perfil.semestre && !isNaN(Number(perfil.semestre)) ? `${perfil.semestre}º Semestre` : '1º Semestre'}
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
                Frequência Global
              </Txt>
            </View>
            <View style={styles.activeBadge}>
              <Txt variant="caption" color={colors.onPrimary} style={{ fontFamily: FontFamily.bold }}>
                STATUS
              </Txt>
            </View>
          </View>
          <Txt
            color={colors.onPrimary}
            style={{ fontFamily: FontFamily.displayExtra, fontSize: 48, lineHeight: 52 }}>
            {globalPresence.toFixed(1)}%
          </Txt>
          <ProgressBar percent={globalPresence} color={colors.onPrimary} />
        </View>

        {/* Section: Experiência */}
        <View style={styles.sectionGroup}>
          <SectionHeader
            title="Experiência"
            subtitle="Personalize sua interface e comportamento."
          />
          <View style={styles.cardList}>
            <SettingsItem
              icon="color-palette-outline"
              iconColor={colors.primaryLogo}
              title="Tema Visual"
              subtitle={`Personalize sua interface e cores`}
              onPress={handleOpenThemeModal}
            />
            <View style={styles.divider} />
            <SettingsItem
              icon="cloud-offline-outline"
              iconColor={colors.warningText}
              title="Disponibilidade Offline"
              subtitle="Sincronização 100% local com o dispositivo"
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
              onPress={handleClearDatabase}
            />
            <View style={styles.divider} />
            <SettingsItem
              icon="share-outline"
              iconColor={colors.textSecondary}
              title="Exportar Dados (Backup)"
              subtitle="Salvar ou compartilhar seu histórico"
              showArrow
              onPress={handleExportData}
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
            <Pressable
              style={[styles.footerBtn, { backgroundColor: colors.primaryLogo }]}
              onPress={() => Linking.openURL('https://github.com/marcelopxt/projeto-ifaltei.git')}
            >
              <Txt variant="navLabel" color={colors.onPrimary}>
                APOIAR DEV
              </Txt>
            </Pressable>
            <Pressable
              style={[styles.footerBtn, { backgroundColor: colors.surfaceMuted }]}
              onPress={() => Linking.openURL('https://drive.google.com/file/d/16kZ2qOMOr95tQtnA-QGyPeIChEF1l9EG/view?usp=sharing')}
            >
              <Txt variant="navLabel" color={colors.text}>
                PRIVACIDADE
              </Txt>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* Modal Personalizar Tema */}
      <Modal
        visible={themeModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setThemeModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalDragHandle} />
            
            <View style={styles.modalHeader}>
              <Txt variant="h2">Personalizar Tema</Txt>
              <Pressable style={styles.closeBtn} onPress={() => setThemeModalVisible(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </Pressable>
            </View>

            <View style={styles.themeGrid}>
              <ThemeOption 
                name="Claro" 
                color="#fbf9f1" 
                isSelected={tempMode === 'light'} 
                onPress={() => setTempMode('light')} 
              />
              <ThemeOption 
                name="Escuro" 
                color="#2a2a2a" 
                isSelected={tempMode === 'dark'} 
                onPress={() => setTempMode('dark')} 
              />
              <ThemeOption 
                name="Lilás" 
                color="#c084fc" 
                isSelected={tempMode === 'lilac'} 
                onPress={() => setTempMode('lilac')} 
              />
              <ThemeOption 
                name="Azul Bebê" 
                color="#38bdf8" 
                isSelected={tempMode === 'babyBlue'} 
                onPress={() => setTempMode('babyBlue')} 
              />
            </View>

            <Pressable style={styles.modalConfirmBtn} onPress={handleConfirmTheme}>
              <Txt variant="label" color={colors.onPrimary}>Confirmar Escolha</Txt>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Modal Editar Perfil */}
      <Modal
        visible={isEditProfileVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsEditProfileVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalDragHandle} />
            
            <View style={styles.modalHeader}>
              <Txt variant="h2">Editar Perfil</Txt>
              <Pressable style={styles.closeBtn} onPress={() => setIsEditProfileVisible(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </Pressable>
            </View>

            <ScrollView 
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ gap: Spacing.md, paddingBottom: Spacing.xl }}
            >
              <View style={styles.inputContainer}>
                <Txt variant="label" color={colors.textSecondary}>NOME</Txt>
                <TextInput
                  style={[styles.textInput, { color: colors.text, borderColor: colors.border }]}
                  value={editNome}
                  onChangeText={setEditNome}
                  placeholder="Seu nome"
                  placeholderTextColor={colors.textMuted}
                />
              </View>
              <View style={styles.inputContainer}>
                <Txt variant="label" color={colors.textSecondary}>CURSO</Txt>
                <TextInput
                  style={[styles.textInput, { color: colors.text, borderColor: colors.border }]}
                  value={editCurso}
                  onChangeText={setEditCurso}
                  placeholder="Seu curso"
                  placeholderTextColor={colors.textMuted}
                />
              </View>
              <View style={styles.inputContainer}>
                <Txt variant="label" color={colors.textSecondary}>SEMESTRE</Txt>
                <TextInput
                  style={[styles.textInput, { color: colors.text, borderColor: colors.border }]}
                  value={editSemestre}
                  onChangeText={text => setEditSemestre(text.replace(/[^0-9]/g, ''))}
                  placeholder="Ex: 6"
                  keyboardType="numeric"
                  maxLength={2}
                  placeholderTextColor={colors.textMuted}
                />
              </View>
            </ScrollView>

            <Pressable style={styles.modalConfirmBtn} onPress={handleSaveProfile}>
              <Txt variant="label" color={colors.onPrimary}>Salvar Perfil</Txt>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>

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
  editProfileBtn: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    padding: Spacing.sm,
  },
  avatarBorder: {
    padding: 6,
    borderRadius: Radius.pill,
    backgroundColor: colors.primaryLogo,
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
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: colors.surface,
  },
  profileInfo: {
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: Spacing.md,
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
    marginLeft: 68,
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

  // Modal Settings
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: Spacing.xl,
    paddingBottom: 40,
  },
  modalDragHandle: {
    width: 40,
    height: 4,
    backgroundColor: colors.borderStrong,
    borderRadius: Radius.pill,
    alignSelf: 'center',
    marginBottom: Spacing.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    backgroundColor: colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.xxl,
  },
  themeOptionCard: {
    width: '47%',
    backgroundColor: colors.surfaceVariant,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
    aspectRatio: 1,
  },
  themeCircleBorder: {
    width: 56,
    height: 56,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeCircle: {
    width: 48,
    height: 48,
    borderRadius: Radius.pill,
  },
  checkIcon: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    backgroundColor: colors.surface,
    borderRadius: Radius.pill,
  },
  modalConfirmBtn: {
    backgroundColor: colors.primaryDark,
    height: 56,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  inputContainer: {
    gap: Spacing.xs,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    height: 52,
    fontFamily: FontFamily.medium,
    fontSize: 16,
  },
});
