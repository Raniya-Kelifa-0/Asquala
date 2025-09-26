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
      }
    ],
  },
  env: {
    SCHOOL_NAME: process.env.SCHOOL_NAME,
    NEXT_PUBLIC_GRADE_6_EXAM: process.env.GRADE_6_EXAM,
    NEXT_PUBLIC_GRADE_8_EXAM: process.env.GRADE_8_EXAM,
    NEXT_PUBLIC_GRADE_12_EXAM: process.env.GRADE_12_EXAM,
  },
};

export default nextConfig;
