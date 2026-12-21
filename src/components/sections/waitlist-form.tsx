"use client";

import { useMutation } from "@tanstack/react-query";
import { joinWaitlist } from "@/lib/waitlist";
import { useWaitlistStore } from "@/stores/waitlist-store";

export function WaitlistForm() {
  const { email, setEmail, reset } = useWaitlistStore();
  const join = useMutation({ mutationFn: joinWaitlist, onSuccess: reset });

  return (
    <form
      className="flex w-full flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        join.mutate(email.trim());
      }}
    >
      <input
        type="email"
        name="email"
        required
        autoComplete="email"
        aria-label="Your email address"
        placeholder="Your email address"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        className="w-full rounded-lg bg-[#1d1d1d] px-6 py-4 text-lg leading-7 outline-none placeholder:text-[#898989] focus-visible:ring-2 focus-visible:ring-violet"
      />
      <button
        type="submit"
        disabled={join.isPending}
        className="h-[60px] w-full cursor-pointer rounded-full bg-white font-button font-semibold text-black transition hover:bg-white/90 disabled:opacity-60"
      >
        {join.isPending ? "Joining…" : "Join Waitlist"}
      </button>
      <p role="status" className={`min-h-6 text-center ${join.isError ? "text-pink" : "text-lime"}`}>
        {join.isError ? join.error.message : join.isSuccess ? "You're on the list." : ""}
      </p>
    </form>
  );
}
