/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  trailingSlash: true, // Important for cPanel
  basePath: '', // Set this if you're deploying to a subdirectory
};

module.exports = nextConfig;
