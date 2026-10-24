/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  distDir: process.env.NEXT_DIST_DIR || '.next',
  async headers() {
    return [{ source: '/portal/:path*', headers: [
      { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=(self), publickey-credentials-create=(self), publickey-credentials-get=(self)' }
    ] }, { source: '/license-management', headers: [
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" }
    ] }];
  },
  webpack: (config) => {
    return config;
  },
};

module.exports = nextConfig;
