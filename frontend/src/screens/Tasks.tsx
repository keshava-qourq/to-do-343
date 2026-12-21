// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";
import { useNavigate as useRouterNavigate } from "react-router-dom";

import { api } from "@/api/client";
import { clearSessionToken, getSessionToken } from "@/lib/api";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

const { Plus, Check, X, Calendar, Trash, Edit, Filter, ArrowRight, AlertCircle } = Icons;

const pad = (n) => String(n).padStart(2, "0");
const NOW = new Date();
const TODAY = NOW.getFullYear() + "-" + pad(NOW.getMonth() + 1) + "-" + pad(NOW.getDate());
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const toDate = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const fmtDate = (s) => {
  const d = toDate(s);
  return DAYS[d.getDay()] + " " + d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear();
};
const dayDiff = (s) => Math.round((toDate(s) - toDate(TODAY)) / 86400000);
const relText = (s) => {
  const n = dayDiff(s);
  if (n === 0) return "Due today";
  if (n === 1) return "Due tomorrow";
  if (n > 1) return "In " + n + " days";
  return Math.abs(n) === 1 ? "1 day overdue" : Math.abs(n) + " days overdue";
};

function TaskList({ onLogout, onExpired }) {
  const navigate = useNavigate();
  const routerNavigate = useRouterNavigate();
  const { Plus, Edit, Trash, Check, AlertCircle, Calendar, X, ArrowRight } = Icons;
  const [tasks, setTasks] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(false);
  const [filter, setFilter] = React.useState("all");
  const [dir, setDir] = React.useState("asc");
  const [pending, setPending] = React.useState(null);
  const [message, setMessage] = React.useState("");
  const triggerRef = React.useRef(null);
  const cancelRef = React.useRef(null);
  const confirmRef = React.useRef(null);
  const headingRef = React.useRef(null);

  React.useEffect(() => {
    let live = true;
    api
      .GET("/tasks", { params: { query: { status: filter, order: dir } } })
      .then(({ data, error, response }) => {
        if (!live) return;
        if (response?.status === 401) {
          onExpired();
          return;
        }
        if (error || !data) setLoadError(true);
        else {
          setLoadError(false);
          setTasks(
            data.map((t) => ({ ...t, is_done: t.done, due_date: t.dueDate || t.due_date || "" })),
          );
        }
        setLoading(false);
      })
      .catch(() => {
        if (!live) return;
        setLoadError(true);
        setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [filter, dir]);
  React.useEffect(() => {
    if (pending && cancelRef.current) cancelRef.current.focus();
  }, [pending]);

  const ink = brand.primaryColor;
  const border = "3px solid " + ink;
  const open = tasks.filter((t) => !t.is_done).length;
  const done = tasks.length - open;
  const overdue = tasks.filter((t) => !t.is_done && t.due_date && t.due_date < TODAY).length;

  const filtered = tasks.filter(
    (t) => filter === "all" || (filter === "done" ? t.is_done : !t.is_done),
  );
  const shown = filtered;

  const toggle = async (t) => {
    const next = !t.is_done;
    const set = (value) =>
      setTasks((list) => list.map((x) => (x.id === t.id ? { ...x, is_done: value } : x)));
    set(next);
    setMessage(next ? '"' + t.title + '" marked done.' : '"' + t.title + '" is back on your list.');
    try {
      const { error, response } = await api.PATCH("/tasks/{task_id}", {
        params: { path: { task_id: t.id } },
        body: { is_done: next },
      });
      if (response?.status === 401) {
        onExpired();
        return;
      }
      if (error) throw new Error("update failed");
    } catch {
      set(t.is_done);
      setMessage('Could not update "' + t.title + '". Try again.');
    }
  };
  const askDelete = (t, e) => {
    triggerRef.current = e.currentTarget;
    setPending(t);
  };
  const closeDialog = (deleted) => {
    setPending(null);
    setTimeout(() => {
      const el = deleted ? headingRef.current : triggerRef.current;
      if (el && document.body.contains(el)) el.focus();
      else if (headingRef.current) headingRef.current.focus();
    }, 0);
  };
  const confirmDelete = async () => {
    const t = pending;
    try {
      const { error, response } = await api.DELETE("/tasks/{task_id}", {
        params: { path: { task_id: t.id } },
      });
      if (response?.status === 401) {
        onExpired();
        return;
      }
      if (error) throw new Error("delete failed");
      setTasks((list) => list.filter((x) => x.id !== t.id));
      setMessage('"' + t.title + '" deleted for good.');
      closeDialog(true);
    } catch {
      setMessage('Could not delete "' + t.title + '". Try again.');
      closeDialog(false);
    }
  };
  const onDialogKey = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeDialog(false);
    }
    if (e.key === "Tab") {
      const first = cancelRef.current,
        last = confirmRef.current;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const FILTERS = [
    { key: "all", label: "All", n: tasks.length },
    { key: "open", label: "Not done", n: open },
    { key: "done", label: "Done", n: done },
  ];

  const css = `
    .bs-root *:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
    .bs-btn { min-height: 44px; padding: 0 16px; border: 3px solid var(--ink); background: var(--paper); color: var(--ink); font-weight: 700; display: inline-flex; align-items: center; justify-content: center; gap: 8px; cursor: pointer; transition: transform 120ms, box-shadow 120ms, background-color 120ms, color 120ms; white-space: nowrap; }
    .bs-btn:hover { background: var(--ink); color: var(--paper); }
    .bs-btn:active { transform: translate(2px, 2px); }
    .bs-primary { background: var(--accent); color: var(--paper); border-color: var(--ink); box-shadow: 6px 6px 0 var(--ink); }
    .bs-primary:hover { background: var(--ink); color: var(--paper); }
    .bs-primary:active { box-shadow: 2px 2px 0 var(--ink); transform: translate(4px, 4px); }
    .bs-seg[aria-pressed="true"] { background: var(--ink); color: var(--paper); }
    .bs-row { display: grid; grid-template-columns: auto 1fr; gap: 16px; padding: 24px; align-items: start; animation: bs-in 220ms ease-out; }
    .bs-row + .bs-row { border-top: 1px dashed var(--ink); }
    .bs-due { grid-column: 2; } .bs-acts { grid-column: 2; display: flex; gap: 8px; flex-wrap: wrap; }
    @media (min-width: 768px) { .bs-row { grid-template-columns: auto 1fr 170px auto; align-items: center; } .bs-due { grid-column: auto; } .bs-acts { grid-column: auto; } }
    .bs-layout { display: grid; gap: 32px; grid-template-columns: 1fr; }
    @media (min-width: 1024px) { .bs-layout { grid-template-columns: 280px 1fr; } }
    .bs-skel { height: 20px; background: var(--ink); opacity: .12; animation: bs-pulse 1.2s ease-in-out infinite; }
    @keyframes bs-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
    @keyframes bs-pulse { 50% { opacity: .25; } }
    @keyframes bs-pop { from { opacity: 0; transform: translate(6px, 6px); } to { opacity: 1; transform: none; } }
    @media (prefers-reduced-motion: reduce) { .bs-root * { animation: none !important; transition: none !important; } }
  `;

  const box = {
    border: border,
    boxShadow: "6px 6px 0 " + ink,
    backgroundColor: brand.backgroundColor,
  };
  const mono = { fontVariantNumeric: "tabular-nums" };
  const label = {
    fontSize: 12,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    fontWeight: 700,
  };

  return (
    <div
      className="bs-root mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 sm:py-12"
      style={{
        fontFamily: brand.fontBody,
        color: ink,
        backgroundColor: brand.backgroundColor,
        "--ink": ink,
        "--paper": brand.backgroundColor,
        "--accent": brand.accentColor,
        fontSize: 15,
        lineHeight: 1.5,
      }}
    >
      <style>{css}</style>

      <header
        aria-hidden={pending ? "true" : undefined}
        className="flex flex-wrap items-end justify-between gap-6"
        style={{ borderBottom: border, paddingBottom: 24 }}
      >
        <div>
          <p style={{ ...label, ...mono, color: brand.neutralColor }}>{fmtDate(TODAY)}</p>
          <h1
            style={{
              fontFamily: brand.fontHeading,
              fontSize: "clamp(48px, 9vw, 96px)",
              lineHeight: 0.95,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              marginTop: 8,
            }}
          >
            Your tasks
          </h1>
        </div>
        <div className="flex flex-col items-start gap-3 sm:items-end">
          <div className="flex flex-wrap gap-3">
            <button type="button" className="bs-btn" onClick={onLogout}>
              Log out
            </button>
            <button
              type="button"
              className="bs-btn bs-primary"
              onClick={() => navigate("task-editor")}
            >
              <Plus size={18} aria-hidden="true" /> Add task
            </button>
          </div>
        </div>
      </header>

      <div
        className="bs-layout"
        style={{ marginTop: 40 }}
        aria-hidden={pending ? "true" : undefined}
      >
        <aside className="space-y-8" aria-label="Summary and controls">
          <section style={{ ...box, padding: 24 }} aria-labelledby="sum-h">
            <h2
              id="sum-h"
              style={{
                fontFamily: brand.fontHeading,
                fontSize: 28,
                fontWeight: 700,
                lineHeight: 1.1,
              }}
            >
              At a glance
            </h2>
            <dl style={{ marginTop: 16 }}>
              {[
                ["Not done", open],
                ["Done", done],
                ["Overdue", overdue],
              ].map(([k, v], i) => (
                <div
                  key={k}
                  className="flex items-baseline justify-between"
                  style={{ padding: "12px 0", borderTop: i ? "1px dashed " + ink : "none" }}
                >
                  <dt style={label}>{k}</dt>
                  <dd
                    style={{
                      ...mono,
                      fontFamily: brand.fontHeading,
                      fontSize: 44,
                      fontWeight: 700,
                      lineHeight: 1,
                    }}
                  >
                    {loading ? "-" : v}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
          <section aria-labelledby="priv-h" style={{ padding: "0 4px" }}>
            <h2 id="priv-h" style={{ ...label }}>
              Private by design
            </h2>
            <p style={{ marginTop: 8, color: brand.neutralColor, fontSize: 14 }}>
              Only you can see this list. Tasks can't be shared or assigned to anyone else.
            </p>
            <button
              type="button"
              className="bs-btn"
              style={{ marginTop: 16, width: "100%" }}
              onClick={() => navigate("user-guide")}
            >
              Read the user guide <ArrowRight size={16} aria-hidden="true" />
            </button>
          </section>
        </aside>

        <main aria-labelledby="list-h">
          <div
            className="flex flex-wrap items-end justify-between gap-4"
            style={{ marginBottom: 24 }}
          >
            <div>
              <h2
                id="list-h"
                ref={headingRef}
                tabIndex={-1}
                style={{
                  fontFamily: brand.fontHeading,
                  fontSize: 36,
                  fontWeight: 700,
                  lineHeight: 1.1,
                  outline: "none",
                }}
              >
                Task list
              </h2>
              <p style={{ ...mono, color: brand.neutralColor, fontSize: 13, marginTop: 4 }}>
                {loading ? "Loading your tasks" : "Showing " + shown.length + " of " + tasks.length}
              </p>
            </div>
            <div className="flex flex-wrap items-end gap-4">
              <div
                role="group"
                aria-label="Filter by status"
                className="flex"
                style={{ border: border }}
              >
                {FILTERS.map((f, i) => (
                  <button
                    key={f.key}
                    type="button"
                    aria-pressed={filter === f.key}
                    onClick={() => setFilter(f.key)}
                    className="bs-btn bs-seg"
                    style={{
                      border: "none",
                      borderLeft: i ? border : "none",
                      minWidth: 44,
                      padding: "0 12px",
                    }}
                  >
                    {f.label} <span style={mono}>{f.n}</span>
                  </button>
                ))}
              </div>
              <div>
                <label htmlFor="sort" style={{ ...label, display: "block", marginBottom: 4 }}>
                  Sort by due date
                </label>
                <select
                  id="sort"
                  value={dir}
                  onChange={(e) => setDir(e.target.value)}
                  style={{
                    minHeight: 44,
                    border: border,
                    background: brand.backgroundColor,
                    color: ink,
                    fontFamily: brand.fontBody,
                    fontWeight: 700,
                    padding: "0 12px",
                    borderRadius: 0,
                  }}
                >
                  <option value="asc">Earliest first</option>
                  <option value="desc">Latest first</option>
                </select>
              </div>
            </div>
          </div>

          <p
            role="status"
            aria-live="polite"
            style={{ minHeight: 24, marginBottom: 12, fontSize: 14, color: brand.neutralColor }}
          >
            {message ? (
              <span className="inline-flex items-center gap-2">
                <Check size={16} aria-hidden="true" /> {message}
              </span>
            ) : null}
          </p>

          <div style={box}>
            {loading ? (
              <div aria-busy="true" aria-label="Loading tasks">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="bs-row">
                    <div className="bs-skel" style={{ width: 28, height: 28 }} />
                    <div className="space-y-2">
                      <div className="bs-skel" style={{ width: "60%" }} />
                      <div className="bs-skel" style={{ width: "35%", height: 14 }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : loadError ? (
              <div style={{ padding: 48 }} role="alert">
                <p>Could not load your tasks. Try again.</p>
              </div>
            ) : tasks.length === 0 ? (
              <div style={{ padding: 48 }}>
                <h3
                  style={{
                    fontFamily: brand.fontHeading,
                    fontSize: 32,
                    fontWeight: 700,
                    lineHeight: 1.1,
                  }}
                >
                  A clean page.
                </h3>
                <p style={{ marginTop: 12, maxWidth: 440 }}>
                  You have no tasks yet. Start with one thing you need to do. A title is enough,
                  notes and a due date can wait.
                </p>
                <button
                  type="button"
                  className="bs-btn bs-primary"
                  style={{ marginTop: 24 }}
                  onClick={() => navigate("task-editor")}
                >
                  <Plus size={18} aria-hidden="true" /> Create your first task
                </button>
              </div>
            ) : shown.length === 0 ? (
              <div style={{ padding: 48 }}>
                <h3
                  style={{
                    fontFamily: brand.fontHeading,
                    fontSize: 32,
                    fontWeight: 700,
                    lineHeight: 1.1,
                  }}
                >
                  {filter === "done" ? "Nothing finished yet." : "Everything is done."}
                </h3>
                <p style={{ marginTop: 12, maxWidth: 440 }}>
                  {filter === "done"
                    ? "Tick a task off and it will show up here."
                    : "No task is waiting on you. Add another, or look back at what you finished."}
                </p>
                <button
                  type="button"
                  className="bs-btn"
                  style={{ marginTop: 24 }}
                  onClick={() => setFilter("all")}
                >
                  Show all tasks
                </button>
              </div>
            ) : (
              <ul>
                {shown.map((t) => {
                  const late = !t.is_done && t.due_date && t.due_date < TODAY;
                  return (
                    <li key={t.id} className="bs-row">
                      <label
                        className="inline-flex items-center justify-center"
                        style={{ width: 44, height: 44, cursor: "pointer" }}
                      >
                        <input
                          type="checkbox"
                          checked={t.is_done}
                          onChange={() => toggle(t)}
                          aria-label={(t.is_done ? "Mark not done: " : "Mark done: ") + t.title}
                          style={{ width: 28, height: 28, accentColor: ink, cursor: "pointer" }}
                        />
                      </label>
                      <div style={{ minWidth: 0 }}>
                        <p
                          className="flex flex-wrap items-center gap-2"
                          style={{
                            fontWeight: 700,
                            fontSize: 17,
                            textDecoration: t.is_done ? "line-through" : "none",
                            color: t.is_done ? brand.neutralColor : ink,
                          }}
                        >
                          {t.title}
                          {t.is_done ? (
                            <span
                              className="inline-flex items-center gap-1"
                              style={{
                                ...label,
                                fontSize: 11,
                                border: "2px solid " + ink,
                                padding: "0 6px",
                                textDecoration: "none",
                              }}
                            >
                              <Check size={12} aria-hidden="true" /> Done
                            </span>
                          ) : (
                            <span
                              style={{
                                ...label,
                                fontSize: 11,
                                border: "2px solid " + ink,
                                padding: "0 6px",
                                textDecoration: "none",
                              }}
                            >
                              Not done
                            </span>
                          )}
                        </p>
                        {t.notes ? (
                          <p style={{ color: brand.neutralColor, fontSize: 14, marginTop: 4 }}>
                            {t.notes}
                          </p>
                        ) : null}
                      </div>
                      <div className="bs-due" style={mono}>
                        {t.due_date ? (
                          <>
                            <p
                              className="inline-flex items-center gap-2"
                              style={{ fontWeight: 700 }}
                            >
                              <Calendar size={16} aria-hidden="true" /> {fmtDate(t.due_date)}
                            </p>
                            <p
                              className="flex items-center gap-1"
                              style={{
                                fontSize: 13,
                                color: late ? ink : brand.neutralColor,
                                fontWeight: late ? 700 : 400,
                                textDecoration: late ? "underline" : "none",
                                textUnderlineOffset: 3,
                              }}
                            >
                              {late ? <AlertCircle size={14} aria-hidden="true" /> : null}
                              {t.is_done ? "Finished" : relText(t.due_date)}
                            </p>
                          </>
                        ) : (
                          <p style={{ color: brand.neutralColor, fontSize: 13 }}>No due date</p>
                        )}
                      </div>
                      <div className="bs-acts">
                        <button
                          type="button"
                          className="bs-btn"
                          onClick={() => routerNavigate("/task-editor", { state: { task: t } })}
                          aria-label={"Edit " + t.title}
                        >
                          <Edit size={16} aria-hidden="true" /> Edit
                        </button>
                        <button
                          type="button"
                          className="bs-btn"
                          onClick={(e) => askDelete(t, e)}
                          aria-label={"Delete " + t.title}
                        >
                          <Trash size={16} aria-hidden="true" /> Delete
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <p style={{ marginTop: 24, fontSize: 13, color: brand.neutralColor }}>
            Tasks without a due date always sit at the end. For your security you will be asked to
            log in again after a period of inactivity.
          </p>
        </main>
      </div>

      {pending ? (
        <div
          className="fixed inset-0 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(10,10,10,0.55)", zIndex: 50 }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="del-h"
            aria-describedby="del-d"
            onKeyDown={onDialogKey}
            style={{
              ...box,
              padding: 32,
              maxWidth: 480,
              width: "100%",
              animation: "bs-pop 160ms ease-out",
            }}
          >
            <h2
              id="del-h"
              style={{
                fontFamily: brand.fontHeading,
                fontSize: 32,
                fontWeight: 700,
                lineHeight: 1.1,
              }}
            >
              Delete this task?
            </h2>
            <p id="del-d" style={{ marginTop: 12 }}>
              "{pending.title}" will be removed for good. This can't be undone.
            </p>
            <div className="flex flex-wrap gap-3" style={{ marginTop: 24 }}>
              <button
                type="button"
                ref={cancelRef}
                className="bs-btn"
                onClick={() => closeDialog(false)}
              >
                <X size={16} aria-hidden="true" /> Keep task
              </button>
              <button
                type="button"
                ref={confirmRef}
                className="bs-btn"
                style={{ background: ink, color: brand.backgroundColor }}
                onClick={confirmDelete}
              >
                <Trash size={16} aria-hidden="true" /> Delete task
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function Screen() {
  const navigate = useNavigate();
  const [state, setState] = React.useState(getSessionToken() ? "checking" : "out");

  React.useEffect(() => {
    if (state === "out") {
      navigate("log-in");
      return undefined;
    }
    if (state !== "checking") return undefined;
    let live = true;
    api
      .GET("/auth/me")
      .then(({ data }) => {
        if (!live) return;
        if (data) setState("in");
        else {
          clearSessionToken();
          setState("out");
        }
      })
      .catch(() => {
        if (!live) return;
        clearSessionToken();
        setState("out");
      });
    return () => {
      live = false;
    };
    // navigate is a new function on every render; the effect only reacts to the session state
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const logout = async () => {
    try {
      await api.POST("/auth/logout");
    } catch {
      // the local session ends regardless
    }
    clearSessionToken();
    setState("out");
  };

  if (state !== "in") return null;
  const expired = () => {
    clearSessionToken();
    setState("out");
  };
  return <TaskList onLogout={logout} onExpired={expired} />;
}
