"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="failure">
    <p>ORB</p>
    <h2>Something went wrong</h2>
    <p>We couldn’t load this view. Try opening it again.</p>
    <button className="cta white" onClick={reset}>Try again</button>
  </main>;
}
