import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  skipTrailingSlashRedirect: true,

  devIndicators: false,

  async rewrites() {
    return [
      {
        source: '/api/payments/create-checkout-session/',
        destination:
          'http://backend:8000/api/payments/create-checkout-session/',
      },
      {
        source: '/api/payments/create-checkout-session',
        destination:
          'http://backend:8000/api/payments/create-checkout-session/',
      },
    ]
  },
}

export default nextConfig
