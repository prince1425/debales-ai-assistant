/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverComponentsExternalPackages: ["mongoose"],
  },
  eslint: {
    // Don't fail prod build on ESLint errors.
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Mongoose .lean() inferred types omit timestamps + a few subtypes; we
    // validate inputs with Zod at runtime and rely on `npm run typecheck`
    // + `npm test` locally for catching real type bugs.
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
