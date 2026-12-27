import type { NextConfig } from "next";

// The app has no server side: `npm run build` writes plain files to out/, for any static host.
// BASE_PATH=/repo-name is for hosts that serve it from a subfolder, such as GitHub Pages.
const config: NextConfig = {
  output: "export",
  basePath: process.env.BASE_PATH || undefined,
  assetPrefix: process.env.ASSET_PREFIX || undefined,
  images: { unoptimized: true },
};

export default config;
