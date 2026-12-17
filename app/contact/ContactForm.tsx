"use client";

import { useActionState, useEffect, useRef } from "react";
import { EMAIL_MAX, MESSAGE_MAX, NAME_MAX } from "@/lib/contact/rules";
import { sendMessage, type FormState } from "./actions";

/**
 * The contact form. It works without script: the browser posts it, and the
 * page comes back with the result and with what was typed. With script the
 * same happens in place, and the result takes the focus so that it is read
 * out.
 */
export default function ContactForm({ stamp, email }: { stamp: string; email: string }) {
  const start: FormState = { status: "new", values: { name: "", email: "", message: "" }, errors: {}, stamp };
  const [state, action, pending] = useActionState(sendMessage, start);
  const result = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status !== "new") result.current?.focus();
  }, [state]);

  if (state.status === "sent") {
    return (
      <div ref={result} tabIndex={-1} role="status" className="form-note" data-kind="sent">
        <p className="font-semibold">Your message was sent.</p>
        <p>We answer by e-mail, to the address you gave.</p>
        <p>
          <a href="/contact" className="text-link">
            Write another message
          </a>
        </p>
      </div>
    );
  }

  const { values, errors } = state;

  return (
    <form action={action} className="contact-form">
      {state.status !== "new" && (
        <div ref={result} tabIndex={-1} role="alert" className="form-note" data-kind="failed">
          {state.status === "invalid" ? (
            <p className="font-semibold">Your message was not sent yet. Please look at the marked fields.</p>
          ) : (
            <>
              <p className="font-semibold">{state.notice}</p>
              <p>
                What you wrote is still in the form.
                {email && (
                  <>
                    {" "}
                    You can also write an e-mail to{" "}
                    <a href={`mailto:${email}`} className="text-link">
                      {email}
                    </a>
                    .
                  </>
                )}
              </p>
            </>
          )}
        </div>
      )}

      <div className="field">
        <label htmlFor="contact-name">
          Name <span className="field-hint">(optional)</span>
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          maxLength={NAME_MAX}
          defaultValue={values.name}
          className="field-input"
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
        />
        {errors.name && (
          <p id="contact-name-error" className="field-error">
            {errors.name}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="contact-email">E-mail address</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={EMAIL_MAX}
          defaultValue={values.email}
          className="field-input"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "contact-email-error" : "contact-email-hint"}
        />
        {errors.email ? (
          <p id="contact-email-error" className="field-error">
            {errors.email}
          </p>
        ) : (
          <p id="contact-email-hint" className="field-hint">
            Only used to answer you.
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="contact-message">Message</label>
        <textarea
          id="contact-message"
          name="message"
          required
          maxLength={MESSAGE_MAX}
          rows={8}
          defaultValue={values.message}
          className="field-input"
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
        />
        {errors.message && (
          <p id="contact-message-error" className="field-error">
            {errors.message}
          </p>
        )}
      </div>

      {/* Not for people: out of sight, out of the tab order, hidden from screen readers. */}
      <div className="field-trap" aria-hidden="true">
        <label htmlFor="contact-topic">Leave this field empty</label>
        <input id="contact-topic" name="topic" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <input type="hidden" name="stamp" value={state.stamp} />

      <div>
        <button type="submit" className="cube-btn" disabled={pending}>
          {pending ? "Sending…" : "Send message"}
        </button>
      </div>
    </form>
  );
}
