/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: false,
  outputFileTracingIncludes: {
    "/*": ["./src/data/categories.js", "./src/data/brands.js"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  async redirects() {
    return [
      { source: "/index", destination: "/", permanent: true },
      { source: "/home", destination: "/", permanent: true },
      { source: "/request-quote", destination: "/request-a-quote", permanent: true },
      { source: "/products", destination: "/categories", permanent: true },
      { source: "/products/:path*", destination: "/categories/:path*", permanent: true },
      { source: "/product/:slug", destination: "/categories/:slug", permanent: true },
      { source: "/resources", destination: "/blogs", permanent: true },
      { source: "/resources/:slug", destination: "/blogs/:slug", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
