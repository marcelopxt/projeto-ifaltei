import React, { useState, useCallback } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Link, useFocusEffect } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Txt } from '@/components/Txt';
import { TopAppBar } from '@/components/TopAppBar';
import { FontFamily, Radius, Spacing, ThemeColors } from '@/constants/theme';
import { useTheme, useStyles } from '@/contexts/ThemeContext';
import { useBancoDeDados, Disciplina } from '@/database/useBancoDeDados';

function getSubjectStatus(absences: number, limit: number, colors: ThemeColors) {
  const percent = limit > 0 ? absences / limit : 0;
  if (percent >= 0.75) {
    return { level: 'CRÍTICO', color: colors.danger, bg: colors.dangerContainer, text: colors.onPrimary };
  }
  if (percent >= 0.5) {
    return { level: 'ATENÇÃO', color: colors.warning, bg: colors.warningContainer, text: colors.warningText };
  }
  return { level: 'SAUDÁVEL', color: colors.success, bg: colors.successContainer, text: colors.onSuccessContainer };
}

function SubjectCard({ subject }: { subject: Disciplina & { total_faltas: number } }) {
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  
  const limit = Math.round((subject.total_aulas || 0) * ((subject.limite_faltas_percentual || 0) / 100));
  const absences = subject.total_faltas || 0;
  const percent = limit > 0 ? Math.round((absences / limit) * 100) : 0;
  const status = getSubjectStatus(absences, limit, colors);

  return (
    <Link href={`/disciplina/${subject.id}` as any} asChild>
      <Pressable style={styles.subjectCard}>
        <View style={styles.cardHeader}>
          <View style={[styles.iconBox, { backgroundColor: status.bg }]}>
            <Ionicons name="library-outline" size={20} color={status.color} />
          </View>
          <View style={[styles.badge, { backgroundColor: status.level === 'CRÍTICO' ? colors.danger : status.bg }]}>
            <Txt variant="caption" color={status.level === 'CRÍTICO' ? colors.onPrimary : status.text} style={{ fontSize: 9, fontFamily: FontFamily.bold }}>
              {status.level}
            </Txt>
          </View>
        </View>

        <View style={{ gap: 2 }}>
          <Txt variant="title">{subject.nome}</Txt>
          <Txt variant="caption" color={colors.textSecondary}>
            {subject.area_estudo || 'Geral'}
          </Txt>
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressLabels}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
              <Txt style={{ fontFamily: FontFamily.displayExtra, fontSize: 32, lineHeight: 36, color: status.color }}>
                {absences}
              </Txt>
              <Txt variant="body" color={colors.textMuted}>/ {limit}</Txt>
            </View>
            <Txt variant="eyebrow" color={colors.textMuted} style={{ fontSize: 10 }}>
              LIMITE {percent}%
            </Txt>
          </View>

          <View style={styles.track}>
            <View style={[styles.fill, { width: `${percent}%`, backgroundColor: status.color }]} />
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

export default function DisciplinasScreen() {
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  const db = useBancoDeDados();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [subjects, setSubjects] = useState<(Disciplina & { total_faltas: number })[]>([]);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      const fetchSubjects = async () => {
        try {
          const data = await db.listarDisciplinasComFaltas();
          if (isActive) {
            setSubjects(data);
          }
        } catch (error) {
          console.error(error);
        }
      };
      fetchSubjects();
      return () => {
        isActive = false;
      };
    }, [])
  );

  const filteredSubjects = React.useMemo(() => {
    if (!searchQuery.trim()) return subjects;
    
    const removeAccents = (str: string) => str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const lowerQuery = removeAccents(searchQuery.toLowerCase());
    
    return subjects.filter((sub) => {
      const lowerName = removeAccents(sub.nome.toLowerCase());
      const lowerSubtitle = sub.area_estudo ? removeAccents(sub.area_estudo.toLowerCase()) : '';
      return lowerName.includes(lowerQuery) || lowerSubtitle.includes(lowerQuery);
    });
  }, [searchQuery, subjects]);

  return (
    <View style={styles.screen}>
      <TopAppBar />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        <View style={styles.hero}>
          <Txt variant="eyebrow" color={colors.primaryLogo}>
            SEMESTRE ATUAL
          </Txt>
          <Txt variant="h1" style={{ fontSize: 36, lineHeight: 40 }}>Portfólio{'\n'}Acadêmico</Txt>
          <Txt variant="body" color={colors.textSecondary}>
            Gerencie seu limite de faltas com precisão. Mantenha sua contagem de ausências dentro dos limites estabelecidos para garantir o sucesso acadêmico.
          </Txt>
        </View>

        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Filtrar disciplinas..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={styles.list}>
          {filteredSubjects.length > 0 ? (
            filteredSubjects.map(sub => (
              <SubjectCard key={sub.id} subject={sub} />
            ))
          ) : (
            <View style={{ alignItems: 'center', padding: Spacing.xl, gap: Spacing.sm }}>
              <Ionicons name="search-outline" size={48} color={colors.borderStrong} />
              <Txt variant="label" color={colors.textSecondary}>Nenhuma disciplina encontrada</Txt>
            </View>
          )}

          <Link href="/nova-disciplina" asChild>
            <Pressable style={styles.newSubjectCard}>
              <View style={styles.newSubjectIcon}>
                <Ionicons name="add" size={24} color={colors.primaryLogo} />
              </View>
              <View style={{ alignItems: 'center', gap: 2 }}>
                <Txt variant="label">Nova Disciplina</Txt>
                <Txt variant="caption" color={colors.textMuted}>
                  Adicione um novo desafio acadêmico
                </Txt>
              </View>
            </Pressable>
          </Link>
        </View>

        <Link href="/relatorio" asChild>
          <Pressable style={styles.banner}>
            <Txt variant="h2" color={colors.onPrimary}>
              Organize seu{'\n'}semestre com{'\n'}precisão.
            </Txt>
            <View style={styles.bannerBtn}>
              <Txt variant="label" color={colors.primaryDark}>Ver Relatório do Semestre</Txt>
              <Ionicons name="arrow-forward" size={16} color={colors.primaryDark} />
            </View>
          </Pressable>
        </Link>

      </ScrollView>

      <Link href="/nova-disciplina" asChild>
        <Pressable style={styles.fab}>
          <Ionicons name="add" size={32} color={colors.onPrimary} />
        </Pressable>
      </Link>
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: Spacing.xl, gap: Spacing.xl, paddingBottom: 120 },
  hero: { gap: Spacing.xs },
  
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    height: 48,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: 16,
    color: colors.text,
  },

  list: { gap: Spacing.lg },

  subjectCard: {
    backgroundColor: colors.surfaceVariant,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  progressSection: {
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  track: {
    height: 6,
    borderRadius: Radius.pill,
    backgroundColor: colors.surfaceTrack,
    overflow: 'hidden',
  },
  fill: {
    height: 6,
    borderRadius: Radius.pill,
  },

  newSubjectCard: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  newSubjectIcon: {
    width: 48,
    height: 48,
    borderRadius: Radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  banner: {
    backgroundColor: colors.primaryLogo,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.xl,
  },
  bannerBtn: {
    backgroundColor: '#86efac', // Light green
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radius.pill,
    gap: Spacing.sm,
  },

  fab: {
    position: 'absolute',
    right: Spacing.xl,
    bottom: Spacing.xl,
    width: 64,
    height: 64,
    borderRadius: Radius.pill,
    backgroundColor: colors.primaryLogo,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});
