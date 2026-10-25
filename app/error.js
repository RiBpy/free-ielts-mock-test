"use client";

export default function Error({ reset }) {
  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="mt-2 text-ink-soft">
        An unexpected error occurred. If you were taking a test, your saved answers are still in this browser.
      </p>
      <button type="button" onClick={reset} className="mt-6 rounded-md bg-accent-600 px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover">
        Try again
      </button>
    </main>
  );
}
