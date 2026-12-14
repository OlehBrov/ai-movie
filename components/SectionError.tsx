export function SectionError({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-line bg-card p-8 text-center text-muted"
    >
      {children}
    </div>
  );
}
