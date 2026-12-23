import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Mengetes dari HP lewat jaringan WiFi yang sama? Tambahkan IP laptop Anda di sini,
  // contoh: allowedDevOrigins: ["192.168.1.10"],
  async redirects() {
    return [{ source: "/", destination: "/dashboard", permanent: false }];
  },
};

export default nextConfig;
