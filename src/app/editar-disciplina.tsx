import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, TextInput, View, KeyboardTypeOptions, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import Slider from '@react-native-community/slider';

import { Txt } from '@/components/Txt';
import { FontFamily, Radius, Spacing, ThemeColors } from '@/constants/theme';
import { useTheme, useStyles } from '@/contexts/ThemeContext';
import { useBancoDeDados } from '@/database/useBancoDeDados';

function Header() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  return (
    <View style={styles.header}>
      <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
        <Ionicons name="arrow-back" size={24} color={colors.primaryLogo} />
        <Txt variant="title" color={colors.primaryLogo}>
          Editar Disciplina
        </Txt>
      </Pressable>
    </View>
  );
}

function InputField({ 
  label, 
  placeholder, 
  flex, 
  value, 
  onChangeText, 
  keyboardType 
}: { 
  label: string; 
  placeholder: string; 
  flex?: number; 
  value?: string; 
  onChangeText?: (text: string) => void; 
  keyboardType?: KeyboardTypeOptions 
}) {
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  return (
    <View style={flex ? { flex } : undefined}>
      <Txt variant="label" color={colors.textSecondary} style={{ marginBottom: Spacing.xs }}>
        {label}
      </Txt>
      <View style={styles.inputWrap}>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
        />
      </View>
    </View>
  );
}

