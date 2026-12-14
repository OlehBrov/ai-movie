"use client";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className="page-container py-32 text-center">
      <h1 className="text-3xl font-bold md:text-5xl">Something went wrong</h1>
      <p className="mt-4 text-muted">
        The movie service did not respond. Please try again.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-8 rounded-lg bg-accent px-6 py-3 font-semibold text-white"
      >
        Try again
      </button>
    </div>
  );
}
