import localFont from "next/font/local";
const geist = localFont({
  src: "../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
  display: "swap",
});
import "./style.css";
import "./notch.css";
import "./motion.css";
import "./cinema.css";
import "./features.css";
import "./apps.css";
import "./glass.css";
import "./lab.css";
import type { Metadata } from "next";
export const metadata: Metadata = {
  metadataBase: new URL("https://orb-zf9t.vercel.app"),
  alternates: { canonical: "/" },
  title: "ORB for Windows — Everything. One Island.",
  description:
    "Try ORB’s floating island for Windows. Explore music controls, focus timers, AI tools and revenue dashboards in the interactive desktop demo.",
  openGraph: {
    title: "ORB for Windows",
    description:
      "Your music, AI, productivity and business. Always one hover away.",
    type: "website",
    url: "/",
    images: [
      {
        url: "/preview.jpg",
        width: 1200,
        height: 630,
        alt: "ORB music controls floating above a mountain desktop",
      },
    ],
  },
  icons: { icon: (process.env.NEXT_PUBLIC_BASE || "") + "/favicon.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={geist.className}>{children}</body>
    </html>
  );
}