export default function EditarDisciplinaScreen() {
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useBancoDeDados();

  const [nome, setNome] = useState('');
  const [totalAulas, setTotalAulas] = useState('40');
  const [limit, setLimit] = useState(25);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isActive = true;
    const loadDiscipline = async () => {
      if (!id) return;
      try {
        const subjects = await db.listarDisciplinasComFaltas();
        const target = subjects.find(s => s.id === Number(id));
        if (target && isActive) {
          setNome(target.nome);
          setTotalAulas(String(target.total_aulas));
          setLimit(target.limite_faltas_percentual);
        }
      } catch (error) {
        console.error(error);
        Alert.alert("Erro", "Não foi possível carregar os dados da disciplina.");
      } finally {
        if (isActive) setLoading(false);
      }
    };
    loadDiscipline();
    return () => {
      isActive = false;
    };
  }, [id]);

  const maxAbsences = Math.round((Number(totalAulas) || 0) * (limit / 100));

  const handleSave = async () => {
    if (!nome.trim() || !totalAulas) return;
    try {
      await db.editarDisciplina(Number(id), nome.trim(), Number(totalAulas) || 0, limit);
      router.back();
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível salvar as alterações da disciplina. Tente novamente.");
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Excluir Disciplina",
      `Tem certeza de que deseja excluir a disciplina "${nome}"? Todos os seus registros de falta serão perdidos definitivamente.`,
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Excluir", 
          style: "destructive", 
          onPress: async () => {
            try {
              await db.excluirDisciplina(Number(id));
              // Redireciona para o painel inicial/lista
              router.replace('/(tabs)/disciplinas');
            } catch (error) {
              console.error(error);
              Alert.alert("Erro", "Não foi possível excluir a disciplina.");
            }
          } 
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={[styles.screen, { justifyContent: 'center', alignItems: 'center' }]}>
        <Txt color={colors.textSecondary}>Carregando dados...</Txt>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Header />
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.titleSection}>
            <Txt variant="eyebrow" color={colors.warningText}>
              GERENCIAR
            </Txt>
            <Txt variant="h1" style={{ fontSize: 36, lineHeight: 40 }}>Editar Disciplina</Txt>
          </View>

          <View style={styles.summaryBanner}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
              <View style={styles.iconCircle}>
                <Ionicons name="information" size={20} color={colors.primaryLogo} />
              </View>
              <Txt variant="title" color={colors.onPrimary}>
                Resumo Acadêmico
              </Txt>
            </View>
            <Txt variant="body" color={colors.onPrimary}>
              Com {totalAulas || 0} aulas no semestre e {limit}% de limite, você poderá faltar até
            </Txt>
            <Txt variant="h2" color={colors.onPrimary} style={{ marginVertical: Spacing.xs }}>
              {maxAbsences} aulas
            </Txt>
            <Txt variant="caption" color={colors.onPrimary}>
              sem comprometer sua aprovação.
            </Txt>
            <View style={styles.miniTrack}>
              <View style={[styles.miniFill, { width: `${limit}%` }]} />
            </View>
          </View>

          <View style={styles.form}>
            <InputField 
              label="Nome da Disciplina" 
              placeholder="Ex: Programação I" 
              value={nome}
              onChangeText={setNome}
            />
            <InputField 
              label="Total de Aulas" 
              placeholder="40" 
              value={totalAulas}
              onChangeText={setTotalAulas}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.sliderCard}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md }}>
              <Txt variant="label" color={colors.textSecondary}>Limite de Faltas (%)</Txt>
              <Txt variant="h2" color={colors.primaryLogo}>{limit}%</Txt>
            </View>
            
            <Slider
              style={{ width: '100%', height: 40 }}
              minimumValue={0}
              maximumValue={100}
              step={5}
              value={limit}
              onValueChange={setLimit}
              minimumTrackTintColor={colors.primaryLogo}
              maximumTrackTintColor={colors.surfaceTrack}
              thumbTintColor={colors.primaryLogo}
            />

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.sm }}>
              <Txt variant="caption" color={colors.textMuted} style={{ fontSize: 9 }}>MÍNIMO</Txt>
              <Pressable 
                style={({ pressed }) => [styles.institutionalBadge, pressed && { opacity: 0.7 }]}
                onPress={() => setLimit(25)}
                hitSlop={12}
              >
                <Txt variant="caption" color={colors.primaryLogo} style={{ fontSize: 9, fontFamily: FontFamily.bold }}>
                  PADRÃO INSTITUCIONAL
                </Txt>
              </Pressable>
              <Txt variant="caption" color={colors.textMuted} style={{ fontSize: 9 }}>MÁXIMO</Txt>
            </View>
          </View>

          <View style={styles.actions}>
            <Pressable style={styles.btnPrimary} onPress={handleSave}>
              <Txt variant="label" color={colors.onPrimary}>Salvar Alterações</Txt>
            </Pressable>
            <Pressable style={styles.btnSecondary} onPress={() => router.back()}>
              <Txt variant="label" color={colors.textSecondary}>Cancelar</Txt>
            </Pressable>
          </View>

          {/* Danger Zone */}
          <View style={styles.dangerZone}>
            <Txt variant="eyebrow" color={colors.danger}>ZONA DE PERIGO</Txt>
            <View style={styles.dangerCard}>
              <Txt variant="title">Excluir Disciplina</Txt>
              <Txt variant="caption" color={colors.danger} style={{ marginTop: 2, marginBottom: Spacing.md }}>
                Esta ação é permanente. Ao excluir a disciplina, todos os registros de faltas associados serão excluídos definitivamente do banco de dados.
              </Txt>
              <Pressable style={styles.btnDanger} onPress={handleDelete}>
                <Txt variant="label" color={colors.onPrimary}>Excluir Disciplina</Txt>
              </Pressable>
            </View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    height: 64,
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  content: {
    padding: Spacing.xl,
    gap: Spacing.xl,
    paddingBottom: 60,
  },
  titleSection: {
    gap: 4,
  },
  summaryBanner: {
    backgroundColor: colors.primaryLogo,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
  },
  iconCircle: {
    width: 24,
    height: 24,
    borderRadius: Radius.pill,
    backgroundColor: colors.onPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniTrack: {
    height: 6,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginTop: Spacing.md,
  },
  miniFill: {
    width: '25%',
    height: 6,
    borderRadius: Radius.pill,
    backgroundColor: colors.onPrimary,
  },
  form: {
    gap: Spacing.lg,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 48,
  },
  input: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: 16,
    color: colors.text,
  },
  sliderCard: {
    backgroundColor: colors.surfaceVariant,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
  },
  institutionalBadge: {
    borderWidth: 1,
    borderColor: colors.primaryLogo,
    borderRadius: Radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  actions: {
    gap: Spacing.md,
  },
  btnPrimary: {
    backgroundColor: colors.primaryDark,
    height: 56,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSecondary: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  // Danger Zone
  dangerZone: {
    gap: Spacing.sm,
    marginTop: Spacing.xl,
  },
  dangerCard: {
    backgroundColor: colors.dangerContainer,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
  },
  btnDanger: {
    backgroundColor: colors.danger,
    height: 52,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
