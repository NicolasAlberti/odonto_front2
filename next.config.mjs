/** @type {import('next').NextConfig} */
const nextConfig = {
    async rewrites() {
      return [
        {
          source: '/api/:path*',
          destination: 'http://10.95.40.75:8000/:path*',
        },
      ];
    },
  };
  
  export default nextConfig;
  