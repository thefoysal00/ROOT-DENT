export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { navy: '#0B2545', teal: { DEFAULT: '#13A89E', dark: '#0E8077' }, mint: '#E6F7F3', surface: '#F3F5F7' },
    fontFamily: { sans: ['"Noto Sans Bengali"', 'Inter', 'system-ui', 'sans-serif'] },
    borderRadius: { card: '16px' },
    boxShadow: { card: '0 1px 3px rgba(11,37,69,.08), 0 4px 12px rgba(11,37,69,.04)' },
  } },
  plugins: [],
};
