export default function NotFound() {
  return <main className="failure">
    <p>ORB / 404</p>
    <h2>Page not found</h2>
    <p>This link may have changed. Explore the island from the homepage.</p>
    <a className="cta white" href={(process.env.NEXT_PUBLIC_BASE || "") + "/"}>Back to ORB</a>
  </main>;
}
