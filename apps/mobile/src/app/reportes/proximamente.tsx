import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

// Placeholder honesto para los tipos de reporte que aun no se construyen (siguientes fases del plan),
// para que ningun boton de la app quede "muerto" sin explicacion.
export default function ProximamenteScreen() {
  const { titulo } = useLocalSearchParams<{ titulo?: string }>();

  return (
    <View style={styles.container}>
      <MaterialCommunityIcons name="hammer-wrench" size={48} color="#888" />
      <Text variant="titleMedium" style={styles.text}>
        {titulo ?? 'Este reporte'} estará disponible en una próxima actualización.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  text: { textAlign: 'center' },
});
