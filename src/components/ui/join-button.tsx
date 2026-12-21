/** `compact` shortens the label to "Join" on phones. */
export function JoinButton({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  return (
    <a
      href="#waitlist"
      className={`inline-flex whitespace-nowrap items-center justify-center rounded-full bg-violet px-8 py-4 font-button text-base font-semibold text-white transition hover:brightness-110 ${className}`}
    >
      {compact ? (
        <>
          Join<span className="max-sm:hidden">&nbsp;the Waitlist</span>
        </>
      ) : (
        "Join the Waitlist"
      )}
    </a>
  );
}
