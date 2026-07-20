import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Chip, Snackbar, Text, TextInput } from 'react-native-paper';
import { router, Stack } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { SEVERIDADES, type Severidad } from '@uniceyesov/shared-types';
import { createBioseguridadReport } from '@uniceyesov/report-logic';
import { supabase } from '@/lib/supabase';
import { useMotivosCatalogo } from '@/hooks/useMotivosCatalogo';

const SEVERIDAD_LABELS: Record<Severidad, string> = {
  baja: 'Baja',
  media: 'Media',
  alta: 'Alta',
  critica: 'Crítica',
};

export default function NuevoReporteBioseguridadScreen() {
  const queryClient = useQueryClient();
  const { data: motivos, isLoading: loadingMotivos } = useMotivosCatalogo('bioseguridad');

  const [area, setArea] = useState('');
  const [motivoIds, setMotivoIds] = useState<string[]>([]);
  const [severidad, setSeveridad] = useState<Severidad>('baja');
  const [descripcion, setDescripcion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleMotivo = (id: string) => {
    setMotivoIds((prev) => (prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]));
  };

  const puedeEnviar = motivoIds.length > 0 && !submitting;

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await createBioseguridadReport(supabase, {
        area: area.trim() || undefined,
        motivoIds,
        severidad,
        descripcion: descripcion.trim() || undefined,
      });
      await queryClient.invalidateQueries({ queryKey: ['reports'] });
      router.replace('/(tabs)/historial');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo generar el reporte');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Reporte de bioseguridad' }} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="titleMedium" style={styles.sectionTitle}>
          Área / clínica (opcional)
        </Text>
        <TextInput mode="outlined" value={area} onChangeText={setArea} placeholder="Ej. Clínica de Endodoncia" />

        <Text variant="titleMedium" style={styles.sectionTitle}>
          Motivo (selecciona uno o más)
        </Text>
        <View style={styles.chipsWrap}>
          {loadingMotivos ? (
            <Text variant="bodySmall">Cargando motivos…</Text>
          ) : (
            motivos?.map((m) => (
              <Chip
                key={m.id}
                selected={motivoIds.includes(m.id)}
                onPress={() => toggleMotivo(m.id)}
                style={styles.chip}
              >
                {m.etiqueta}
              </Chip>
            ))
          )}
        </View>

        <Text variant="titleMedium" style={styles.sectionTitle}>
          Severidad
        </Text>
        <View style={styles.chipsWrap}>
          {SEVERIDADES.map((s) => (
            <Chip key={s} selected={severidad === s} onPress={() => setSeveridad(s)} style={styles.chip}>
              {SEVERIDAD_LABELS[s]}
            </Chip>
          ))}
        </View>

        <Text variant="titleMedium" style={styles.sectionTitle}>
          Descripción (opcional)
        </Text>
        <TextInput
          mode="outlined"
          multiline
          numberOfLines={3}
          placeholder="Detalles adicionales, si hacen falta"
          value={descripcion}
          onChangeText={setDescripcion}
          style={styles.textArea}
        />

        <Button
          mode="contained"
          onPress={handleSubmit}
          loading={submitting}
          disabled={!puedeEnviar}
          style={styles.submitButton}
        >
          Generar reporte
        </Button>
      </ScrollView>

      <Snackbar visible={Boolean(error)} onDismiss={() => setError(null)} duration={4000}>
        {error}
      </Snackbar>
    </>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 60 },
  sectionTitle: { marginTop: 20, marginBottom: 10 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { marginRight: 8, marginBottom: 8 },
  textArea: { minHeight: 80 },
  submitButton: { marginTop: 28, paddingVertical: 6 },
});
