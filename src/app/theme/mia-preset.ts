import { definePreset } from '@primeng/themes';
import Aura from '@primeng/themes/aura';

/**
 * Tema de PrimeNG con la identidad de MiaBot: verde hoja como color primario
 * y neutros con un toque verde. Debe coincidir con tailwind.config.js.
 */
export const MiaPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#EEF7F1', 100: '#E3F2EA', 200: '#C2E3D0', 300: '#8FCBA9', 400: '#4FA97B',
      500: '#0E7A4B', 600: '#0A5E3A', 700: '#084A2E', 800: '#063A24', 900: '#032416', 950: '#021A10',
    },
    colorScheme: {
      light: {
        surface: {
          0: '#FFFFFF',
          50: '#F3F6F4', 100: '#E8EDEA', 200: '#D6DEDA', 300: '#B7C3BD', 400: '#8A9A92',
          500: '#5A6B63', 600: '#47564F', 700: '#34423C', 800: '#22302A', 900: '#14261F', 950: '#0B1712',
        },
      },
    },
  },
});
