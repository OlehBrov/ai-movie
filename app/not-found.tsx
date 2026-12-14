import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-container py-32 text-center">
      <h1 className="text-3xl font-bold md:text-5xl">404: page not found</h1>
      <p className="mt-4 text-muted">
        This title does not exist or has been removed.
      </p>
      <Link
        href="/"
        className="mt-8 inline-block rounded-lg bg-accent px-6 py-3 font-semibold text-white"
      >
        Back to home
      </Link>
    </div>
  );
}
