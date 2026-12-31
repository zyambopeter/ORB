import localFont from "next/font/local";
const inter = localFont({
  src: "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  display: "swap",
});
import "./style.css";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "ORB — Everything. One Island.",
  description:
    "Try ORB, a floating Dynamic Island for Windows. Explore music controls, focus timers, AI, developer tools and business analytics in an interactive desktop preview.",
  openGraph: {
    title: "ORB for Windows",
    description:
      "Your music, AI, productivity and business. Always one hover away.",
    type: "website",
  },
  icons: { icon: (process.env.NEXT_PUBLIC_BASE || "") + "/orb.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
