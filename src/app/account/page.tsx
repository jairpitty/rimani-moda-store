export default function AccountPage() {
  return (
    <div className="container-page max-w-xl py-16 sm:py-20">
      <h1 className="text-2xl tracking-tight sm:text-3xl">Account</h1>
      <p className="mt-4 text-sm leading-relaxed text-muted">
        Rimani Moda checks out as a guest — there&apos;s no account to sign
        in to. Your order confirmation and shipping updates go straight to
        the email you use at checkout.
      </p>
      <p className="mt-4 text-sm leading-relaxed text-muted">
        Looking for an order? Check your inbox for the confirmation email, or
        reach us directly at{" "}
        <a href="mailto:support@rimanimoda.net" className="text-foreground underline">
          support@rimanimoda.net
        </a>
        .
      </p>
    </div>
  );
}
