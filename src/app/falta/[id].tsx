import { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Pressable, Alert, Modal, Image } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import * as Sharing from 'expo-sharing';

import { Txt } from '@/components/Txt';
import { FontFamily, Radius, Spacing, ThemeColors } from '@/constants/theme';
import { useTheme, useStyles } from '@/contexts/ThemeContext';
import { useBancoDeDados, Falta } from '@/database/useBancoDeDados';

function Header() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  return (
    <View style={styles.header}>
      <Pressable onPress={() => router.back()} hitSlop={12} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
        <Ionicons name="arrow-back" size={20} color={colors.primaryDark} />
        <Txt variant="label" color={colors.primaryDark}>Detalhes da Falta</Txt>
      </Pressable>
      <Txt variant="title" color={colors.text}>IFaltei</Txt>
    </View>
  );
}

function formatDateFull(dateStr: string) {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return { month: '???', day: '??', year: '????' };
  const [yyyy, mm, dd] = parts;
  const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  return { month: months[parseInt(mm, 10) - 1], day: dd, year: yyyy };
}

export default function FaltaDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useStyles(themeStyles);
  const db = useBancoDeDados();

  const [falta, setFalta] = useState<(Falta & { disciplina_nome: string }) | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const fetchFalta = async () => {
    if (!id) return;
    try {
      const data = await db.obterFaltaPorId(Number(id));
      setFalta(data);
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível carregar os detalhes da falta.');
      router.back();
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchFalta();
    }, [id])
  );

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        await db.anexarDocumentoFalta(Number(id), file.uri, file.name || 'documento.pdf');
        fetchFalta();
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Falha ao selecionar documento.');
    }
  };

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        const filename = file.uri.split('/').pop() || 'imagem.jpg';
        await db.anexarDocumentoFalta(Number(id), file.uri, filename);
        fetchFalta();
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Falha ao selecionar imagem.');
    }
  };

  const handleViewDocument = async () => {
    if (!falta?.documento_uri) return;
    const uri = falta.documento_uri.toLowerCase();
    if (uri.endsWith('.jpg') || uri.endsWith('.jpeg') || uri.endsWith('.png')) {
      setPreviewImage(falta.documento_uri);
    } else {
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(falta.documento_uri);
      } else {
        Alert.alert('Erro', 'Não é possível abrir este arquivo neste dispositivo.');
      }
    }
  };

  const handleRemoveDocument = () => {
    Alert.alert('Remover Documento', 'Tem certeza que deseja remover o comprovante anexado?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Remover', style: 'destructive', onPress: async () => {
        try {
          await db.removerDocumentoFalta(Number(id));
          fetchFalta();
        } catch (error) {
          console.error(error);
        }
      }}
    ]);
  };

  const handleDeleteFalta = () => {
    Alert.alert('Excluir Falta', 'Esta ação é permanente e resetará sua contagem para este dia.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: async () => {
        try {
          await db.removerFalta(Number(id));
          router.back();
        } catch (error) {
          console.error(error);
        }
      }}
    ]);
  };

  if (!falta) {
    return (
      <View style={[styles.screen, { justifyContent: 'center', alignItems: 'center' }]}>
        <Txt color={colors.textSecondary}>Carregando...</Txt>
      </View>
    );
  }

  const { day, month, year } = formatDateFull(falta.data_falta);
  const isJustified = falta.status === 'Justificada';

  return (
    <View style={styles.screen}>
      <Header />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Title Section */}
        <View style={styles.titleSection}>
          <Txt variant="eyebrow" color={colors.warningText}>HISTÓRICO DO CURSO</Txt>
          <Txt variant="h1" style={{ fontSize: 36, lineHeight: 40 }}>{falta.disciplina_nome}</Txt>
        </View>

        {/* Info Cards */}
        <View style={styles.infoCardsRow}>
          <View style={styles.infoCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.xs }}>
              <Ionicons name="calendar-outline" size={16} color={colors.primaryLogo} />
              <Txt variant="title" style={{ fontSize: 14 }}>{day} de</Txt>
            </View>
            <Txt variant="body" color={colors.textSecondary}>{month},</Txt>
            <Txt variant="body" color={colors.textSecondary}>{year}</Txt>
          </View>
          <View style={styles.infoCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.xs }}>
              <Ionicons name="time-outline" size={16} color={colors.primaryLogo} />
              <Txt variant="title" style={{ fontSize: 14 }}>{falta.quantidade} {falta.quantidade > 1 ? 'Aulas' : 'Aula'}</Txt>
            </View>
            <Txt variant="body" color={colors.textSecondary}>Registradas</Txt>
            <Txt variant="body" color={colors.textSecondary}>neste dia</Txt>
          </View>
        </View>

        {/* Status Card */}
        <View style={[styles.statusCard, { backgroundColor: isJustified ? colors.primaryLogo : colors.surfaceVariant }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View style={[styles.statusBadge, { backgroundColor: isJustified ? 'rgba(255,255,255,0.2)' : colors.surfaceMuted }]}>
              <Txt variant="caption" color={isJustified ? colors.onPrimary : colors.textSecondary} style={{ fontSize: 9, fontFamily: FontFamily.bold }}>ESTADO ATUAL</Txt>
            </View>
            <Ionicons name="document-text-outline" size={24} color={isJustified ? colors.onPrimary : colors.textSecondary} />
          </View>
          <View style={{ marginTop: Spacing.md }}>
            <Txt variant="h2" color={isJustified ? colors.onPrimary : colors.text}>Status: {falta.status}</Txt>
            <Txt variant="caption" color={isJustified ? colors.onPrimary : colors.textSecondary} style={{ marginTop: Spacing.xs }}>
              {isJustified 
                ? 'Um comprovante foi anexado. Faltas justificadas explicam o motivo, mas não reduzem a contagem total de reprovação por faltas.'
                : 'Nenhum comprovante foi anexado a esta falta. Você pode adicionar um abaixo se desejar justificar.'}
            </Txt>
          </View>
        </View>

        {/* Documentos Comprobatórios */}
        <View style={styles.docsSection}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Txt variant="title" style={{ width: '60%' }}>Documentos Comprobatórios</Txt>
            <View style={styles.requiredBadge}>
              <Txt variant="caption" color={colors.warningText} style={{ fontSize: 9, textAlign: 'center' }}>Necessário para{'\n'}recurso de RF</Txt>
            </View>
          </View>

          {falta.documento_uri ? (
            <Pressable style={styles.docItem} onPress={handleViewDocument}>
              <View style={styles.docIconWrap}>
                <Ionicons name="document-text" size={24} color={colors.danger} />
              </View>
              <View style={{ flex: 1 }}>
                <Txt variant="label" numberOfLines={1}>{falta.documento_nome}</Txt>
                <Txt variant="caption" color={colors.textSecondary}>Toque para visualizar</Txt>
              </View>
              <Pressable onPress={handleRemoveDocument} hitSlop={12} style={{ padding: Spacing.xs }}>
                <Ionicons name="trash-outline" size={20} color={colors.textSecondary} />
              </Pressable>
            </Pressable>
          ) : (
            <View style={styles.uploadRow}>
              <Pressable style={styles.uploadBtn} onPress={handlePickDocument}>
                <Ionicons name="cloud-upload-outline" size={20} color={colors.text} />
                <Txt variant="label" style={{ marginTop: Spacing.xs }}>Enviar PDF</Txt>
              </Pressable>
              <Pressable style={styles.uploadBtn} onPress={handlePickImage}>
                <Ionicons name="camera-outline" size={20} color={colors.text} />
                <Txt variant="label" style={{ marginTop: Spacing.xs }}>Tirar Foto</Txt>
              </Pressable>
            </View>
          )}
        </View>

        <View style={styles.divider} />

        {/* Danger Zone */}
        <View style={styles.dangerZone}>
          <Txt variant="eyebrow" color={colors.danger}>ZONA DE PERIGO</Txt>
          <View style={styles.dangerCard}>
            <Txt variant="title">Excluir Registro de Falta</Txt>
            <Txt variant="caption" color={colors.danger} style={{ marginTop: 2, marginBottom: Spacing.md }}>
              Esta ação é permanente e resetará sua contagem para este dia.
            </Txt>
            <Pressable style={styles.btnDanger} onPress={handleDeleteFalta}>
              <Txt variant="label" color={colors.onPrimary}>Excluir Falta</Txt>
            </Pressable>
          </View>
        </View>

      </ScrollView>

      {/* Image Preview Modal */}
      <Modal visible={!!previewImage} transparent={true} animationType="fade" onRequestClose={() => setPreviewImage(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' }}>
          <Pressable style={{ position: 'absolute', top: 60, right: 20, zIndex: 10, padding: 10 }} onPress={() => setPreviewImage(null)}>
            <Ionicons name="close" size={32} color="#fff" />
          </Pressable>
          {previewImage && (
            <Image source={{ uri: previewImage }} style={{ width: '100%', height: '80%', resizeMode: 'contain' }} />
          )}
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
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
  },
  content: {
    padding: Spacing.xl,
    gap: Spacing.xl,
    paddingBottom: 60,
  },
  titleSection: {
    gap: Spacing.xs,
  },
  infoCardsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  infoCard: {
    flex: 1,
    backgroundColor: colors.surfaceVariant,
    borderRadius: Radius.lg,
    padding: Spacing.md,
  },
  statusCard: {
    borderRadius: Radius.xl,
    padding: Spacing.xl,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  docsSection: {
    gap: Spacing.md,
  },
  requiredBadge: {
    backgroundColor: colors.warningContainer,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  docItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: Spacing.md,
  },
  docIconWrap: {
    width: 40,
    height: 40,
    borderRadius: Radius.sm,
    backgroundColor: colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  uploadBtn: {
    flex: 1,
    height: 80,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceVariant,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: Spacing.sm,
  },
  dangerZone: {
    gap: Spacing.sm,
  },
  dangerCard: {
    backgroundColor: colors.dangerContainer,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
  },
  btnDanger: {
    backgroundColor: colors.danger,
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radius.pill,
  },
});
