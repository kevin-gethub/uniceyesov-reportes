import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Chip, Text } from 'react-native-paper';
import type { ReportRow } from '@uniceyesov/shared-types';
import { useReports } from '@/hooks/useReports';
import { REPORT_TYPE_LABELS, SEVERIDAD_COLORS, STATUS_LABELS } from '@/lib/reportLabels';

function ReportCard({ item }: { item: ReportRow }) {
  const fecha = new Date(item.created_at).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text variant="titleMedium">{REPORT_TYPE_LABELS[item.report_type]}</Text>
        <Text variant="bodySmall" style={styles.date}>
          {fecha}
        </Text>
      </View>
      {item.descripcion ? (
        <Text variant="bodyMedium" style={styles.descripcion}>
          {item.descripcion}
        </Text>
      ) : null}
      <View style={styles.chipsRow}>
        {item.severidad ? (
          <Chip
            style={[styles.chip, { backgroundColor: SEVERIDAD_COLORS[item.severidad] + '22' }]}
            textStyle={{ color: SEVERIDAD_COLORS[item.severidad] }}
          >
            {item.severidad}
          </Chip>
        ) : null}
        <Chip style={styles.chip}>{STATUS_LABELS[item.status]}</Chip>
      </View>
    </View>
  );
}

export default function HistorialScreen() {
  const { data, isLoading, isRefetching, refetch } = useReports();

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <FlatList
      data={data ?? []}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => <ReportCard item={item} />}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
      ListEmptyComponent={
        <View style={styles.centered}>
          <Text variant="bodyMedium">Aún no hay reportes.</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, flexGrow: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  card: {
    backgroundColor: 'rgba(120,120,120,0.08)',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  date: { opacity: 0.6 },
  descripcion: { marginBottom: 8 },
  chipsRow: { flexDirection: 'row', gap: 8 },
  chip: { marginRight: 8 },
});
