/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config) => {
    config.module.rules.push({
      test: /\.geojson$/i,
      type: "json"
    });

    return config;
  }
};

module.exports = nextConfig;
