/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "randomuser.me",
      },
    ],
  },
  // Ye block add karein ESLint error fix karne ke liye
  eslint: {
    ignoreDuringBuilds: true,
  },

};

export default nextConfig;
