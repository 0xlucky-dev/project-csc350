// apps/admin/tailwind.config.ts
// Tailwind config สำหรับ admin app

import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        'secondary-bg': 'var(--secondary-bg)',
        'accent-blue': 'var(--accent-blue)',
        'accent-blue2': 'var(--accent-blue2)',
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        'card-bg': 'var(--card-bg)',
        border: 'var(--border)',
      },
    },
  },
  plugins: [],
}

export default config
