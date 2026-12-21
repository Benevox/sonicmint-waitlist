export function JoinButton({ className = "" }: { className?: string }) {
  return (
    <a
      href="#waitlist"
      className={`inline-flex whitespace-nowrap items-center justify-center rounded-full bg-violet px-8 py-4 font-button text-base font-semibold text-white transition hover:brightness-110 ${className}`}
    >
      Join the Waitlist
    </a>
  );
}
