// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";

import { api } from "@/api/client";
import { setSessionToken } from "@/lib/api";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

const PRODUCT = "To-do";
const SCREEN = "Sign up";
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const EMAIL_RE = /^\S+@\S+\.\S+$/;

export default function Screen() {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [errors, setErrors] = React.useState({});
  const [busy, setBusy] = React.useState(false);
  const thick = `3px solid ${brand.primaryColor}`;
  const hard = `8px 8px 0 ${brand.primaryColor}`;
  const field = {
    border: thick,
    borderRadius: brand.radius,
    height: 48,
    backgroundColor: "transparent",
    fontFamily: MONO,
  };

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!EMAIL_RE.test(email.trim())) next.email = "Enter a valid email address.";
    if (!password) next.password = "Enter a password.";
    setErrors(next);
    if (next.email || next.password) return;
    setBusy(true);
    try {
      const { data, error, response } = await api.POST("/auth/signup", {
        body: { email: email.trim(), password },
      });
      if (data) {
        setSessionToken(data.token);
        navigate("tasks");
      } else if (response?.status === 409) {
        setErrors({ email: "An account with this email already exists. Log in instead." });
      } else if (response?.status === 422) {
        const out = {};
        for (const d of error?.detail ?? []) {
          const key = d.loc?.includes("password")
            ? "password"
            : d.loc?.includes("email")
              ? "email"
              : "form";
          out[key] =
            key === "email"
              ? "Enter a valid email address."
              : key === "password"
                ? "Enter a password."
                : d.msg;
        }
        setErrors(out);
      } else {
        setErrors({ form: "Sign-up failed. Please try again." });
      }
    } catch {
      setErrors({ form: "Sign-up failed. Please try again." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="flex min-h-screen flex-col px-4 py-6 sm:px-12 sm:py-8"
      style={{ color: brand.primaryColor, fontFamily: brand.fontBody }}
    >
      <header
        className="flex flex-wrap items-center justify-between gap-2 pb-4"
        style={{ borderBottom: thick, fontFamily: MONO }}
      >
        <p className="text-sm font-bold uppercase tracking-[0.25em]">{PRODUCT}</p>
        <p className="text-xs uppercase">Vol. 01 — Issue 10 — 2026</p>
      </header>

      <div className="grid flex-1 grid-cols-1 items-center gap-8 py-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-14 md:py-10">
        <h1
          className="break-words text-[48px] font-bold md:text-[88px] lg:text-[120px] leading-[0.85] tracking-tight"
          style={{ fontFamily: brand.fontHeading }}
        >
          {SCREEN}
          <span style={{ color: brand.accentColor }}>.</span>
        </h1>

        <main
          className="min-w-0 p-4 sm:p-8"
          style={{
            border: thick,
            boxShadow: hard,
            borderRadius: brand.radius,
            backgroundColor: brand.backgroundColor,
          }}
        >
          <form className="space-y-6" noValidate onSubmit={submit}>
            <div className="space-y-2">
              <label
                htmlFor="ed-email"
                className="block text-xs font-bold uppercase tracking-[0.2em]"
                style={{ fontFamily: MONO }}
              >
                01 / Email
              </label>
              <input
                id="ed-email"
                type="email"
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 text-sm outline-none"
                style={field}
              />
              {errors.email ? (
                <p role="alert" className="text-xs font-bold" style={{ fontFamily: MONO }}>
                  {errors.email}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <label
                htmlFor="ed-password"
                className="block text-xs font-bold uppercase tracking-[0.2em]"
                style={{ fontFamily: MONO }}
              >
                02 / Password
              </label>
              <input
                id="ed-password"
                type="password"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.password)}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 text-sm outline-none"
                style={field}
              />
              {errors.password ? (
                <p role="alert" className="text-xs font-bold" style={{ fontFamily: MONO }}>
                  {errors.password}
                </p>
              ) : null}
            </div>
            {errors.form ? (
              <p role="alert" className="text-xs font-bold" style={{ fontFamily: MONO }}>
                {errors.form}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={busy}
              className="h-14 w-full text-sm font-bold uppercase tracking-[0.25em] transition-transform active:translate-x-1 active:translate-y-1"
              style={{
                backgroundColor: brand.primaryColor,
                color: brand.backgroundColor,
                border: thick,
                borderRadius: brand.radius,
                boxShadow: `4px 4px 0 ${brand.accentColor}`,
                fontFamily: MONO,
              }}
            >
              Enter →
            </button>
          </form>
          <p className="mt-6 text-xs uppercase" style={{ fontFamily: MONO }}>
            Have an account?{" "}
            <button
              type="button"
              onClick={() => navigate("log-in")}
              className="font-bold underline underline-offset-4"
            >
              Log in
            </button>
          </p>
        </main>
      </div>

      <footer
        className="flex justify-between pt-3 text-xs uppercase"
        style={{ borderTop: thick, fontFamily: MONO }}
      >
        <span>© {PRODUCT}</span>
        <span>Privacy · Terms · Help</span>
      </footer>
    </div>
  );
}
