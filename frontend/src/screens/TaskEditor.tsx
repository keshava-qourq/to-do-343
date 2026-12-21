// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";
import { useLocation, useNavigate as useRouterNavigate } from "react-router-dom";

import { api } from "@/api/client";
import { clearSessionToken } from "@/lib/api";
import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

const { Button, Input, Textarea, Label } = UI;

const { Plus, Check, X, Calendar, Clock, Edit, ArrowLeft, AlertCircle, CheckCircle } = Icons;

const TODAY = "2026-12-18";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const INITIAL_TASKS = [
  {
    id: "tsk_0001",
    title: "Renew car registration",
    notes: "Bring the insurance certificate. The office closes at 16:00.",
    due_date: "2026-12-21",
    is_done: false,
    created_at: "2026-12-02",
    updated_at: "2026-12-14",
  },
  {
    id: "tsk_0002",
    title: "Send year-end timesheet",
    notes: "Include the two half-days in November.",
    due_date: "2026-12-19",
    is_done: false,
    created_at: "2026-12-09",
    updated_at: "2026-12-09",
  },
  {
    id: "tsk_0003",
    title: "Pick up parcel from locker",
    notes: "",
    due_date: "2026-12-17",
    is_done: true,
    created_at: "2026-12-12",
    updated_at: "2026-12-17",
  },
  {
    id: "tsk_0004",
    title: "Call Mum about Christmas plans",
    notes: "Ask who is bringing dessert.",
    due_date: "2026-12-23",
    is_done: false,
    created_at: "2026-12-15",
    updated_at: "2026-12-15",
  },
  {
    id: "tsk_0005",
    title: "Draft talk outline for the January meetup",
    notes: "Three sections, twenty minutes. Start from last year's slides.",
    due_date: "2027-01-08",
    is_done: false,
    created_at: "2026-11-28",
    updated_at: "2026-12-10",
  },
  {
    id: "tsk_0006",
    title: "Book dentist for January",
    notes: "",
    due_date: null,
    is_done: false,
    created_at: "2026-12-16",
    updated_at: "2026-12-16",
  },
];

function fmt(iso) {
  if (!iso) return "No due date";
  const [y, m, d] = iso.split("-");
  return d + " " + MONTHS[Number(m) - 1] + " " + y;
}

function byDue(a, b) {
  if (!a.due_date && !b.due_date) return 0;
  if (!a.due_date) return 1;
  if (!b.due_date) return -1;
  return a.due_date < b.due_date ? -1 : a.due_date > b.due_date ? 1 : 0;
}

const EMPTY_FORM = { title: "", notes: "", due: "" };

