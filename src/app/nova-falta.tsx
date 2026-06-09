import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View, Modal, TouchableOpacity, Platform, Alert } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

import { Txt } from '@/components/Txt';
import { FontFamily, Radius, Spacing, ThemeColors } from '@/constants/theme';
import { useTheme, useStyles } from '@/contexts/ThemeContext';
import { useState, useCallback, useMemo } from 'react';
import { useFocusEffect } from 'expo-router';
import { useBancoDeDados, Disciplina } from '@/database/useBancoDeDados';

type SubjectWithFaltas = Disciplina & { total_faltas: number };

export default function NovaFaltaScreen() {
  const router = useRouter();
  const { subjectId } = useLocalSearchParams<{ subjectId?: string }>();
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  const db = useBancoDeDados();

  const [aulasPerdidas, setAulasPerdidas] = useState(2);
  const [subjects, setSubjects] = useState<SubjectWithFaltas[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      const fetchSubjects = async () => {
        try {
          const data = await db.listarDisciplinasComFaltas();
          if (isActive) {
            setSubjects(data);
            if (subjectId && data.some(s => s.id === Number(subjectId))) {
              setSelectedId(Number(subjectId));
            } else if (data.length > 0 && !selectedId) {
              setSelectedId(data[0].id);
            }
          }
        } catch (error) {
          console.error(error);
          Alert.alert("Erro", "Não foi possível carregar as disciplinas.");
        }
      };
      fetchSubjects();
      return () => {
        isActive = false;
      };
    }, [subjectId])
  );

  const selectedSubject = useMemo(() => {
    return subjects.find(s => s.id === selectedId) || null;
  }, [subjects, selectedId]);

  const handleSave = async () => {
    if (!selectedId) return;
    
    // Adjust for timezone offset to prevent date shifting
    const offset = date.getTimezoneOffset() * 60000;
    const localDate = new Date(date.getTime() - offset);
    const dateStr = localDate.toISOString().split('T')[0]; // YYYY-MM-DD
    
    try {
      await db.registrarFalta(selectedId, dateStr, aulasPerdidas);
      router.back();
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível registrar a falta. Tente novamente.");
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  // Calculations
  const limitPercent = selectedSubject?.limite_faltas_percentual || 25;
  const totalAulas = selectedSubject?.total_aulas || 40;
  const currentAbsences = selectedSubject?.total_faltas || 0;
  
  const safeLimitAulas = (totalAulas * limitPercent) / 100;
  
  const currentPresence = Math.max(0, ((totalAulas - currentAbsences) / totalAulas) * 100);
  const newPresence = Math.max(0, ((totalAulas - (currentAbsences + aulasPerdidas)) / totalAulas) * 100);
  
  const presenceLimit = 100 - limitPercent;

  const isAlert = newPresence <= presenceLimit + 10; // Within 10% of failing
  const isDanger = newPresence < presenceLimit; // Failed

  const statusColor = isDanger ? colors.dangerStrong : isAlert ? colors.warningText : colors.success;
  const statusBadgeBg = isDanger ? colors.dangerContainer : isAlert ? colors.warningContainer : colors.successContainer;
  const statusLabel = isDanger ? 'REPROVADO' : isAlert ? 'ZONA DE ALERTA' : 'SEGURO';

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
            <Pressable style={styles.inputBox} onPress={() => setIsModalOpen(true)}>
              <Txt variant="body" color={colors.text} style={{ fontFamily: FontFamily.medium }}>
                {selectedSubject?.nome || 'Selecione uma disciplina'}
              </Txt>
              <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
            </Pressable>
          </View>

          {/* Data da Aula */}
          <View style={styles.field}>
            <Txt variant="label" color={colors.textSecondary}>DATA DA AULA</Txt>
            <Pressable style={styles.inputBox} onPress={() => setShowDatePicker(true)}>
              <Txt variant="body" color={colors.text} style={{ fontFamily: FontFamily.medium }}>
                {date.toLocaleDateString('pt-BR')} {date.toDateString() === new Date().toDateString() && '(Hoje)'}
              </Txt>
              <Ionicons name="calendar-outline" size={20} color={colors.textMuted} />
            </Pressable>
            {showDatePicker && (
              <DateTimePicker
                value={date}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onDateChange}
                maximumDate={new Date()}
              />
            )}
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
          {selectedSubject && (
            <View style={styles.impactCard}>
              <View style={styles.impactHeader}>
                <View style={{ flex: 1 }}>
                  <Txt variant="label" color={colors.text}>Impacto na Projeção</Txt>
                  <Txt variant="caption" color={colors.textSecondary} style={{ marginTop: 2 }}>
                    Taxa de Presença em {selectedSubject.nome}
                  </Txt>
                </View>
                <View style={[styles.alertBadge, { backgroundColor: statusBadgeBg }]}>
                  <Txt variant="caption" color={statusColor} style={{ fontSize: 9, fontFamily: FontFamily.bold }}>
                    {statusLabel}
                  </Txt>
                </View>
              </View>

              <View style={styles.progressSection}>
                <View style={styles.progressLabels}>
                  <Txt variant="caption" color={colors.textSecondary}>Atual: {currentPresence.toFixed(1)}%</Txt>
                  <Txt variant="label" color={statusColor} style={{ fontSize: 16 }}>Após: {newPresence.toFixed(1)}%</Txt>
                </View>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${currentPresence}%`, backgroundColor: colors.primaryLogo }]}>
                    <View style={{ position: 'absolute', right: 0, width: `${((currentPresence - newPresence) / currentPresence) * 100}%`, height: '100%', backgroundColor: colors.danger, borderTopRightRadius: Radius.pill, borderBottomRightRadius: Radius.pill }} />
                  </View>
                </View>
              </View>

              <View style={styles.warningRow}>
                <Ionicons name="information-circle-outline" size={16} color={statusColor} />
                <Txt variant="caption" color={colors.textSecondary} style={{ flex: 1 }}>
                  {isDanger 
                    ? `Essa falta ultrapassa o limite permitido. Você excederá as ${safeLimitAulas} aulas.` 
                    : `Com ${newPresence.toFixed(1)}%, você estará a ${Math.floor(safeLimitAulas - (currentAbsences + aulasPerdidas))} aulas do limite de reprovação (${presenceLimit}%).`}
                </Txt>
              </View>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actions}>
            <Pressable style={[styles.btnPrimary, !selectedSubject && { opacity: 0.5 }]} onPress={handleSave} disabled={!selectedSubject}>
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

      {/* Modal de Seleção de Disciplina */}
      <Modal visible={isModalOpen} animationType="slide" transparent>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: colors.surface, padding: Spacing.xl, borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl, maxHeight: '80%' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg }}>
              <Txt variant="h3">Selecione a Disciplina</Txt>
              <TouchableOpacity onPress={() => setIsModalOpen(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {subjects.length === 0 ? (
                <Txt variant="body" color={colors.textMuted} style={{ textAlign: 'center', padding: Spacing.xl }}>Nenhuma disciplina cadastrada.</Txt>
              ) : (
                subjects.map(sub => (
                  <TouchableOpacity 
                    key={sub.id} 
                    style={{ paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border }}
                    onPress={() => {
                      setSelectedId(sub.id);
                      setIsModalOpen(false);
                    }}
                  >
                    <Txt variant="label" color={selectedId === sub.id ? colors.primaryLogo : colors.text}>{sub.nome}</Txt>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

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
