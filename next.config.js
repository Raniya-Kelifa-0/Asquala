/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  trailingSlash: true, // Important for cPanel
  basePath: '', // Set this if you're deploying to a subdirectory
};

module.exports = nextConfig;
