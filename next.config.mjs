/** @type {import('next').NextConfig} */
const nextConfig = {
  // yahoo-finance2 is a Node library so disable it on the client
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        uuid: false,
      };
    }
    return config;
  },
};

export default nextConfig;
