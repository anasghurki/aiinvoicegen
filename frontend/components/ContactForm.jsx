"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="py-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
        <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
          Message Received
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Thanks, {form.name}. We&apos;ll review your note and reply to {form.email}.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setForm({ name: "", email: "", subject: "", message: "" });
          }}
          className="pti-btn-secondary mt-5"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="pti-label" htmlFor="c-name">
          Your Name
        </label>
        <input
          id="c-name"
          required
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          className="pti-input"
        />
      </div>
      <div>
        <label className="pti-label" htmlFor="c-email">
          Email Address
        </label>
        <input
          id="c-email"
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          className="pti-input"
        />
      </div>
      <div>
        <label className="pti-label" htmlFor="c-subject">
          Subject
        </label>
        <input
          id="c-subject"
          value={form.subject}
          onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
          className="pti-input"
        />
      </div>
      <div>
        <label className="pti-label" htmlFor="c-msg">
          Message
        </label>
        <textarea
          id="c-msg"
          rows={4}
          required
          value={form.message}
          onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
          className="pti-input"
        />
      </div>
      <button type="submit" className="pti-btn-primary w-full">
        Send Message
      </button>
    </form>
  );
}
