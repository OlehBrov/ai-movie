export function ComingSoon({ title }: { title: string }) {
  return (
    <div className="page-container py-32 text-center">
      <h1 className="text-3xl font-bold md:text-5xl">{title}</h1>
      <p className="mt-4 text-lg text-muted">Coming soon</p>
    </div>
  );
}
