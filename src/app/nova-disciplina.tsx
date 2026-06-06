import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, TextInput, View, GestureResponderEvent, KeyboardTypeOptions } from 'react-native';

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
          Nova Disciplina
        </Txt>
      </Pressable>
    </View>
  );
}

function InputField({ label, placeholder, flex, value, onChangeText, keyboardType }: { label: string; placeholder: string; flex?: number; value?: string; onChangeText?: (text: string) => void; keyboardType?: KeyboardTypeOptions }) {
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

export default function NovaDisciplinaScreen() {
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  const router = useRouter();
  const db = useBancoDeDados();

  const [nome, setNome] = useState('');
  const [area, setArea] = useState('');
  const [semestre, setSemestre] = useState('');
  const [totalAulas, setTotalAulas] = useState('40');
  const [limit, setLimit] = useState(25);
  const [trackWidth, setTrackWidth] = useState(1);

  const maxAbsences = Math.round((Number(totalAulas) || 0) * (limit / 100));

  const handleTouch = (evt: GestureResponderEvent) => {
    const x = evt.nativeEvent.locationX;
    let newLimit = Math.round((x / trackWidth) * 100);
    newLimit = Math.max(0, Math.min(100, newLimit));
    newLimit = Math.round(newLimit / 5) * 5;
    setLimit(newLimit);
  };

  const handleSave = async () => {
    if (!nome.trim() || !totalAulas) return;
    try {
      await db.adicionarDisciplina(nome, area, Number(totalAulas) || 0, limit, semestre);
      router.back();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <View style={styles.screen}>
      <Header />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.titleSection}>
          <Txt variant="eyebrow" color={colors.warningText}>
            CADASTRAR
          </Txt>
          <Txt variant="h1" style={{ fontSize: 36, lineHeight: 40 }}>Nova Disciplina</Txt>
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
            label="Área de Estudo" 
            placeholder="Ex: Tecnologia, Humanas, Saúde" 
            value={area}
            onChangeText={setArea}
          />
          
          <View style={{ flexDirection: 'row', gap: Spacing.md }}>
            <InputField 
              label="Total de Aulas" 
              placeholder="40" 
              flex={1} 
              value={totalAulas}
              onChangeText={setTotalAulas}
              keyboardType="numeric"
            />
            <View style={{ flex: 1 }}>
              <Txt variant="label" color={colors.textSecondary} style={{ marginBottom: Spacing.xs }}>
                Semestre
              </Txt>
              <View style={styles.inputWrap}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="2024.1"
                  placeholderTextColor={colors.textMuted}
                  value={semestre}
                  onChangeText={setSemestre}
                />
              </View>
            </View>
          </View>
        </View>

        <View style={styles.sliderCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md }}>
            <Txt variant="label" color={colors.textSecondary}>Limite de Faltas (%)</Txt>
            <Txt variant="h2" color={colors.primaryLogo}>{limit}%</Txt>
          </View>
          
          <View 
            style={styles.sliderTrack}
            onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
            onStartShouldSetResponder={() => true}
            onResponderMove={handleTouch}
            onResponderGrant={handleTouch}
          >
            <View style={[styles.sliderThumb, { left: `${limit}%` }]} pointerEvents="none" />
          </View>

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
            <Txt variant="label" color={colors.onPrimary}>Salvar Disciplina</Txt>
          </Pressable>
          <Pressable style={styles.btnSecondary} onPress={() => router.back()}>
            <Txt variant="label" color={colors.textSecondary}>Cancelar</Txt>
          </Pressable>
        </View>

        <View style={styles.infoBox}>
          <View style={styles.infoIconWrap}>
            <Ionicons name="sparkles" size={24} color={colors.warningText} />
          </View>
          <View style={{ flex: 1 }}>
            <Txt variant="label">Organização Automática</Txt>
            <Txt variant="caption" color={colors.textSecondary}>
              Nós calculamos seu calendário acadêmico baseado na carga horária.
            </Txt>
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
  
  // Banner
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

  // Form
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

  // Slider
  sliderCard: {
    backgroundColor: colors.surfaceVariant,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
  },
  sliderTrack: {
    height: 8,
    borderRadius: Radius.pill,
    backgroundColor: colors.surfaceTrack,
    justifyContent: 'center',
  },
  sliderThumb: {
    width: 24,
    height: 24,
    borderRadius: Radius.pill,
    backgroundColor: colors.primaryLogo,
    position: 'absolute',
    left: '25%', // Visual indicator
    marginLeft: -12,
  },
  institutionalBadge: {
    borderWidth: 1,
    borderColor: colors.primaryLogo,
    borderRadius: Radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },

  // Actions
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

  // Info Box
  infoBox: {
    backgroundColor: colors.surfaceVariant,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  infoIconWrap: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: colors.warningContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
