"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="failure">
      <title>Something went wrong | ORB</title>
      <p>ORB</p>
      <h1>Something went wrong</h1>
      <p>We couldn’t load this view. Try opening it again.</p>
      <button className="cta white" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
