export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="container-page flex flex-col gap-4 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p style={{ fontFamily: "var(--font-display)" }} className="text-foreground">
          RIMANI MODA
        </p>
        <p>&copy; {new Date().getFullYear()} Rimani Moda. All rights reserved.</p>
        <p>Made to order, shipped one piece at a time.</p>
      </div>
    </footer>
  );
}
