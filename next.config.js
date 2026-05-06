/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // อนุญาต domain รูปภาพจาก PlayStation Store
    remotePatterns: [
      { protocol: 'https', hostname: '**.playstation.com' },
      { protocol: 'https', hostname: '**.psn.store' },
      { protocol: 'https', hostname: 'image.api.playstation.com' },
      { protocol: 'https', hostname: '**.cloudfront.net' },
    ],
  },
}

module.exports = nextConfig
