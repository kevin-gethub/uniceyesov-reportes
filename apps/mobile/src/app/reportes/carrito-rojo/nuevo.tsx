import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Chip, Snackbar, Text, TextInput } from 'react-native-paper';
import { router, Stack } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import type { CarritoRojoEstatus } from '@uniceyesov/shared-types';
import { createCarritoRojoReport } from '@uniceyesov/report-logic';
import { supabase } from '@/lib/supabase';
import { useCarritoRojoCatalogo, useCarritosRojos } from '@/hooks/useCarritosRojos';

const ESTATUS_LABELS: Record<CarritoRojoEstatus, string> = {
  presente: 'Presente',
  faltante: 'Faltante',
  caducado: 'Caducado',
};

const ESTATUS_COLORS: Record<CarritoRojoEstatus, string> = {
  presente: '#2E7D32',
  faltante: '#C62828',
  caducado: '#F9A825',
};

export default function NuevoReporteCarritoRojoScreen() {
  const queryClient = useQueryClient();
  const { data: carritos, isLoading: loadingCarritos } = useCarritosRojos();
  const { data: catalogo, isLoading: loadingCatalogo } = useCarritoRojoCatalogo();

  const [carritoId, setCarritoId] = useState<string | null>(null);
  const [estatusPorInsumo, setEstatusPorInsumo] = useState<Record<string, CarritoRojoEstatus>>({});
  const [observaciones, setObservaciones] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!carritoId && carritos?.length) setCarritoId(carritos[0].id);
  }, [carritos, carritoId]);

  const resumen = useMemo(() => {
    const values = Object.values(estatusPorInsumo);
    return {
      faltantes: values.filter((v) => v === 'faltante').length,
      caducados: values.filter((v) => v === 'caducado').length,
    };
  }, [estatusPorInsumo]);

  const setEstatus = (insumoId: string, estatus: CarritoRojoEstatus) => {
    setEstatusPorInsumo((prev) => ({ ...prev, [insumoId]: estatus }));
  };

  const puedeEnviar = Boolean(carritoId) && Boolean(catalogo?.length) && !submitting;

  const handleSubmit = async () => {
    if (!carritoId || !catalogo) return;
    setSubmitting(true);
    setError(null);
    try {
      const items = catalogo.map((insumo) => ({
        insumoId: insumo.id,
        estatus: estatusPorInsumo[insumo.id] ?? ('presente' as CarritoRojoEstatus),
      }));
      await createCarritoRojoReport(supabase, {
        carritoId,
        items,
        observacionesGenerales: observaciones.trim() || undefined,
      });
      await queryClient.invalidateQueries({ queryKey: ['reports'] });
      router.replace('/(tabs)/historial');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo generar la revisión');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Revisión de carrito rojo' }} />
      <ScrollView contentContainerStyle={styles.content}>
        {carritos && carritos.length > 1 ? (
          <>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Carrito
            </Text>
            <View style={styles.chipsWrap}>
              {carritos.map((c) => (
                <Chip key={c.id} selected={carritoId === c.id} onPress={() => setCarritoId(c.id)} style={styles.chip}>
                  {c.nombre}
                </Chip>
              ))}
            </View>
          </>
        ) : loadingCarritos ? (
          <Text variant="bodySmall">Cargando carrito…</Text>
        ) : null}

        <Text variant="titleMedium" style={styles.sectionTitle}>
          Insumos (toca el estatus de cada uno; por defecto: Presente)
        </Text>

        {loadingCatalogo ? (
          <Text variant="bodySmall">Cargando catálogo…</Text>
        ) : (
          catalogo?.map((insumo) => {
            const actual = estatusPorInsumo[insumo.id] ?? 'presente';
            return (
              <View key={insumo.id} style={styles.insumoRow}>
                <Text variant="bodyMedium" style={styles.insumoNombre}>
                  {insumo.nombre}
                </Text>
                <View style={styles.estatusRow}>
                  {(['presente', 'faltante', 'caducado'] as CarritoRojoEstatus[]).map((estatus) => (
                    <Chip
                      key={estatus}
                      selected={actual === estatus}
                      onPress={() => setEstatus(insumo.id, estatus)}
                      style={[
                        styles.estatusChip,
                        actual === estatus && { backgroundColor: ESTATUS_COLORS[estatus] + '33' },
                      ]}
                      compact
                    >
                      {ESTATUS_LABELS[estatus]}
                    </Chip>
                  ))}
                </View>
              </View>
            );
          })
        )}

        {(resumen.faltantes > 0 || resumen.caducados > 0) && (
          <Text variant="bodyMedium" style={styles.resumen}>
            {resumen.faltantes} faltante(s), {resumen.caducados} caducado(s)
          </Text>
        )}

        <Text variant="titleMedium" style={styles.sectionTitle}>
          Observaciones generales (opcional)
        </Text>
        <TextInput
          mode="outlined"
          multiline
          numberOfLines={3}
          value={observaciones}
          onChangeText={setObservaciones}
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
  insumoRow: { marginBottom: 14 },
  insumoNombre: { marginBottom: 6 },
  estatusRow: { flexDirection: 'row', gap: 8 },
  estatusChip: { marginRight: 8 },
  resumen: { marginTop: 12, fontWeight: '600' },
  textArea: { minHeight: 80 },
  submitButton: { marginTop: 28, paddingVertical: 6 },
});
