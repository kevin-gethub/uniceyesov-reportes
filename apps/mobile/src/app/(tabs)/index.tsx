import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { router } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { QuickActionButton } from '@/components/QuickActionButton';
import { visibleReportMenu } from '@/lib/reportMenu';

export default function HomeScreen() {
  const { profile } = useAuth();
  const menu = visibleReportMenu(profile?.role);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text variant="headlineSmall" style={styles.greeting}>
        Hola{profile ? `, ${profile.full_name.split(' ')[0]}` : ''}
      </Text>
      <Text variant="bodyMedium" style={styles.subtitle}>
        Toca un ícono para generar un reporte
      </Text>

      <View style={styles.grid}>
        {menu.map((item) => (
          <QuickActionButton
            key={item.key}
            icon={item.icon}
            label={item.label}
            onPress={() =>
              router.push(
                item.route === '/reportes/proximamente'
                  ? { pathname: '/reportes/proximamente', params: { titulo: item.label } }
                  : (item.route as never)
              )
            }
          />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20 },
  greeting: { marginBottom: 4 },
  subtitle: { marginBottom: 20, opacity: 0.7 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
});
