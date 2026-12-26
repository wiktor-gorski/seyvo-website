"use client";

import { useId, useState, type FormEvent, type Ref } from "react";
import type { DemoMode } from "@/config/site";
import type { SiteContent } from "@/content";
import type { Locale } from "@/i18n/routing";
import { parseDemoRequest, type DemoErrors, type DemoRequest } from "@/lib/demo-request";
import { Mark } from "../brand/Mark";
import { Icon } from "./Icon";

type Status = "idle" | "sending" | "sent" | "checked" | "failed";

interface Props {
  ref: Ref<HTMLDialogElement>;
  mode: Exclude<DemoMode, "booking">;
  content: SiteContent["modal"];
  closeLabel: string;
  demoLink: string;
  locale: Locale;
}

/** Native <dialog>: focus containment, Escape and inert background come from the platform. */
export function DemoDialog({ ref, mode, content: c, closeLabel, demoLink, locale }: Props) {
  const id = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<DemoErrors>({});

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const raw = Object.fromEntries(new FormData(form));
    const { data, errors } = parseDemoRequest(raw);
    setErrors(errors);
    const first = Object.keys(errors)[0];
    if (first) {
      setStatus("idle");
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (mode === "preview") return setStatus("checked");
    setStatus("sending");
    try {
      const res = await fetch("/api/demo", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...data, website: raw.website, locale }) });
      setStatus(res.ok ? "sent" : "failed");
    } catch {
      setStatus("failed");
    }
  };

  const field = (name: keyof DemoRequest, opts: { type?: string; autoComplete?: string; optional?: boolean; wide?: boolean } = {}) => {
    const err = errors[name];
    const fid = `${id}-${name}`;
    const common = {
      id: fid,
      name,
      "aria-invalid": !!err,
      "aria-describedby": err ? `${fid}-e` : undefined,
      onChange: () => {
        if (err) setErrors((x) => ({ ...x, [name]: undefined }));
        if (status === "checked" || status === "failed") setStatus("idle");
      },
    };
    return (
      <div className={`field ${opts.wide ? "field--wide" : ""}`}>
        <label htmlFor={fid}>
          {c.fields[name]} {opts.optional && <span className="field__opt">({c.fields.optional})</span>}
        </label>
        {name === "message" ? <textarea rows={3} {...common} /> : <input type={opts.type ?? "text"} autoComplete={opts.autoComplete} required aria-required {...common} />}
        {err && (
          <p id={`${fid}-e`} className="field__error">
            {err === "email" ? c.errors.email : c.errors.required}
          </p>
        )}
      </div>
    );
  };

  const closed = mode === "closed";
  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={`${id}-t`}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      onClose={() => {
        if (status !== "sending") setStatus("idle");
        setErrors({});
      }}
    >
      <div className="dialog__panel">
        <form method="dialog" className="dialog__close">
          <button type="submit" className="icon-btn" aria-label={closeLabel}>
            <Icon name="close" />
          </button>
        </form>
        <Mark size={36} className="dialog__mark" />

        {closed ? (
          <>
            <h2 id={`${id}-t`}>{c.closed.title}</h2>
            <p className="dialog__text">{c.closed.text}</p>
            <h3 className="dialog__sub">{c.closed.expectTitle}</h3>
            <ul className="checks">
              {c.closed.expect.map((x) => (
                <li key={x}>
                  <Icon name="check" size={18} /> {x}
                </li>
              ))}
            </ul>
            <p className="dialog__text">{c.closed.prepare}</p>
            <a className="btn btn--ghost btn--md" href="#demo" onClick={(e) => e.currentTarget.closest("dialog")?.close()}>
              {demoLink}
            </a>
          </>
        ) : status === "sent" ? (
          <div role="status">
            <h2 id={`${id}-t`}>{c.success.title}</h2>
            <p className="dialog__text">{c.success.text}</p>
          </div>
        ) : (
          <>
            <h2 id={`${id}-t`}>{c.title}</h2>
            <p className="dialog__text">{c.text}</p>
            {mode === "preview" && (
              <p className="notice">
                <strong>{c.preview.badge}</strong> {c.preview.text}
              </p>
            )}
            <form className="form" noValidate onSubmit={submit}>
              {field("firstName", { autoComplete: "given-name" })}
              {field("lastName", { autoComplete: "family-name" })}
              {field("company", { autoComplete: "organization", wide: true })}
              {field("email", { type: "email", autoComplete: "email", wide: true })}
              {field("message", { optional: true, wide: true })}
              <div className="form__trap" aria-hidden="true">
                <input name="website" tabIndex={-1} autoComplete="off" aria-label="Website" />
              </div>
              <div className="form__foot field--wide">
                <button type="submit" className="btn btn--primary btn--md" disabled={status === "sending"}>
                  {status === "sending" ? c.sending : mode === "preview" ? c.preview.submit : c.submit}
                </button>
                <p className="form__status" role="status">
                  {Object.values(errors).some(Boolean) ? c.errors.summary : status === "checked" ? c.preview.result : status === "failed" ? c.failure : c.privacy}
                </p>
              </div>
            </form>
          </>
        )}
      </div>
    </dialog>
  );
}
