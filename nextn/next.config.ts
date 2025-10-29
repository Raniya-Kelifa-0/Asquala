

import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'api.dicebear.com',
        port: '',
        pathname: '/**',
      }
    ],
  },
  env: {
    SCHOOL_NAME: process.env.SCHOOL_NAME,
    JWT_SECRET: process.env.JWT_SECRET,
    BACKEND_API_URL: process.env.NEXT_PUBLIC_BACKEND_API_URL,
  },
  webpack: (config, { isServer }) => {
    // Required for pdfjs-dist
    config.resolve.alias.canvas = false;
    
    // This is the fix for the pdf-parse build error
    if (!isServer) {
        config.resolve.alias['pdf-parse'] = false;
    }
    
    return config;
  }
};

export default nextConfig;
