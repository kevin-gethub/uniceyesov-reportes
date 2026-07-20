import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';

export const paperLightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#0B5FA5',
    secondary: '#1E8E5A',
  },
};

export const paperDarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#7FB8E8',
    secondary: '#6FCF9B',
  },
};
