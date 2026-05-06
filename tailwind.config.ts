// tailwind.config.ts
// กำหนดสี theme ทั้งหมดของโปรเจค
// ตัส ดูแลไฟล์นี้ — แก้สีได้ตามต้องการ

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
        // สีพื้นหลัง
        background: '#0a0e27',
        'secondary-bg': '#1a1f3a',
        'card-bg': '#151a30',

        // สี accent
        'accent-blue': '#00d4ff',
        'accent-blue2': '#0066ff',

        // สีตัวอักษร
        'text-primary': '#ffffff',
        'text-secondary': '#a0aec0',

        // สีเส้นขอบ
        border: '#2d3748',
      },
    },
  },
  plugins: [],
}

export default config
