import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Txt } from '@/components/Txt';
import { Colors, FontFamily, Radius, Spacing } from '@/constants/theme';

function Header() {
  const router = useRouter();
  return (
    <View style={styles.header}>
      <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
        <Ionicons name="arrow-back" size={24} color={Colors.primaryLogo} />
        <Txt variant="title" color={Colors.primaryLogo}>
          Nova Disciplina
        </Txt>
      </Pressable>
    </View>
  );
}

function InputField({ label, placeholder, flex }: { label: string; placeholder: string; flex?: number }) {
  return (
    <View style={flex ? { flex } : undefined}>
      <Txt variant="label" color={Colors.textSecondary} style={{ marginBottom: Spacing.xs }}>
        {label}
      </Txt>
      <View style={styles.inputWrap}>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={Colors.textMuted}
        />
      </View>
    </View>
  );
}

export default function NovaDisciplinaScreen() {
  return (
    <View style={styles.screen}>
      <Header />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.titleSection}>
          <Txt variant="eyebrow" color={Colors.warningText}>
            CADASTRAR
          </Txt>
          <Txt variant="h1" style={{ fontSize: 36, lineHeight: 40 }}>Nova Disciplina</Txt>
        </View>

        <View style={styles.summaryBanner}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
            <View style={styles.iconCircle}>
              <Ionicons name="information" size={20} color={Colors.primaryLogo} />
            </View>
            <Txt variant="title" color={Colors.onPrimary}>
              Resumo Acadêmico
            </Txt>
          </View>
          <Txt variant="body" color={Colors.onPrimary}>
            Com 80h de carga horária e 25% de limite de faltas, você poderá faltar até
          </Txt>
          <Txt variant="h2" color={Colors.onPrimary} style={{ marginVertical: Spacing.xs }}>
            20 horas
          </Txt>
          <Txt variant="caption" color={Colors.onPrimary}>
            sem comprometer sua aprovação.
          </Txt>
          <View style={styles.miniTrack}>
            <View style={styles.miniFill} />
          </View>
        </View>

        <View style={styles.form}>
          <InputField label="Nome da Disciplina" placeholder="Ex: Programação I" />
          <InputField label="Área de Estudo" placeholder="Ex: Tecnologia, Humanas, Saúde" />
          
          <View style={{ flexDirection: 'row', gap: Spacing.md }}>
            <InputField label="Carga Horária (h)" placeholder="80" flex={1} />
            <View style={{ flex: 1 }}>
              <Txt variant="label" color={Colors.textSecondary} style={{ marginBottom: Spacing.xs }}>
                Semestre
              </Txt>
              <View style={styles.inputWrap}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="2024.1"
                  placeholderTextColor={Colors.textMuted}
                />
                <Ionicons name="chevron-down" size={20} color={Colors.textMuted} />
              </View>
            </View>
          </View>
        </View>

        <View style={styles.sliderCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md }}>
            <Txt variant="label" color={Colors.textSecondary}>Limite de Faltas (%)</Txt>
            <Txt variant="h2" color={Colors.primaryLogo}>25%</Txt>
          </View>
          
          <View style={styles.sliderTrack}>
            <View style={styles.sliderThumb} />
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.sm }}>
            <Txt variant="caption" color={Colors.textMuted} style={{ fontSize: 9 }}>MÍNIMO</Txt>
            <View style={styles.institutionalBadge}>
              <Txt variant="caption" color={Colors.primaryLogo} style={{ fontSize: 9, fontFamily: FontFamily.bold }}>
                PADRÃO INSTITUCIONAL
              </Txt>
            </View>
            <Txt variant="caption" color={Colors.textMuted} style={{ fontSize: 9 }}>MÁXIMO</Txt>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable style={styles.btnPrimary}>
            <Txt variant="label" color={Colors.onPrimary}>Salvar Disciplina</Txt>
          </Pressable>
          <Pressable style={styles.btnSecondary}>
            <Txt variant="label" color={Colors.textSecondary}>Cancelar</Txt>
          </Pressable>
        </View>

        <View style={styles.infoBox}>
          <View style={styles.infoIconWrap}>
            <Ionicons name="sparkles" size={24} color={Colors.warningText} />
          </View>
          <View style={{ flex: 1 }}>
            <Txt variant="label">Organização Automática</Txt>
            <Txt variant="caption" color={Colors.textSecondary}>
              Nós calculamos seu calendário acadêmico baseado na carga horária.
            </Txt>
          </View>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  header: {
    height: 64,
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.surface,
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
    backgroundColor: Colors.primaryLogo,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
  },
  iconCircle: {
    width: 24,
    height: 24,
    borderRadius: Radius.pill,
    backgroundColor: Colors.onPrimary,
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
    backgroundColor: Colors.onPrimary,
  },

  // Form
  form: {
    gap: Spacing.lg,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 48,
  },
  input: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: 16,
    color: Colors.text,
  },

  // Slider
  sliderCard: {
    backgroundColor: Colors.surfaceVariant,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
  },
  sliderTrack: {
    height: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceTrack,
    justifyContent: 'center',
  },
  sliderThumb: {
    width: 24,
    height: 24,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primaryLogo,
    position: 'absolute',
    left: '25%', // Visual indicator
    marginLeft: -12,
  },
  institutionalBadge: {
    borderWidth: 1,
    borderColor: Colors.primaryLogo,
    borderRadius: Radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },

  // Actions
  actions: {
    gap: Spacing.md,
  },
  btnPrimary: {
    backgroundColor: Colors.primaryDark,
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
    backgroundColor: Colors.surfaceVariant,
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
    backgroundColor: Colors.warning,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
