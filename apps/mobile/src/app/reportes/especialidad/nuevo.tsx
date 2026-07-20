import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Chip, Searchbar, Snackbar, Text, TextInput } from 'react-native-paper';
import { router, Stack } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { SEVERIDADES, type Severidad } from '@uniceyesov/shared-types';
import { createEspecialidadReport } from '@uniceyesov/report-logic';
import { supabase } from '@/lib/supabase';
import { useAlumnos } from '@/hooks/useAlumnos';
import { useMisEspecialidades } from '@/hooks/useMisEspecialidades';
import { useMotivosCatalogo } from '@/hooks/useMotivosCatalogo';

const SEVERIDAD_LABELS: Record<Severidad, string> = {
  baja: 'Baja',
  media: 'Media',
  alta: 'Alta',
  critica: 'Crítica',
};

export default function NuevoReporteEspecialidadScreen() {
  const queryClient = useQueryClient();
  const { data: especialidades, isLoading: loadingEspecialidades } = useMisEspecialidades();
  const { data: alumnos, isLoading: loadingAlumnos } = useAlumnos();

  const [especialidadId, setEspecialidadId] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [alumnoId, setAlumnoId] = useState<string | null>(null);
  const [motivoIds, setMotivoIds] = useState<string[]>([]);
  const [severidad, setSeveridad] = useState<Severidad>('baja');
  const [descripcion, setDescripcion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: motivos, isLoading: loadingMotivos } = useMotivosCatalogo(
    'especialidad',
    especialidadId ?? undefined
  );

  useEffect(() => {
    if (!especialidadId && especialidades?.length === 1) {
      setEspecialidadId(especialidades[0].id);
    }
  }, [especialidades, especialidadId]);

  const alumnoSeleccionado = useMemo(
    () => alumnos?.find((a) => a.id === alumnoId) ?? null,
    [alumnos, alumnoId]
  );

  const alumnosFiltrados = useMemo(() => {
    if (!alumnos || !busqueda.trim()) return alumnos ?? [];
    const q = busqueda.trim().toLowerCase();
    return alumnos.filter((a) => a.full_name.toLowerCase().includes(q));
  }, [alumnos, busqueda]);

  const toggleMotivo = (id: string) => {
    setMotivoIds((prev) => (prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]));
  };

  const puedeEnviar = Boolean(especialidadId) && Boolean(alumnoId) && motivoIds.length > 0 && !submitting;

  const handleSubmit = async () => {
    if (!especialidadId || !alumnoId) return;
    setSubmitting(true);
    setError(null);
    try {
      await createEspecialidadReport(supabase, {
        especialidadId,
        alumnoId,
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
      <Stack.Screen options={{ title: 'Reporte de especialidad' }} />
      <ScrollView contentContainerStyle={styles.content}>
        {especialidades && especialidades.length > 1 ? (
          <>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Especialidad
            </Text>
            <View style={styles.chipsWrap}>
              {especialidades.map((e) => (
                <Chip key={e.id} selected={especialidadId === e.id} onPress={() => setEspecialidadId(e.id)} style={styles.chip}>
                  {e.nombre}
                </Chip>
              ))}
            </View>
          </>
        ) : loadingEspecialidades ? (
          <Text variant="bodySmall">Cargando especialidad…</Text>
        ) : null}

        <Text variant="titleMedium" style={styles.sectionTitle}>
          Alumno
        </Text>
        {alumnoSeleccionado ? (
          <Chip onClose={() => setAlumnoId(null)} style={styles.selectedChip}>
            {alumnoSeleccionado.full_name}
          </Chip>
        ) : (
          <>
            <Searchbar
              placeholder="Buscar alumno..."
              value={busqueda}
              onChangeText={setBusqueda}
              style={styles.searchbar}
            />
            <View style={styles.chipsWrap}>
              {loadingAlumnos ? (
                <Text variant="bodySmall">Cargando alumnos…</Text>
              ) : (
                alumnosFiltrados.slice(0, 8).map((a) => (
                  <Chip key={a.id} style={styles.chip} onPress={() => setAlumnoId(a.id)}>
                    {a.full_name}
                  </Chip>
                ))
              )}
            </View>
          </>
        )}

        <Text variant="titleMedium" style={styles.sectionTitle}>
          Motivo (selecciona uno o más)
        </Text>
        <View style={styles.chipsWrap}>
          {loadingMotivos ? (
            <Text variant="bodySmall">Cargando motivos…</Text>
          ) : motivos && motivos.length > 0 ? (
            motivos.map((m) => (
              <Chip
                key={m.id}
                selected={motivoIds.includes(m.id)}
                onPress={() => toggleMotivo(m.id)}
                style={styles.chip}
              >
                {m.etiqueta}
              </Chip>
            ))
          ) : (
            <Text variant="bodySmall" style={styles.emptyHint}>
              Aún no hay motivos configurados para esta especialidad. Administración puede agregarlos en el catálogo.
            </Text>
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
  searchbar: { marginBottom: 10 },
  selectedChip: { alignSelf: 'flex-start' },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { marginRight: 8, marginBottom: 8 },
  emptyHint: { opacity: 0.6 },
  textArea: { minHeight: 80 },
  submitButton: { marginTop: 28, paddingVertical: 6 },
});
