export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="container-page flex flex-col gap-4 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono uppercase tracking-tight">
          Rimani <span className="text-accent">Moda</span>
        </p>
        <p>&copy; {new Date().getFullYear()} Rimani Moda. All rights reserved.</p>
        <p>Printed and shipped on demand.</p>
      </div>
    </footer>
  );
}
