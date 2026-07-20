import { StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { useAuth } from '@/hooks/useAuth';

const ROLE_LABELS: Record<string, string> = {
  alumno: 'Alumno',
  catedratico: 'Catedrático / Coordinador',
  administracion: 'Administración',
};

export default function PerfilScreen() {
  const { profile, session, signOut } = useAuth();

  return (
    <View style={styles.container}>
      <Text variant="headlineSmall">{profile?.full_name ?? 'Perfil'}</Text>
      <Text variant="bodyMedium" style={styles.line}>
        {session?.user.email}
      </Text>
      {profile?.role ? (
        <Text variant="bodyMedium" style={styles.line}>
          Rol: {ROLE_LABELS[profile.role] ?? profile.role}
        </Text>
      ) : null}
      {profile?.matricula ? (
        <Text variant="bodyMedium" style={styles.line}>
          Matrícula: {profile.matricula}
        </Text>
      ) : null}

      <Button mode="outlined" onPress={() => signOut()} style={styles.signOut}>
        Cerrar sesión
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  line: { marginTop: 8, opacity: 0.8 },
  signOut: { marginTop: 32 },
});
