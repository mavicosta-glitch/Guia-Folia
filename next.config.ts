import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Desativado para evitar duplo unmount do MapContainer do react-leaflet em desenvolvimento
  reactStrictMode: false,
  poweredByHeader: false,
  compress: true,
};

export default nextConfig;
