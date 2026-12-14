"use client";

// The contact form: email for the reply, the message itself, one submit
// button and a live status line. The Worker keeps the message in D1 and the
// status line says whether it was stored.
import { useState } from "react";
import type { FormEvent } from "react";

export type ContactLabels = {
  title: string;
  name: string;
  namePlaceholder: string;
  email: string;
  emailPlaceholder: string;
  message: string;
  messagePlaceholder: string;
  submit: string;
  working: string;
  done: string;
  fail: string;
  needEmail: string;
  needMessage: string;
  needName: string;
};

export default function ContactForm({ labels }: { labels: ContactLabels }) {
  const [state, setState] = useState<"idle" | "working" | "done" | "error">("idle");
  const [note, setNote] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    if (!name) {
      setState("error");
      setNote(labels.needName);
      return;
    }
    if (!email) {
      setState("error");
      setNote(labels.needEmail);
      return;
    }
    if (message.length < 10) {
      setState("error");
      setNote(labels.needMessage);
      return;
    }
    setState("working");
    setNote("");
    try {
      const response = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email, message }),
        keepalive: true,
      });
      if (!response.ok) throw new Error(`status_${response.status}`);
      setState("done");
      setNote(labels.done);
      form.reset();
    } catch {
      setState("error");
      setNote(labels.fail);
    }
  }

  return (
    <section
      className="tool-card contact-panel"
      id="write"
      data-capability="contact"
      data-operation="send"
      data-state={state === "done" ? "success" : state === "idle" ? "ready" : state}
    >
      <h2 className="result-title">{labels.title}</h2>
      <form className="tool-form" data-shipsite-contact onSubmit={onSubmit} noValidate>
        <div className="tool-row">
          <label className="tool-label" htmlFor="contact-name">
            {labels.name}
          </label>
          <input
            className="lookup-input"
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder={labels.namePlaceholder}
            required
          />
        </div>
        <div className="tool-row">
          <label className="tool-label" htmlFor="contact-email">
            {labels.email}
          </label>
          <input
            className="lookup-input"
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder={labels.emailPlaceholder}
            required
          />
        </div>
        <div className="tool-row">
          <label className="tool-label" htmlFor="contact-message">
            {labels.message}
          </label>
          <textarea
            className="lookup-input contact-textarea"
            id="contact-message"
            name="message"
            rows={5}
            placeholder={labels.messagePlaceholder}
            required
          />
        </div>
        <div className="tool-submit-row">
          <button className="btn btn-primary" type="submit" data-jtbd-action="send" aria-busy={state === "working" || undefined}>
            {state === "working" ? labels.working : labels.submit}
          </button>
          <p className="contact-status" data-shipsite-status data-tool-output role="status" aria-live="polite" data-state={state === "done" ? "success" : state === "idle" ? "ready" : state}>
            {note}
          </p>
        </div>
      </form>
    </section>
  );
}
