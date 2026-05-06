// tailwind.config.ts — customer app
// ตัส ดูแลไฟล์นี้
import type { Config } from 'tailwindcss'
const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#0a0e27', 'secondary-bg': '#1a1f3a', 'card-bg': '#151a30',
        'accent-blue': '#00d4ff', 'accent-blue2': '#0066ff',
        'text-primary': '#ffffff', 'text-secondary': '#a0aec0', border: '#2d3748',
      },
    },
  },
  plugins: [],
}
export default config
