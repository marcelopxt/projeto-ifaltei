import { useState, useCallback, useMemo } from 'react';
import { View, StyleSheet, ScrollView, Pressable, Alert } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';

import { Txt } from '@/components/Txt';
import { FontFamily, Radius, Spacing, ThemeColors } from '@/constants/theme';
import { useTheme, useStyles } from '@/contexts/ThemeContext';
import { useBancoDeDados, Disciplina } from '@/database/useBancoDeDados';

function Header() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  return (
    <View style={styles.header}>
      <Pressable onPress={() => router.back()} hitSlop={12} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
        <Ionicons name="arrow-back" size={20} color={colors.primaryDark} />
        <Txt variant="label" color={colors.primaryDark}>Relatório Analítico</Txt>
      </Pressable>
      <Txt variant="title" color={colors.text}>IFaltei</Txt>
    </View>
  );
}

function ProgressBar({ percent, color, bgColor }: { percent: number; color: string; bgColor: string }) {
  const styles = useStyles(themeStyles);
  return (
    <View style={[styles.track, { backgroundColor: bgColor }]}>
      <View style={[styles.fill, { width: `${Math.min(100, percent)}%`, backgroundColor: color }]} />
    </View>
  );
}

export default function RelatorioScreen() {
  const router = useRouter();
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
          if (isActive) setSubjects(data);
        } catch (error) {
          console.error(error);
          Alert.alert('Erro', 'Não foi possível carregar os dados do relatório.');
        }
      };
      fetchSubjects();
      return () => { isActive = false; };
    }, [])
  );

  const stats = useMemo(() => {
    let totalCarga = 0;
    let totalFaltas = 0;
    let totalLimite = 0;

    let safeCount = 0;
    let warningCount = 0;
    let criticalCount = 0;

    const processed = subjects.map(sub => {
      totalCarga += sub.total_aulas;
      totalFaltas += sub.total_faltas;
      
      const limit = Math.round((sub.total_aulas * sub.limite_faltas_percentual) / 100);
      totalLimite += limit;

      const percent = limit > 0 ? (sub.total_faltas / limit) * 100 : 0;
      let level: 'CRÍTICO' | 'ATENÇÃO' | 'SAUDÁVEL' = 'SAUDÁVEL';
      
      if (percent >= 100) { level = 'CRÍTICO'; criticalCount++; }
      else if (percent >= 75) { level = 'ATENÇÃO'; warningCount++; }
      else { safeCount++; }

      return { ...sub, limit, percent, level };
    });

    const frequency = totalCarga > 0 ? Math.max(0, ((totalCarga - totalFaltas) / totalCarga) * 100) : 100;
    const globalPercent = totalLimite > 0 ? (totalFaltas / totalLimite) * 100 : 0;

    // Top 3 faltadas
    const topAbsences = [...processed].sort((a, b) => b.total_faltas - a.total_faltas).slice(0, 3);

    return { 
      totalCarga, totalFaltas, totalLimite, frequency, globalPercent,
      safeCount, warningCount, criticalCount, totalSubjects: subjects.length,
      topAbsences
    };
  }, [subjects]);

  const handleExport = async () => {
    try {
      const json = await db.exportarDadosParaJSON();
      const jsonStr = JSON.stringify(json, null, 2);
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
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível gerar o arquivo de exportação.");
    }
  };

  const handleClearSemester = () => {
    Alert.alert(
      'Encerrar Semestre',
      'ATENÇÃO: Você está prestes a deletar TODAS as suas disciplinas e faltas registradas. Essa ação é irreversível.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Finalizar', style: 'destructive', onPress: async () => {
          try {
            await db.limparBancoDeDados();
            router.replace('/(tabs)');
          } catch (error) {
            console.error(error);
            Alert.alert('Erro', 'Não foi possível limpar os dados do semestre.');
          }
        }}
      ]
    );
  };

  return (
    <View style={styles.screen}>
      <Header />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Title */}
        <View style={{ gap: Spacing.xs }}>
          <Txt variant="h1" style={{ fontSize: 32, lineHeight: 38 }}>Desempenho{'\n'}do Semestre</Txt>
          <Txt variant="body" color={colors.textSecondary}>
            Analise de forma agregada todas as suas faltas, limites e distribuição de risco.
          </Txt>
        </View>

        {/* Big Numbers */}
        <View style={styles.grid2}>
          <View style={styles.metricCard}>
            <View style={[styles.iconBox, { backgroundColor: colors.primary }]}>
              <Ionicons name="pie-chart" size={20} color={colors.onPrimary} />
            </View>
            <View>
              <Txt style={{ fontFamily: FontFamily.displayExtra, fontSize: 32, lineHeight: 38, color: colors.text }}>
                {stats.frequency.toFixed(1)}%
              </Txt>
              <Txt variant="caption" color={colors.textSecondary}>Frequência Global</Txt>
            </View>
          </View>
          <View style={styles.metricCard}>
            <View style={[styles.iconBox, { backgroundColor: colors.dangerContainer }]}>
              <Ionicons name="warning" size={20} color={colors.danger} />
            </View>
            <View>
              <Txt style={{ fontFamily: FontFamily.displayExtra, fontSize: 32, lineHeight: 38, color: colors.text }}>
                {stats.totalFaltas}
              </Txt>
              <Txt variant="caption" color={colors.textSecondary}>Faltas Consumidas</Txt>
            </View>
          </View>
        </View>

        {/* Global Progress Bar */}
        <View style={styles.card}>
          <Txt variant="title">Consumo de Margem Geral</Txt>
          <Txt variant="body" color={colors.textSecondary} style={{ marginBottom: Spacing.sm }}>
            Das {stats.totalLimite} aulas que você tem direito a faltar juntando todas as matérias, você já utilizou {stats.totalFaltas}.
          </Txt>
          <ProgressBar 
            percent={stats.globalPercent} 
            color={stats.globalPercent >= 75 ? colors.danger : colors.primary} 
            bgColor={colors.surfaceTrack} 
          />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: Spacing.xs }}>
            <Txt variant="caption" color={colors.textMuted}>0</Txt>
            <Txt variant="caption" color={colors.textMuted}>{stats.globalPercent.toFixed(0)}% Utilizado</Txt>
            <Txt variant="caption" color={colors.textMuted}>{stats.totalLimite}</Txt>
          </View>
        </View>

        {/* Risk Distribution */}
        <View style={styles.card}>
          <Txt variant="title">Distribuição de Risco</Txt>
          <View style={styles.distributionRow}>
            
            <View style={styles.distributionItem}>
              <Txt style={{ fontFamily: FontFamily.displayExtra, fontSize: 24, lineHeight: 28, color: colors.success }}>{stats.safeCount}</Txt>
              <Txt variant="caption" color={colors.textSecondary} style={{ textAlign: 'center' }}>Matérias{'\n'}Saudáveis</Txt>
            </View>
            <View style={styles.distributionDivider} />

            <View style={styles.distributionItem}>
              <Txt style={{ fontFamily: FontFamily.displayExtra, fontSize: 24, lineHeight: 28, color: colors.warning }}>{stats.warningCount}</Txt>
              <Txt variant="caption" color={colors.textSecondary} style={{ textAlign: 'center' }}>Sinal de{'\n'}Atenção</Txt>
            </View>
            <View style={styles.distributionDivider} />

            <View style={styles.distributionItem}>
              <Txt style={{ fontFamily: FontFamily.displayExtra, fontSize: 24, lineHeight: 28, color: colors.danger }}>{stats.criticalCount}</Txt>
              <Txt variant="caption" color={colors.textSecondary} style={{ textAlign: 'center' }}>Risco{'\n'}Crítico</Txt>
            </View>

          </View>
        </View>

        {/* Top 3 List */}
        {stats.topAbsences.length > 0 && (
          <View style={{ gap: Spacing.sm }}>
            <Txt variant="h2">Disciplinas mais Faltadas</Txt>
            {stats.topAbsences.map((sub, idx) => (
              <View key={sub.id} style={styles.listItem}>
                <View style={styles.rankBadge}>
                  <Txt variant="caption" color={colors.onPrimary} style={{ fontFamily: FontFamily.bold }}>#{idx + 1}</Txt>
                </View>
                <View style={{ flex: 1 }}>
                  <Txt variant="title">{sub.nome}</Txt>
                  <Txt variant="caption" color={colors.textSecondary}>{sub.total_faltas} faltas registradas</Txt>
                </View>
                <Txt variant="label" color={colors.danger}>{Math.min(100, sub.percent).toFixed(0)}% Uso</Txt>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: Spacing.lg }} />

        {/* Action Buttons */}
        <View style={{ gap: Spacing.sm }}>
          <Pressable style={styles.btnSecondary} onPress={handleExport}>
            <Ionicons name="download-outline" size={20} color={colors.primaryDark} />
            <Txt variant="label" color={colors.primaryDark}>Exportar Dados Brutos (JSON)</Txt>
          </Pressable>

          <Pressable style={[styles.btnSecondary, { backgroundColor: colors.dangerContainer, borderColor: colors.dangerContainer }]} onPress={handleClearSemester}>
            <Ionicons name="trash-outline" size={20} color={colors.danger} />
            <Txt variant="label" color={colors.danger}>Finalizar e Limpar Semestre</Txt>
          </Pressable>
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
  content: {
    padding: Spacing.xl,
    gap: Spacing.xl,
    paddingBottom: 60,
  },
  grid2: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  metricCard: {
    flex: 1,
    backgroundColor: colors.surfaceVariant,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    gap: Spacing.md,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: colors.surfaceVariant,
    padding: Spacing.xl,
    borderRadius: Radius.xl,
    gap: Spacing.sm,
  },
  track: {
    height: 12,
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: 12,
    borderRadius: Radius.pill,
  },
  distributionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
  },
  distributionItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  distributionDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: colors.surfaceVariant,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  rankBadge: {
    width: 28,
    height: 28,
    borderRadius: Radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: Radius.pill,
    backgroundColor: colors.surfaceVariant,
  },
});
