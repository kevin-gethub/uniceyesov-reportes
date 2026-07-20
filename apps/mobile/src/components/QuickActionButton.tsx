import { StyleSheet } from 'react-native';
import { Surface, Text, TouchableRipple, useTheme } from 'react-native-paper';
import type { ComponentProps } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

interface QuickActionButtonProps {
  icon: IconName;
  label: string;
  onPress: () => void;
  color?: string;
}

// Boton grande de icono para el patron de "minimo toque": un solo tap lleva
// directo al flujo de captura correspondiente, sin pasos intermedios de texto.
export function QuickActionButton({ icon, label, onPress, color }: QuickActionButtonProps) {
  const theme = useTheme();
  const tint = color ?? theme.colors.primary;

  return (
    <Surface style={styles.surface} elevation={2}>
      <TouchableRipple onPress={onPress} style={styles.ripple} borderless>
        <>
          <MaterialCommunityIcons name={icon} size={40} color={tint} />
          <Text variant="labelLarge" style={styles.label}>
            {label}
          </Text>
        </>
      </TouchableRipple>
    </Surface>
  );
}

const styles = StyleSheet.create({
  surface: {
    width: '47%',
    borderRadius: 16,
    marginBottom: 16,
  },
  ripple: {
    paddingVertical: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
  },
  label: {
    marginTop: 8,
    textAlign: 'center',
  },
});
