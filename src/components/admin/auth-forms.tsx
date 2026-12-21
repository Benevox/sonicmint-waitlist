"use client";

import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent, type InputHTMLAttributes } from "react";
import { adminApi } from "@/lib/admin";
import { useAdminStore } from "@/stores/admin-store";

type Step = "login" | "code" | "account";

const COPY: Record<Step, { title: string; hint: string; button: string }> = {
  login: { title: "Waitlist admin", hint: "Log in to see how the waitlist is doing.", button: "Log in" },
  code: { title: "Enter the master code", hint: "You need it once, to create an admin account.", button: "Continue" },
  account: { title: "Create your account", hint: "Use a password of at least 10 characters.", button: "Create account" },
};

function Field({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-left text-sm text-white/70">
      {label}
      <input required {...props} className="rounded-xl bg-[#171717] px-4 py-3 text-base text-white outline-none focus:ring-2 focus:ring-violet" />
    </label>
  );
}

export function AuthForms() {
  const setToken = useAdminStore((s) => s.setToken);
  const [step, setStep] = useState<Step>("login");
  const [setupToken, setSetupToken] = useState("");

  const submit = useMutation({
    mutationFn: async (form: FormData) => {
      const value = (name: string) => String(form.get(name) ?? "");
      if (step === "code") {
        setSetupToken((await adminApi.checkCode(value("code"))).setupToken);
        setStep("account");
        return;
      }
      const { token } =
        step === "account"
          ? await adminApi.createAccount(value("email"), value("password"), setupToken)
          : await adminApi.login(value("email"), value("password"));
      setToken(token);
    },
    // Don't keep what was typed (the master code, passwords) in the query cache.
    gcTime: 0,
  });

  const go = (next: Step) => {
    submit.reset();
    setStep(next);
  };
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submit.mutate(new FormData(event.currentTarget));
  };
  const copy = COPY[step];

  return (
    <div className="mx-auto mt-24 flex max-w-sm flex-col gap-6 text-center">
      <div>
        <h1 className="font-display text-3xl font-semibold">{copy.title}</h1>
        <p className="mt-2 text-white/60">{copy.hint}</p>
      </div>
      {/* Keyed by step so one step's typed values never carry into the next. */}
      <form key={step} onSubmit={onSubmit} className="flex flex-col gap-4">
        {step === "code" ? (
          <Field label="Master code" name="code" type="password" autoComplete="off" />
        ) : (
          <>
            <Field label="Email" name="email" type="email" autoComplete="username" />
            <Field
              label="Password"
              name="password"
              type="password"
              autoComplete={step === "account" ? "new-password" : "current-password"}
              minLength={step === "account" ? 10 : undefined}
              maxLength={128}
            />
          </>
        )}
        {submit.error && (
          <p role="alert" className="text-sm text-pink">
            {submit.error.message}
          </p>
        )}
        <button type="submit" disabled={submit.isPending} className="cursor-pointer rounded-full bg-violet py-3 font-semibold disabled:opacity-60">
          {submit.isPending ? "Please wait…" : copy.button}
        </button>
      </form>
      <button type="button" onClick={() => go(step === "login" ? "code" : "login")} className="cursor-pointer text-sm text-white/60 underline">
        {step === "login" ? "New here? Use the master code" : "Back to log in"}
      </button>
    </div>
  );
}
