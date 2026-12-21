// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

const { Select } = UI;

const { Search, Check, X, User, Home, Clock, Edit, Filter, ArrowRight, AlertCircle } = Icons;

const SECTIONS = [
  {
    id: "sign-up",
    title: "Create your account",
    intro: "You need an account so your task list belongs to you and nobody else.",
    steps: [
      "Open Sign up and enter your email address.",
      "Choose a password. It cannot be empty.",
      "Select Create account. You land on your task list, which starts empty.",
      "If the email is already registered, sign-up is refused and no second account is made. Log in instead.",
    ],
    action: { label: "Go to sign up", route: "sign-up" },
  },
  {
    id: "log-in",
    title: "Log in and log out",
    intro: "Log in with the same email and password. Log out when you are done on a shared device.",
    steps: [
      "Open Log in, enter your email and password, then select Log in.",
      "If either one is wrong, you see one general message. It never says which of the two was wrong.",
      "Choose Log out from the app menu to end your session. Opening the task list afterwards sends you back to Log in.",
      "If you stay inactive for too long, your session expires. Log in again to see your tasks.",
    ],
    action: { label: "Go to log in", route: "log-in" },
  },
  {
    id: "add",
    title: "Add a task",
    intro: "A task needs a title. Notes and a due date are optional.",
    steps: [
      "On your task list, select Add task.",
      "Type a title. Without one, the task is not saved and the form asks for a title.",
      "Add notes or pick a due date if you want them. Leave them blank if you do not.",
      "Select Save task. It appears in your list as not done.",
    ],
    action: { label: "Open the task editor", route: "task-editor" },
  },
  {
    id: "manage",
    title: "Edit, finish or delete a task",
    intro: "Everything you do to a task happens from your list.",
    steps: [
      "Edit: open a task, change the title, notes or due date, then select Save changes. Clear the due date to remove it. A task cannot be saved with an empty title.",
      "Finish: tick a task to mark it done. Done tasks are crossed out and labelled Done. Untick it to mark it not done again.",
      "Delete: choose Delete on a task, then confirm. The task is removed for good. Cancel at the prompt and nothing changes.",
    ],
    action: { label: "Open your task list", route: "tasks" },
  },
  {
    id: "filter-sort",
    title: "Filter and sort your list",
    intro: "Show only what matters, and see what is due soonest.",
    steps: [
      "Filter by status: All, Not done or Done. Choosing All shows every task again.",
      "Sort by due date, earliest first or latest first.",
      "Tasks with no due date stay together at the end, in either direction.",
      "Your filter stays on when you change the sort. The sort applies inside the filtered results.",
    ],
    action: null,
  },
  {
    id: "devices",
    title: "Phone or computer",
    intro: "The app is a website. It works in a current desktop or mobile browser.",
    steps: [
      "Sign up, log in and manage tasks on either one. Nothing needs sideways scrolling.",
      "On a narrow screen the layout stacks into one column and controls are sized for a thumb.",
      "There is no offline mode. You need a connection, and all traffic is sent over HTTPS.",
    ],
    action: null,
  },
  {
    id: "private",
    title: "Your list is private",
    intro: "Each list belongs to one person. This version has no sharing at all.",
    steps: [
      "You see only tasks you created. Other people's tasks never show up in your list.",
      "A task has no share button and no assign option, and neither does the list.",
      "If someone else's task address is opened from your account, the request is refused and their task stays as it was.",
    ],
    action: null,
  },
  {
    id: "sensitive",
    title: "What to keep out of tasks",
    intro: "This is a general-purpose to-do app. It was not built to hold operational data.",
    steps: [
      "Do not enter sensitive operational information in a title or in notes.",
      "That includes grid or network details, control-system information and customer consumption data.",
      'Write the reminder, not the detail. "Check the Thursday maintenance window" is fine. Switching steps or meter readings are not.',
      "Questions about what is allowed go to your organisation's security or compliance team.",
    ],
    action: null,
  },
];

const DEMO_TASKS = [
  { id: "t1", title: "Book boiler service", due: "2026-12-19", done: false },
  { id: "t2", title: "Send invoice to Halden Print", due: "2026-12-18", done: true },
  { id: "t3", title: "Renew passport photos", due: "2026-12-21", done: false },
  { id: "t4", title: "Read the lease renewal", due: null, done: false },
  { id: "t5", title: "Order printer toner", due: "2027-01-04", done: true },
  { id: "t6", title: "Plan the January team lunch", due: null, done: true },
];

const FILTERS = [
  { key: "all", label: "All" },
  { key: "open", label: "Not done" },
  { key: "done", label: "Done" },
];

