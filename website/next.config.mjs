import { existsSync } from "node:fs";
const name = "ORB-0.1.0-x64-Setup.exe";
export default {
  outputFileTracingRoot: process.cwd(),
  output: "export",
  basePath: process.env.SITE_PATH || "",
  env: {
    NEXT_PUBLIC_BASE: process.env.SITE_PATH || "",
    NEXT_PUBLIC_ORB_VIDEO: existsSync("public/orb-demo.mp4") ? "/orb-demo.mp4" : "",
    NEXT_PUBLIC_INSTALLER:
      process.env.ORB_RELEASE === "1" || (existsSync("public/" + name) && existsSync("public/ORB-0.1.0.sha256"))
        ? name
        : "",
  },
  devIndicators: false,
};
