import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Page not found | ORB for Windows",
  description:
    "This ORB page could not be found. Return to the homepage to explore the interactive Windows desktop preview.",
  alternates: null,
  openGraph: null,
  twitter: null,
};
export default function NotFound() {
  return (
    <main className="failure">
      <p>ORB / 404</p>
      <h1>Page not found</h1>
      <p>This link may have changed. Explore the island from the homepage.</p>
      <a
        className="cta white"
        href={(process.env.NEXT_PUBLIC_BASE || "") + "/"}
      >
        Back to ORB
      </a>
    </main>
  );
}
