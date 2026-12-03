"use client";

import { useState, type FormEvent } from "react";

const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;

/** Optional Web3Forms contact form. Renders nothing until the key is set. */
export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  if (!accessKey) return null;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");
    try {
      const body = new FormData(form);
      body.append("access_key", accessKey!);
      const res = await fetch("https://api.web3forms.com/submit", { method: "POST", body });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  const field =
    "mt-2 w-full rounded-xl border border-line bg-white/[0.03] px-4 py-3 text-ink focus:border-white/40 focus:outline-none";

  return (
    <form onSubmit={submit} className="card mt-10 grid gap-5 p-6 text-left sm:p-8">
      <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <label className="text-sm text-mute">
        Your name
        <input name="name" required autoComplete="name" className={field} />
      </label>
      <label className="text-sm text-mute">
        Your email
        <input name="email" type="email" required autoComplete="email" className={field} />
      </label>
      <label className="text-sm text-mute">
        Message
        <textarea name="message" required rows={5} className={field} />
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-primary" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
        <p role="status" className="text-sm text-mute">
          {status === "sent" && "Thanks — your message is on its way."}
          {status === "error" && "That did not send. Please try again or use a social link."}
        </p>
      </div>
    </form>
  );
}