export default function Screen() {
  const navigate = useNavigate();
  const { Button, Input, Textarea, Label } = UI;
  const { ArrowLeft, Plus, Check, X, AlertCircle, CheckCircle, Calendar, Clock } = Icons;

  const routerNavigate = useRouterNavigate();
  // The task list sends the task to edit along with the navigation.
  const incoming = useLocation().state?.task ?? null;
  const [tasks, setTasks] = React.useState(() =>
    incoming
      ? [
          {
            id: incoming.id,
            title: incoming.title,
            notes: incoming.notes || "",
            due_date: incoming.due_date || null,
            is_done: Boolean(incoming.is_done),
            created_at: TODAY,
            updated_at: TODAY,
          },
          ...INITIAL_TASKS,
        ]
      : INITIAL_TASKS,
  );
  const [selectedId, setSelectedId] = React.useState(incoming ? incoming.id : null);
  const [form, setForm] = React.useState(
    incoming
      ? { title: incoming.title, notes: incoming.notes || "", due: incoming.due_date || "" }
      : EMPTY_FORM,
  );
  const [errors, setErrors] = React.useState({});
  const [saving, setSaving] = React.useState(false);
  const [message, setMessage] = React.useState(null);
  const timer = React.useRef(null);

  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const selected = tasks.find((t) => t.id === selectedId) || null;
  const sorted = [...tasks].sort(byDue);

  const ink = "var(--te-ink)";
  const accent = "var(--te-accent)";
  const paper = "var(--te-paper)";
  const muted = "var(--te-muted)";
  const mono = brand.fontBody;
  const serif = brand.fontHeading;

  function open(task) {
    setSelectedId(task ? task.id : null);
    setForm(task ? { title: task.title, notes: task.notes, due: task.due_date || "" } : EMPTY_FORM);
    setErrors({});
    setMessage(null);
  }

  function change(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    if (key === "title" && errors.title) setErrors({});
    if (message) setMessage(null);
  }

  function submit(e) {
    e.preventDefault();
    if (saving) return;
    const title = form.title.trim();
    if (!title) {
      setErrors({
        title: selected
          ? "A task needs a title. The title cannot be empty. The saved title, “" +
            selected.title +
            "”, is kept until you save a new one."
          : "Add a title to save this task. Your notes and due date are kept.",
      });
      setMessage(null);
      const el = document.getElementById("task-title");
      if (el) el.focus();
      return;
    }
    setErrors({});
    setSaving(true);
    if (!selected) {
      const notes = form.notes.trim();
      api
        .POST("/tasks", {
          body: { title, notes: notes || null, due_date: form.due || null },
        })
        .then(({ data, response }) => {
          if (response?.status === 401) {
            clearSessionToken();
            routerNavigate("/log-in");
            return;
          }
          if (data) {
            setTasks((list) => [
              ...list,
              {
                id: data.id,
                title: data.title,
                notes: data.notes || "",
                due_date: data.dueDate || data.due_date || null,
                is_done: Boolean(data.done),
                created_at: TODAY,
                updated_at: TODAY,
              },
            ]);
            setForm(EMPTY_FORM);
            setMessage({
              text: "Added “" + data.title + "” to your list. The form is clear for the next one.",
            });
          } else if (response?.status === 422) {
            setErrors({
              title: "Add a title to save this task. Your notes and due date are kept.",
            });
          } else {
            setErrors({ title: "The task could not be saved. Please try again." });
          }
        })
        .catch(() => setErrors({ title: "The task could not be saved. Please try again." }))
        .finally(() => setSaving(false));
      return;
    }
    const failTitle = "The task could not be saved. Please try again.";
    api
      .PATCH("/tasks/{task_id}", {
        params: { path: { task_id: selected.id } },
        body: { title, notes: form.notes.trim() || null, dueDate: form.due || null },
      })
      .then(({ data, response }) => {
        if (response?.status === 401) {
          clearSessionToken();
          routerNavigate("/log-in");
          return;
        }
        if (data) {
          const notes = data.notes || "";
          const due = data.dueDate || data.due_date || null;
          setTasks((list) =>
            list.map((t) =>
              t.id === selected.id
                ? { ...t, title: data.title, notes, due_date: due, updated_at: TODAY }
                : t,
            ),
          );
          setForm({ title: data.title, notes, due: due || "" });
          setMessage({
            text:
              "Saved changes to “" + data.title + "”." + (due ? "" : " It now has no due date."),
          });
          routerNavigate("/tasks");
        } else if (response?.status === 422) {
          setErrors({
            title:
              "A task needs a title. The title cannot be empty. The saved title, “" +
              selected.title +
              "”, is kept until you save a new one.",
          });
        } else {
          setErrors({ title: failTitle });
        }
      })
      .catch(() => setErrors({ title: failTitle }))
      .finally(() => setSaving(false));
  }

  const frame = {
    border: "3px solid " + ink,
    boxShadow: "6px 6px 0 " + ink,
    backgroundColor: paper,
  };
  const tag = {
    fontFamily: mono,
    fontSize: 12,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    fontWeight: 700,
  };
  const field = {
    border: "3px solid " + ink,
    borderRadius: 0,
    backgroundColor: paper,
    color: ink,
    fontFamily: mono,
    fontSize: 16,
    minHeight: 48,
    width: "100%",
    padding: "8px 12px",
  };

  return (
    <div
      className="te mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12"
      style={{
        "--te-ink": brand.primaryColor,
        "--te-accent": brand.accentColor,
        "--te-paper": brand.backgroundColor,
        "--te-muted": brand.neutralColor,
        fontFamily: mono,
        color: brand.primaryColor,
        backgroundColor: brand.backgroundColor,
      }}
    >
      <style>{`
        .te *:focus-visible { outline: 3px solid var(--te-accent); outline-offset: 3px; }
        .te-press { transition: transform 120ms ease, box-shadow 120ms ease, background-color 120ms ease; }
        .te-press:hover:not(:disabled) { transform: translate(-2px,-2px); }
        .te-press:active:not(:disabled) { transform: translate(3px,3px); box-shadow: 0 0 0 var(--te-ink) !important; }
        .te-row { transition: background-color 120ms ease, color 120ms ease; }
        .te-row:hover { background-color: var(--te-ink); color: var(--te-paper); }
        .te-row:hover .te-sub { color: var(--te-paper); }
        .te-pop { animation: te-pop 220ms ease-out; }
        @keyframes te-pop { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) { .te-pop { animation: none; } .te-press, .te-row { transition: none; } .te-press:hover:not(:disabled) { transform: none; } }
      `}</style>

      <button
        type="button"
        onClick={() => navigate("tasks")}
        className="te-press inline-flex items-center gap-2 px-1"
        style={{
          ...tag,
          minHeight: 44,
          background: "none",
          border: 0,
          color: ink,
          textDecoration: "underline",
          textUnderlineOffset: 4,
          textDecorationThickness: 2,
        }}
      >
        <ArrowLeft size={16} aria-hidden="true" /> Back to task list
      </button>

      <header
        className="mt-4 grid gap-6 pb-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end"
        style={{ borderBottom: "3px solid " + ink }}
      >
        <div>
          <h1
            style={{
              fontFamily: serif,
              fontWeight: 800,
              fontSize: "clamp(44px, 9vw, 96px)",
              lineHeight: 0.95,
              letterSpacing: "-0.02em",
            }}
          >
            {selected ? "Edit task." : "New task."}
          </h1>
          <p className="mt-4 max-w-xl" style={{ color: muted, fontSize: 16, lineHeight: 1.6 }}>
            {selected
              ? "Change the title, notes or due date. Clear the date and the task simply has no deadline."
              : "A title is all it takes. Notes and a due date are optional, and you can add them later."}
          </p>
        </div>
        <dl
          className="grid grid-cols-[auto_auto] gap-x-4 gap-y-1"
          style={{ fontSize: 13, fontVariantNumeric: "tabular-nums" }}
        >
          <dt style={{ color: muted }}>ID</dt>
          <dd>{selected ? selected.id : "Assigned on save"}</dd>
          <dt style={{ color: muted }}>Created</dt>
          <dd>{selected ? fmt(selected.created_at) : "Not saved yet"}</dd>
          <dt style={{ color: muted }}>Updated</dt>
          <dd>{selected ? fmt(selected.updated_at) : "Not saved yet"}</dd>
        </dl>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
        <main>
          <section aria-labelledby="details-h" style={frame}>
            <h2
              id="details-h"
              style={{ ...tag, backgroundColor: ink, color: paper, padding: "12px 24px" }}
            >
              Task details
            </h2>

            <form onSubmit={submit} noValidate className="space-y-8 p-6 sm:p-8">
              <p data-notice="sensitive-info" className="text-sm">
                Do not enter sensitive operational, grid or customer consumption information in
                tasks.
              </p>
              {message && (
                <div
                  role="status"
                  className="te-pop flex items-start gap-3 p-4"
                  style={{ border: "3px solid " + ink, fontSize: 15, lineHeight: 1.5 }}
                >
                  <CheckCircle
                    size={20}
                    aria-hidden="true"
                    style={{ flexShrink: 0, color: accent, marginTop: 2 }}
                  />
                  <p>
                    <strong>Saved.</strong> {message.text}
                  </p>
                </div>
              )}

              <div>
                <Label htmlFor="task-title" style={{ ...tag, display: "block" }}>
                  <span aria-hidden="true">01 </span>Title{" "}
                  <span style={{ color: accent }}>(required)</span>
                </Label>
                <p id="title-help" className="mb-2 mt-1" style={{ color: muted, fontSize: 14 }}>
                  What needs doing, in a few words.
                </p>
                <Input
                  id="task-title"
                  value={form.title}
                  onChange={(e) => change("title", e.target.value)}
                  aria-invalid={errors.title ? "true" : "false"}
                  aria-describedby={"title-help" + (errors.title ? " title-error" : "")}
                  autoComplete="off"
                  style={field}
                />
                {errors.title && (
                  <p
                    id="title-error"
                    className="te-pop mt-2 flex items-start gap-2"
                    style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.5 }}
                  >
                    <AlertCircle
                      size={18}
                      aria-hidden="true"
                      style={{ flexShrink: 0, marginTop: 2 }}
                    />
                    <span>{errors.title}</span>
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="task-notes" style={{ ...tag, display: "block" }}>
                  <span aria-hidden="true">02 </span>Notes{" "}
                  <span style={{ color: muted }}>(optional)</span>
                </Label>
                <p id="notes-help" className="mb-2 mt-1" style={{ color: muted, fontSize: 14 }}>
                  Anything you want to remember when you open this task.
                </p>
                <Textarea
                  id="task-notes"
                  rows={5}
                  value={form.notes}
                  onChange={(e) => change("notes", e.target.value)}
                  aria-describedby="notes-help notice-h"
                  style={{ ...field, resize: "vertical", lineHeight: 1.5 }}
                />
              </div>

              <div>
                <Label htmlFor="task-due" style={{ ...tag, display: "block" }}>
                  <span aria-hidden="true">03 </span>Due date{" "}
                  <span style={{ color: muted }}>(optional)</span>
                </Label>
                <p id="due-help" className="mb-2 mt-1" style={{ color: muted, fontSize: 14 }}>
                  Tasks with no date sit at the end of your list.
                </p>
                <div className="flex flex-wrap items-stretch gap-3">
                  <Input
                    id="task-due"
                    type="date"
                    value={form.due}
                    onChange={(e) => change("due", e.target.value)}
                    aria-describedby="due-help"
                    style={{
                      ...field,
                      width: "auto",
                      minWidth: 200,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  />
                  <Button
                    type="button"
                    onClick={() => change("due", "")}
                    disabled={!form.due}
                    className="te-press inline-flex items-center gap-2 px-4"
                    style={{
                      ...tag,
                      minHeight: 48,
                      border: "3px solid " + ink,
                      borderRadius: 0,
                      backgroundColor: paper,
                      color: ink,
                      opacity: form.due ? 1 : 0.45,
                      cursor: form.due ? "pointer" : "not-allowed",
                    }}
                  >
                    <X size={16} aria-hidden="true" /> Clear date
                  </Button>
                </div>
                <p
                  className="mt-2 flex items-center gap-2"
                  style={{ fontSize: 13, color: muted, fontVariantNumeric: "tabular-nums" }}
                >
                  <Calendar size={14} aria-hidden="true" />{" "}
                  {form.due
                    ? "Will be saved as " + fmt(form.due)
                    : "Will be saved with no due date"}
                </p>
              </div>

              <aside
                aria-labelledby="notice-h"
                className="p-5"
                style={{ border: "3px dashed " + ink }}
              >
                <h3 id="notice-h" className="flex items-center gap-2" style={{ ...tag }}>
                  <AlertCircle size={18} aria-hidden="true" /> Before you save
                </h3>
                <p className="mt-2" style={{ fontSize: 15, lineHeight: 1.6 }}>
                  This is a general-purpose list. Do not enter sensitive operational, grid or
                  customer consumption information in a title or in notes.
                </p>
                <button
                  type="button"
                  onClick={() => navigate("user-guide")}
                  className="te-press mt-2 inline-flex items-center"
                  style={{
                    minHeight: 44,
                    background: "none",
                    border: 0,
                    padding: 0,
                    color: accent,
                    fontFamily: mono,
                    fontSize: 15,
                    fontWeight: 700,
                    textDecoration: "underline",
                    textUnderlineOffset: 4,
                  }}
                >
                  Read what to keep out of tasks
                </button>
              </aside>

              <div
                className="flex flex-col-reverse gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between"
                style={{ borderTop: "3px solid " + ink, paddingTop: 24 }}
              >
                <Button
                  type="button"
                  onClick={() => navigate("tasks")}
                  className="te-press px-6"
                  style={{
                    ...tag,
                    minHeight: 48,
                    border: "3px solid " + ink,
                    borderRadius: 0,
                    backgroundColor: paper,
                    color: ink,
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="te-press inline-flex items-center justify-center gap-2 px-8"
                  style={{
                    ...tag,
                    fontSize: 14,
                    minHeight: 52,
                    border: "3px solid " + ink,
                    borderRadius: 0,
                    backgroundColor: accent,
                    color: paper,
                    boxShadow: "6px 6px 0 " + ink,
                    opacity: saving ? 0.7 : 1,
                    cursor: saving ? "wait" : "pointer",
                  }}
                >
                  {saving ? (
                    <Clock size={18} aria-hidden="true" />
                  ) : (
                    <Check size={18} aria-hidden="true" />
                  )}
                  {saving ? "Saving..." : selected ? "Save changes" : "Add task"}
                </Button>
              </div>
            </form>
          </section>
        </main>

        <aside aria-labelledby="mine-h" className="space-y-8">
          <section style={frame}>
            <div
              className="flex items-center justify-between gap-3 p-4"
              style={{ borderBottom: "3px solid " + ink }}
            >
              <h2
                id="mine-h"
                style={{ fontFamily: serif, fontWeight: 800, fontSize: 28, lineHeight: 1 }}
              >
                Your tasks
              </h2>
              <Button
                type="button"
                onClick={() => open(null)}
                aria-pressed={!selected}
                className="te-press inline-flex items-center gap-2 px-3"
                style={{
                  ...tag,
                  minHeight: 44,
                  border: "3px solid " + ink,
                  borderRadius: 0,
                  backgroundColor: !selected ? ink : paper,
                  color: !selected ? paper : ink,
                }}
              >
                <Plus size={16} aria-hidden="true" /> New
              </Button>
            </div>
            {sorted.length === 0 ? (
              <div className="p-6">
                <p style={{ fontFamily: serif, fontWeight: 800, fontSize: 22 }}>
                  Nothing here yet.
                </p>
                <p className="mt-2" style={{ color: muted, fontSize: 14, lineHeight: 1.6 }}>
                  Fill in the form and choose Add task. Your first task will show up in this list.
                </p>
              </div>
            ) : (
              <ul>
                {sorted.map((t, i) => {
                  const active = t.id === selectedId;
                  const overdue = !t.is_done && t.due_date && t.due_date < TODAY;
                  return (
                    <li key={t.id} style={{ borderTop: i === 0 ? 0 : "1px dashed " + ink }}>
                      <button
                        type="button"
                        onClick={() => open(t)}
                        aria-current={active ? "true" : undefined}
                        className="te-row block w-full px-4 py-3 text-left"
                        style={{
                          minHeight: 64,
                          background: active ? ink : "transparent",
                          color: active ? paper : ink,
                          border: 0,
                          fontFamily: mono,
                          cursor: "pointer",
                        }}
                      >
                        <span
                          className="block"
                          style={{
                            fontSize: 15,
                            fontWeight: 700,
                            lineHeight: 1.4,
                            textDecoration: t.is_done ? "line-through" : "none",
                          }}
                        >
                          {t.title}
                        </span>
                        <span
                          className="te-sub mt-1 flex flex-wrap items-center gap-x-3"
                          style={{
                            fontSize: 13,
                            color: active ? paper : muted,
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          <span>{fmt(t.due_date)}</span>
                          <span>{t.is_done ? "Done" : overdue ? "Overdue" : "Not done"}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="p-5" style={{ border: "3px solid " + ink }}>
            <h2 style={{ ...tag }}>Private to you</h2>
            <p className="mt-2" style={{ fontSize: 14, lineHeight: 1.6, color: muted }}>
              Only your account can open, edit or save these tasks. Tasks stay on your own list:
              they are never shared and never assigned to anyone else.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
