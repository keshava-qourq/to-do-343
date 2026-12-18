// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

const { Check } = Icons;

const REGISTERED = [
  "mira.lindqvist@example.com",
  "tomas.herrera@example.com",
  "ayesha.rahman@example.com",
];
const FACTS = [
  "Your list is private. Only you can see it.",
  "Passwords are stored hashed. Pages load over HTTPS only.",
  "Sessions end after a period of inactivity.",
];
const TODAY = "FRI 18 DEC 2026";

export default function Screen() {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [show, setShow] = React.useState(false);
  const [errors, setErrors] = React.useState({});
  const [formError, setFormError] = React.useState(false);
  const [status, setStatus] = React.useState("idle"); // idle | loading | done
  const [notice, setNotice] = React.useState("expired"); // expired | null
  const alertRef = React.useRef(null);
  const emailRef = React.useRef(null);

  const ink = brand.primaryColor;
  const paper = brand.backgroundColor;
  const accent = brand.accentColor;
  const quiet = brand.neutralColor;
  const mono = brand.fontBody;
  const serif = brand.fontHeading;
  const border = "3px solid " + ink;

  React.useEffect(() => {
    if (status !== "loading") return undefined;
    const t = setTimeout(() => {
      const ok = REGISTERED.includes(email.trim().toLowerCase()) && password.length >= 8;
      if (ok) {
        setStatus("done");
      } else {
        setStatus("idle");
        setFormError(true);
      }
    }, 900);
    return () => clearTimeout(t);
  }, [status]);

  React.useEffect(() => {
    if (status !== "done") return undefined;
    const t = setTimeout(() => navigate("tasks"), 1400);
    return () => clearTimeout(t);
  }, [status]);

  React.useEffect(() => {
    if (formError && alertRef.current) alertRef.current.focus();
  }, [formError]);

  const submit = (e) => {
    e.preventDefault();
    if (status === "loading") return;
    const next = {};
    if (!email.trim()) next.email = "Enter the email address you signed up with.";
    else if (!/^\S+@\S+\.\S+$/.test(email.trim()))
      next.email = "That doesn't look like an email address. Check for a missing @ or domain.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    setFormError(false);
    if (Object.keys(next).length) {
      if (next.email && emailRef.current) emailRef.current.focus();
      return;
    }
    setNotice(null);
    setStatus("loading");
  };

  const fieldStyle = (bad) => ({
    border: border,
    backgroundColor: paper,
    color: ink,
    fontFamily: mono,
    borderRadius: 0,
    minHeight: 48,
    boxShadow: bad ? "4px 4px 0 " + ink : "none",
  });

  return (
    <div
      className="min-h-screen w-full"
      style={{ backgroundColor: paper, color: ink, fontFamily: mono }}
    >
      <style>{`
        .bs-f:focus-visible { outline: 3px solid ${accent}; outline-offset: 3px; }
        .bs-btn { transition: transform 120ms ease, box-shadow 120ms ease, background-color 120ms ease; }
        .bs-btn:not(:disabled):hover { transform: translate(-2px,-2px); box-shadow: 8px 8px 0 ${accent}; }
        .bs-btn:not(:disabled):active { transform: translate(4px,4px); box-shadow: 0 0 0 ${accent}; }
        .bs-link { text-decoration: underline; text-underline-offset: 4px; text-decoration-thickness: 2px; }
        .bs-link:hover { color: ${accent}; }
        @keyframes bs-in { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: none; } }
        @keyframes bs-bar { from { transform: translateX(-100%); } to { transform: translateX(250%); } }
        .bs-enter { animation: bs-in 200ms ease-out; }
        .bs-bar { animation: bs-bar 1s linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .bs-enter, .bs-bar { animation: none; }
          .bs-btn { transition: none; }
          .bs-btn:not(:disabled):hover, .bs-btn:not(:disabled):active { transform: none; }
        }
      `}</style>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
        <div className="flex items-end justify-between gap-4 pb-3" style={{ borderBottom: border }}>
          <span
            className="text-3xl leading-none sm:text-4xl"
            style={{ fontFamily: serif, fontWeight: 700 }}
          >
            To-do
          </span>
          <span
            className="text-xs tracking-widest sm:text-sm"
            style={{ fontVariantNumeric: "tabular-nums", color: quiet }}
          >
            {TODAY}
          </span>
        </div>
        <div style={{ borderBottom: "1px dashed " + ink, marginTop: 4 }} />

        <main className="grid gap-12 py-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-16">
          <section aria-labelledby="login-title" className="flex flex-col justify-between gap-10">
            <div>
              <h1
                id="login-title"
                className="leading-none"
                style={{
                  fontFamily: serif,
                  fontWeight: 800,
                  fontSize: "clamp(64px, 12vw, 148px)",
                  letterSpacing: "-0.02em",
                }}
              >
                Log in
              </h1>
              <div
                style={{ height: 8, width: 96, backgroundColor: accent, marginTop: 24 }}
                aria-hidden="true"
              />
              <p className="mt-6 max-w-md text-base leading-relaxed" style={{ color: quiet }}>
                Pick up your list where you left it. Tasks, notes and due dates, kept for one
                reader.
              </p>
            </div>
            <ul
              className="max-w-md space-y-3 text-sm leading-relaxed"
              style={{ borderTop: "1px dashed " + ink, paddingTop: 24 }}
            >
              {FACTS.map((f) => (
                <li key={f} className="flex items-start gap-3">
                  <span className="mt-0.5 shrink-0">
                    <Icons.Check size={16} aria-hidden="true" />
                  </span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-label="Log in form"
            style={{ border: border, boxShadow: "8px 8px 0 " + ink, backgroundColor: paper }}
          >
            {notice === "expired" && status === "idle" ? (
              <div
                className="bs-enter flex items-start gap-3 p-4"
                role="status"
                style={{ borderBottom: "3px dashed " + ink }}
              >
                <span className="mt-0.5 shrink-0">
                  <Icons.Clock size={18} aria-hidden="true" />
                </span>
                <p className="flex-1 text-sm leading-relaxed">
                  <strong>Your session ended.</strong> You were inactive for too long, so we signed
                  you out. Log in to see your tasks again.
                </p>
                <button
                  type="button"
                  className="bs-f -m-2 flex h-11 w-11 shrink-0 items-center justify-center"
                  aria-label="Dismiss session notice"
                  onClick={() => setNotice(null)}
                  style={{ borderRadius: 0 }}
                >
                  <Icons.X size={16} aria-hidden="true" />
                </button>
              </div>
            ) : null}

            {status === "done" ? (
              <div className="bs-enter p-6 sm:p-8" role="status">
                <div className="flex items-center gap-3" style={{ color: accent }}>
                  <Icons.CheckCircle size={24} aria-hidden="true" />
                  <h2 className="text-3xl" style={{ fontFamily: serif, fontWeight: 700 }}>
                    You are in.
                  </h2>
                </div>
                <p className="mt-4 text-sm leading-relaxed" style={{ overflowWrap: "anywhere" }}>
                  Signed in as <strong>{email.trim()}</strong>. Opening your task list.
                </p>
                <div
                  className="mt-6 overflow-hidden"
                  style={{ height: 6, border: "2px solid " + ink }}
                  aria-hidden="true"
                >
                  <div className="bs-bar h-full w-1/3" style={{ backgroundColor: accent }} />
                </div>
                <button
                  type="button"
                  className="bs-f bs-btn mt-6 flex min-h-12 w-full items-center justify-center gap-2 px-6 text-sm font-bold tracking-widest"
                  onClick={() => navigate("tasks")}
                  style={{ backgroundColor: ink, color: paper, border: border, borderRadius: 0 }}
                >
                  OPEN TASK LIST <Icons.ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            ) : (
              <form
                onSubmit={submit}
                noValidate
                className="p-6 sm:p-8"
                aria-busy={status === "loading"}
              >
                <h2 className="text-3xl" style={{ fontFamily: serif, fontWeight: 700 }}>
                  Your account
                </h2>
                <p className="mt-2 text-sm" style={{ color: quiet }}>
                  Email and password. Nothing else to remember.
                </p>

                {formError ? (
                  <div
                    ref={alertRef}
                    tabIndex={-1}
                    role="alert"
                    className="bs-enter bs-f mt-6 flex items-start gap-3 p-4 text-sm leading-relaxed"
                    style={{ backgroundColor: ink, color: paper }}
                  >
                    <span className="mt-0.5 shrink-0">
                      <Icons.AlertCircle size={18} aria-hidden="true" />
                    </span>
                    <p>
                      <strong>We could not log you in.</strong> The email or password is not right.
                      Check both and try again. What you typed is still here.
                    </p>
                  </div>
                ) : null}

                <div className="mt-6 space-y-6">
                  <div>
                    <label
                      htmlFor="login-email"
                      className="mb-2 block text-xs font-bold tracking-widest"
                    >
                      EMAIL
                    </label>
                    <input
                      id="login-email"
                      ref={emailRef}
                      type="email"
                      autoComplete="username"
                      inputMode="email"
                      value={email}
                      disabled={status === "loading"}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setErrors({ ...errors, email: "" });
                      }}
                      aria-invalid={errors.email ? "true" : "false"}
                      aria-describedby={errors.email ? "login-email-err" : undefined}
                      className="bs-f w-full px-3 text-base"
                      style={fieldStyle(errors.email)}
                    />
                    {errors.email ? (
                      <p
                        id="login-email-err"
                        role="alert"
                        className="bs-enter mt-2 flex items-start gap-2 text-sm font-bold"
                      >
                        <Icons.AlertCircle
                          size={16}
                          className="mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        {errors.email}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="mb-2 block text-xs font-bold tracking-widest"
                    >
                      PASSWORD
                    </label>
                    <div className="flex">
                      <input
                        id="login-password"
                        type={show ? "text" : "password"}
                        autoComplete="current-password"
                        value={password}
                        disabled={status === "loading"}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setErrors({ ...errors, password: "" });
                        }}
                        aria-invalid={errors.password ? "true" : "false"}
                        aria-describedby={errors.password ? "login-password-err" : undefined}
                        className="bs-f min-w-0 flex-1 px-3 text-base"
                        style={fieldStyle(errors.password)}
                      />
                      <button
                        type="button"
                        className="bs-f w-20 shrink-0 text-xs font-bold tracking-widest"
                        aria-pressed={show}
                        aria-label={show ? "Hide password" : "Show password"}
                        onClick={() => setShow(!show)}
                        style={{
                          border: border,
                          borderLeft: "none",
                          backgroundColor: paper,
                          color: ink,
                          borderRadius: 0,
                          minHeight: 48,
                        }}
                      >
                        {show ? "HIDE" : "SHOW"}
                      </button>
                    </div>
                    {errors.password ? (
                      <p
                        id="login-password-err"
                        role="alert"
                        className="bs-enter mt-2 flex items-start gap-2 text-sm font-bold"
                      >
                        <Icons.AlertCircle
                          size={16}
                          className="mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        {errors.password}
                      </p>
                    ) : null}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="bs-f bs-btn mt-8 flex min-h-12 w-full items-center justify-center gap-2 px-6 text-sm font-bold tracking-widest disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: ink,
                    color: paper,
                    border: border,
                    borderRadius: 0,
                    boxShadow: "6px 6px 0 " + accent,
                    opacity: status === "loading" ? 0.85 : 1,
                  }}
                >
                  {status === "loading" ? "CHECKING YOUR DETAILS" : "LOG IN"}
                  {status === "loading" ? null : <Icons.ArrowRight size={16} aria-hidden="true" />}
                </button>
                {status === "loading" ? (
                  <div
                    className="mt-4 overflow-hidden"
                    style={{ height: 6, border: "2px solid " + ink }}
                    aria-hidden="true"
                  >
                    <div className="bs-bar h-full w-1/3" style={{ backgroundColor: accent }} />
                  </div>
                ) : null}

                <div
                  className="mt-8 flex flex-col gap-3 pt-6 text-sm sm:flex-row sm:items-center sm:justify-between"
                  style={{ borderTop: "1px dashed " + ink }}
                >
                  <p>
                    New here?{" "}
                    <button
                      type="button"
                      className="bs-f bs-link inline-flex min-h-11 items-center font-bold"
                      onClick={() => navigate("sign-up")}
                    >
                      Create an account
                    </button>
                  </p>
                  <button
                    type="button"
                    className="bs-f bs-link inline-flex min-h-11 items-center"
                    onClick={() => navigate("user-guide")}
                    style={{ color: quiet }}
                  >
                    Read the user guide
                  </button>
                </div>
              </form>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
