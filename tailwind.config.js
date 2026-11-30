// Neutros con un toque verde (gris de la marca en 500, tinta en 900)
const hojaNeutros = {
  50: '#F3F6F4', 100: '#E8EDEA', 200: '#D6DEDA', 300: '#B7C3BD', 400: '#8A9A92',
  500: '#5A6B63', 600: '#47564F', 700: '#34423C', 800: '#22302A', 900: '#14261F', 950: '#0B1712',
};
// Verdes de la marca (hoja en 600)
const hojaVerdes = {
  50: '#EEF7F1', 100: '#E3F2EA', 200: '#C2E3D0', 300: '#8FCBA9', 400: '#4FA97B',
  500: '#1F8A58', 600: '#0E7A4B', 700: '#0A5E3A', 800: '#084A2E', 900: '#063A24', 950: '#032416',
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        // Paletas de Tailwind redefinidas con la identidad de MiaBot: así todas las
        // pantallas que usan gray-*, green-* o emerald-* heredan los tonos de la marca.
        gray: hojaNeutros,
        green: hojaVerdes,
        emerald: hojaVerdes,
        alerta: { DEFAULT: '#B3261E', suave: '#FBEAE8' }, // gastos / errores
        whatsapp: {
          green: '#25D366',
          dark: '#128C7E',
          light: '#DCF8C6',
          teal: '#075E54',
        },
        primary: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
        // Identidad de la landing (ver docs de diseño en el commit)
        tinta: '#14261F',      // texto principal: verde muy oscuro, no negro
        hoja: {
          DEFAULT: '#0E7A4B',  // verde de marca (botones, enlaces)
          oscuro: '#0A5E3A',   // hover
          suave: '#E3F2EA',    // fondos de apoyo
        },
        papel: '#FFFFFF',      // boleta
        niebla: '#F3F6F4',     // fondo de la página
        gris: '#5A6B63',       // texto secundario
        resaltador: '#FFE066', // marca del total en la boleta
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque"', 'Inter', 'system-ui', 'sans-serif'],
        boleta: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
