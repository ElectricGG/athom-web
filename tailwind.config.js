/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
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
