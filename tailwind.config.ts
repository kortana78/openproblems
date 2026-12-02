import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: { extend: { colors: { ink: '#000000', muted: '#666666', paper: '#ffffff', accent: '#000000' } } },
  plugins: [],
};
export default config;
