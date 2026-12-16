/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    XANO_API_URL: process.env.XANO_API_URL || 'https://xhks-nxia-vlqr.n7c.xano.io/api:1ZwRS-f0/activeSUB',
  },
  async redirects() {
    // The old "Database" page is now the Offers index.
    return [{ source: '/database', destination: '/offers', permanent: true }]
  },
}

module.exports = nextConfig
