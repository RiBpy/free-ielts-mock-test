import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-ink-soft">The page you were looking for does not exist.</p>
      <Link href="/mock-test" className="mt-6 inline-block text-accent-700 underline">
        Go to the mock tests
      </Link>
    </main>
  );
}