function fmt(iso) {
  if (!iso) return "No due date";
  return new Date(iso + "T00:00:00").toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function FilterSortDemo() {
  const [tasks, setTasks] = React.useState(DEMO_TASKS);
  const [filter, setFilter] = React.useState("all");
  const [dir, setDir] = React.useState("asc");
  const line = "3px solid " + brand.primaryColor;

  const shown = tasks
    .filter((t) => filter === "all" || (filter === "done" ? t.done : !t.done))
    .sort((a, b) => {
      if (!a.due && !b.due) return 0;
      if (!a.due) return 1;
      if (!b.due) return -1;
      return dir === "asc" ? a.due.localeCompare(b.due) : b.due.localeCompare(a.due);
    });

  const seg = (active) => ({
    border: line,
    marginLeft: -3,
    backgroundColor: active ? brand.primaryColor : brand.backgroundColor,
    color: active ? brand.backgroundColor : brand.primaryColor,
    fontFamily: brand.fontBody,
  });

  return (
    <div
      className="mt-8"
      style={{
        border: line,
        boxShadow: "6px 6px 0 " + brand.primaryColor,
        backgroundColor: brand.backgroundColor,
      }}
    >
      <div
        className="flex flex-wrap items-end justify-between gap-4 p-4 sm:p-6"
        style={{ borderBottom: line }}
      >
        <div>
          <h3 className="text-2xl font-bold" style={{ fontFamily: brand.fontHeading }}>
            Try it on sample tasks
          </h3>
          <p className="mt-1 text-sm" style={{ color: brand.neutralColor }}>
            These six tasks are examples. Nothing here is saved.
          </p>
        </div>
        <div className="flex flex-wrap gap-4">
          <div role="group" aria-label="Filter by status" className="flex pl-[3px]">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                aria-pressed={filter === f.key}
                onClick={() => setFilter(f.key)}
                className="bs-btn min-h-[44px] px-4 text-sm font-bold uppercase tracking-wide"
                style={seg(filter === f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Sort by due date" className="flex pl-[3px]">
            {[
              { key: "asc", label: "Earliest first" },
              { key: "desc", label: "Latest first" },
            ].map((s) => (
              <button
                key={s.key}
                type="button"
                aria-pressed={dir === s.key}
                onClick={() => setDir(s.key)}
                className="bs-btn min-h-[44px] px-4 text-sm font-bold uppercase tracking-wide"
                style={seg(dir === s.key)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      {shown.length === 0 ? (
        <p className="p-6 text-sm" style={{ fontFamily: brand.fontBody }}>
          Nothing matches this filter. Choose All to see every task.
        </p>
      ) : (
        <ul aria-live="polite">
          {shown.map((t, i) => (
            <li
              key={t.id}
              className="bs-row flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 sm:px-6"
              style={{ borderTop: i === 0 ? "none" : "1px dashed " + brand.neutralColor }}
            >
              <label
                className="flex min-h-[44px] flex-1 cursor-pointer items-center gap-3"
                style={{ minWidth: 200 }}
              >
                <input
                  type="checkbox"
                  checked={t.done}
                  onChange={() =>
                    setTasks((p) => p.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))
                  }
                  className="bs-focus h-5 w-5 shrink-0"
                  style={{ accentColor: brand.primaryColor }}
                />
                <span
                  className="text-sm font-bold"
                  style={{
                    textDecoration: t.done ? "line-through" : "none",
                    color: t.done ? brand.neutralColor : brand.primaryColor,
                  }}
                >
                  {t.title}
                </span>
              </label>
              <span
                className="text-sm"
                style={{ fontVariantNumeric: "tabular-nums", color: brand.neutralColor }}
              >
                {fmt(t.due)}
              </span>
              <span
                className="inline-flex w-24 items-center gap-1 text-xs font-bold uppercase"
                style={{ border: "2px solid " + brand.primaryColor, padding: "2px 8px" }}
              >
                {t.done ? (
                  <Check size={12} aria-hidden="true" />
                ) : (
                  <Clock size={12} aria-hidden="true" />
                )}
                {t.done ? "Done" : "Not done"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Screen() {
  const navigate = useNavigate();
  const [q, setQ] = React.useState("");
  const [current, setCurrent] = React.useState("sign-up");
  const line = "3px solid " + brand.primaryColor;

  const term = q.trim().toLowerCase();
  const visible = SECTIONS.map((s, i) => ({ ...s, n: i + 1 })).filter(
    (s) =>
      !term || (s.title + " " + s.intro + " " + s.steps.join(" ")).toLowerCase().includes(term),
  );

  const jump = (id) => {
    setCurrent(id);
    const el = document.getElementById("guide-" + id);
    if (el) {
      const reduce =
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      el.focus({ preventScroll: true });
    }
  };

  const css = `
    .bs-focus:focus-visible, .bs-btn:focus-visible, .bs-input:focus-visible { outline: 3px solid ${brand.accentColor}; outline-offset: 3px; }
    .bs-btn { cursor: pointer; transition: transform 120ms ease, box-shadow 120ms ease, background-color 120ms ease; }
    .bs-btn:hover { transform: translate(-2px, -2px); }
    .bs-btn:active { transform: translate(0, 0); }
    .bs-lift:hover { box-shadow: 6px 6px 0 ${brand.primaryColor}; }
    .bs-lift:active { box-shadow: 0 0 0 ${brand.primaryColor}; transform: translate(4px, 4px); }
    .bs-sec { animation: bs-in 240ms ease-out both; scroll-margin-top: 24px; }
    .bs-sec:focus { outline: none; }
    .bs-sec:focus-visible { outline: 3px solid ${brand.accentColor}; outline-offset: 4px; }
    @keyframes bs-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
    @media (prefers-reduced-motion: reduce) { .bs-sec { animation: none; } .bs-btn, .bs-lift { transition: none; } .bs-btn:hover, .bs-lift:active { transform: none; } }
  `;

  return (
    <div
      className="mx-auto max-w-6xl space-y-12 p-4 sm:p-8"
      style={{ fontFamily: brand.fontBody, color: brand.primaryColor }}
    >
      <style>{css}</style>

      <header
        className="grid gap-8 lg:grid-cols-[1fr_320px] lg:items-end"
        style={{ borderBottom: line, paddingBottom: 32 }}
      >
        <div>
          <h1
            style={{
              fontFamily: brand.fontHeading,
              fontWeight: 700,
              fontSize: "clamp(48px, 11vw, 120px)",
              lineHeight: 0.92,
              letterSpacing: "-0.02em",
            }}
          >
            User guide
          </h1>
          <p className="mt-6 max-w-xl text-base" style={{ lineHeight: 1.6 }}>
            Eight short parts: signing up, logging in, managing tasks, filtering and sorting. Your
            list stays yours, and it is not the place for operational secrets.
          </p>
          <p data-notice="sensitive-info" className="mt-4 max-w-xl text-sm font-bold">
            Do not enter sensitive operational, grid or customer consumption information in tasks.
          </p>
        </div>
        <div className="space-y-4">
          <p
            className="text-sm font-bold uppercase tracking-wide"
            style={{ color: brand.neutralColor }}
          >
            About 4 minutes to read
          </p>
          <button
            type="button"
            onClick={() => navigate("tasks")}
            className="bs-btn bs-lift inline-flex min-h-[48px] w-full items-center justify-center gap-2 px-6 text-sm font-bold uppercase tracking-wide"
            style={{
              backgroundColor: brand.primaryColor,
              color: brand.backgroundColor,
              border: line,
            }}
          >
            <Home size={16} aria-hidden="true" /> Open your task list
          </button>
        </div>
      </header>

      <div
        role="note"
        aria-label="Privacy notice"
        className="flex gap-4 p-4 sm:p-6"
        style={{
          border: line,
          boxShadow: "6px 6px 0 " + brand.accentColor,
          backgroundColor: brand.backgroundColor,
        }}
      >
        <AlertCircle size={24} aria-hidden="true" className="mt-1 shrink-0" />
        <p className="text-sm" style={{ lineHeight: 1.6 }}>
          <strong>Keep sensitive operational information out of your tasks.</strong> That means grid
          details, control-system information and customer consumption data. This app is for
          everyday to-dos.{" "}
          <button
            type="button"
            onClick={() => {
              setQ("");
              setTimeout(() => jump("sensitive"), 0);
            }}
            className="bs-focus font-bold underline"
          >
            Read what to keep out
          </button>
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr] lg:gap-12">
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div>
            <label htmlFor="guide-search" className="text-sm font-bold uppercase tracking-wide">
              Search the guide
            </label>
            <div className="relative mt-2">
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
              />
              <input
                id="guide-search"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="delete, sort, share"
                className="bs-input min-h-[48px] w-full pl-10 pr-3 text-sm"
                style={{
                  border: line,
                  backgroundColor: brand.backgroundColor,
                  color: brand.primaryColor,
                  borderRadius: 0,
                  fontFamily: brand.fontBody,
                }}
              />
            </div>
          </div>
          <nav aria-label="Guide contents" className="mt-6">
            <h2 className="text-2xl font-bold" style={{ fontFamily: brand.fontHeading }}>
              Contents
            </h2>
            {visible.length === 0 ? (
              <p className="mt-3 text-sm" style={{ color: brand.neutralColor }}>
                No parts match.
              </p>
            ) : (
              <ol className="mt-3">
                {visible.map((s) => {
                  const on = current === s.id;
                  return (
                    <li key={s.id} style={{ borderTop: "1px dashed " + brand.neutralColor }}>
                      <button
                        type="button"
                        onClick={() => jump(s.id)}
                        aria-current={on ? "location" : undefined}
                        className="bs-focus flex min-h-[44px] w-full items-center gap-3 py-2 text-left text-sm"
                        style={{
                          fontWeight: on ? 700 : 400,
                          borderLeft: on
                            ? "6px solid " + brand.accentColor
                            : "6px solid transparent",
                          paddingLeft: 8,
                        }}
                      >
                        <span
                          style={{ fontVariantNumeric: "tabular-nums", color: brand.neutralColor }}
                        >
                          {String(s.n).padStart(2, "0")}
                        </span>
                        <span>{s.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
          </nav>
        </aside>

        <div className="space-y-10" aria-live="polite">
          {visible.length === 0 ? (
            <div
              className="p-8"
              style={{ border: line, boxShadow: "6px 6px 0 " + brand.primaryColor }}
            >
              <h2 className="text-3xl font-bold" style={{ fontFamily: brand.fontHeading }}>
                Nothing in the guide says "{q}"
              </h2>
              <p className="mt-3 max-w-md text-sm" style={{ lineHeight: 1.6 }}>
                Try a plainer word such as task, password, due date or private. Or clear the search
                and read from the top.
              </p>
              <button
                type="button"
                onClick={() => setQ("")}
                className="bs-btn bs-lift mt-6 inline-flex min-h-[44px] items-center gap-2 px-5 text-sm font-bold uppercase tracking-wide"
                style={{
                  border: line,
                  backgroundColor: brand.backgroundColor,
                  color: brand.primaryColor,
                }}
              >
                <X size={16} aria-hidden="true" /> Clear search
              </button>
            </div>
          ) : (
            visible.map((s) => (
              <section
                key={s.id}
                id={"guide-" + s.id}
                tabIndex={-1}
                aria-labelledby={"h-" + s.id}
                className="bs-sec p-5 sm:p-8"
                style={{
                  border: line,
                  boxShadow: "6px 6px 0 " + brand.primaryColor,
                  backgroundColor: brand.backgroundColor,
                }}
              >
                <div className="flex items-baseline gap-4">
                  <span
                    className="text-sm font-bold"
                    style={{ fontVariantNumeric: "tabular-nums", color: brand.neutralColor }}
                  >
                    {String(s.n).padStart(2, "0")}
                  </span>
                  <h2
                    id={"h-" + s.id}
                    className="text-3xl font-bold sm:text-4xl"
                    style={{ fontFamily: brand.fontHeading, lineHeight: 1.05 }}
                  >
                    {s.title}
                  </h2>
                </div>
                <p className="mt-4 max-w-xl text-base" style={{ lineHeight: 1.6 }}>
                  {s.intro}
                </p>
                <ol className="mt-6 max-w-2xl">
                  {s.steps.map((step, i) => (
                    <li
                      key={i}
                      className="flex gap-4 py-3 text-sm"
                      style={{ borderTop: "1px dashed " + brand.neutralColor, lineHeight: 1.6 }}
                    >
                      <span
                        className="w-6 shrink-0 font-bold"
                        style={{ fontVariantNumeric: "tabular-nums" }}
                      >
                        {i + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
                {s.id === "private" && (
                  <p
                    className="mt-4 inline-flex items-center gap-2 px-3 py-2 text-sm font-bold uppercase tracking-wide"
                    style={{ border: "2px solid " + brand.primaryColor }}
                  >
                    <User size={14} aria-hidden="true" /> One list. One owner. No sharing.
                  </p>
                )}
                {s.id === "filter-sort" && <FilterSortDemo />}
                {s.action && (
                  <button
                    type="button"
                    onClick={() => navigate(s.action.route)}
                    className="bs-btn bs-lift mt-6 inline-flex min-h-[44px] items-center gap-2 px-5 text-sm font-bold uppercase tracking-wide"
                    style={{
                      border: line,
                      backgroundColor: brand.backgroundColor,
                      color: brand.primaryColor,
                    }}
                  >
                    {s.action.label} <ArrowRight size={16} aria-hidden="true" />
                  </button>
                )}
              </section>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
