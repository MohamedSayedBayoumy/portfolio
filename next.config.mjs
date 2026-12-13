import { withContentCollections } from "@content-collections/next";

const isProd = process.env.NODE_ENV === "production";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "export",
  basePath: isProd ? "/portfolio" : "",
  assetPrefix: isProd ? "/portfolio" : "",
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: isProd ? "/portfolio" : "" },
  devIndicators: false,
};

// withContentCollections must be the outermost plugin
export default withContentCollections(nextConfig);
