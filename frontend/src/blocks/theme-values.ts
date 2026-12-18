import type { SlotTheme } from "./types";

export const slotTheme: SlotTheme = {
  AuthForm: {
    error:
      "font-[family-name:var(--brand-font-body)] text-xs uppercase tracking-wider text-red-600",
    field: "flex flex-col gap-2",
    form: "flex flex-col gap-8",
    input:
      "w-full px-4 py-3 bg-[var(--brand-surface)] border-[3px] border-solid border-[var(--brand-primary)] rounded-none font-[family-name:var(--brand-font-body)] text-sm text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] hover:bg-[var(--brand-hover)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]",
    label:
      "font-[family-name:var(--brand-font-body)] text-xs font-bold uppercase tracking-widest text-[var(--brand-fg)]",
    link: "font-[family-name:var(--brand-font-body)] text-xs uppercase tracking-widest text-[var(--brand-fg)] underline underline-offset-4 decoration-2 cursor-pointer hover:text-[var(--brand-accent)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]",
    notice:
      "p-4 border-[3px] border-dashed border-[var(--brand-primary)] font-[family-name:var(--brand-font-body)] text-xs uppercase tracking-wider text-[var(--brand-fg)]",
    root: "w-full max-w-md mx-auto p-10 bg-[var(--brand-bg)] border-[3px] border-solid border-[var(--brand-primary)] shadow-[6px_6px_0_0_var(--brand-primary)] rounded-none font-[family-name:var(--brand-font-body)] text-[var(--brand-fg)]",
    sso: "flex flex-col gap-4 pt-8 border-t border-dashed border-[var(--brand-primary)]",
    ssoButton:
      "w-full px-6 py-3 bg-[var(--brand-surface)] text-[var(--brand-fg)] border-[3px] border-solid border-[var(--brand-primary)] rounded-none font-[family-name:var(--brand-font-body)] text-xs font-bold uppercase tracking-widest cursor-pointer hover:bg-[var(--brand-hover)] hover:shadow-[4px_4px_0_0_var(--brand-primary)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]",
    submit:
      "w-full px-6 py-4 bg-[var(--brand-primary)] text-[var(--brand-bg)] border-[3px] border-solid border-[var(--brand-primary)] rounded-none font-[family-name:var(--brand-font-body)] text-sm font-bold uppercase tracking-widest cursor-pointer shadow-[4px_4px_0_0_var(--brand-accent)] hover:bg-[var(--brand-accent)] hover:shadow-none focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]",
    title:
      "mb-8 pb-4 border-b-[3px] border-solid border-[var(--brand-primary)] font-[family-name:var(--brand-font-heading)] text-5xl font-bold leading-none tracking-tight text-[var(--brand-fg)]",
  },
  DataForm: {
    actions:
      "flex flex-wrap items-center justify-end gap-4 pt-6 border-t border-dashed border-[var(--brand-primary)]",
    checkbox:
      "size-5 rounded-none border-[3px] border-solid border-[var(--brand-primary)] accent-[var(--brand-primary)] cursor-pointer hover:bg-[var(--brand-hover)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]",
    error:
      "font-[family-name:var(--brand-font-body)] text-xs uppercase tracking-wider text-red-600",
    field: "flex flex-col gap-2",
    input:
      "w-full px-4 py-3 bg-[var(--brand-surface)] border-[3px] border-solid border-[var(--brand-primary)] rounded-none font-[family-name:var(--brand-font-body)] text-sm text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] hover:bg-[var(--brand-hover)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]",
    label:
      "font-[family-name:var(--brand-font-body)] text-xs font-bold uppercase tracking-widest text-[var(--brand-fg)]",
    notice:
      "p-4 border-[3px] border-dashed border-[var(--brand-primary)] font-[family-name:var(--brand-font-body)] text-xs uppercase tracking-wider text-[var(--brand-fg)]",
    root: "w-full max-w-2xl p-10 bg-[var(--brand-bg)] border-[3px] border-solid border-[var(--brand-primary)] shadow-[6px_6px_0_0_var(--brand-primary)] rounded-none flex flex-col gap-8 font-[family-name:var(--brand-font-body)] text-[var(--brand-fg)]",
    select:
      "w-full px-4 py-3 bg-[var(--brand-surface)] border-[3px] border-solid border-[var(--brand-primary)] rounded-none font-[family-name:var(--brand-font-body)] text-sm text-[var(--brand-fg)] cursor-pointer hover:bg-[var(--brand-hover)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]",
    submit:
      "px-8 py-4 bg-[var(--brand-primary)] text-[var(--brand-bg)] border-[3px] border-solid border-[var(--brand-primary)] rounded-none font-[family-name:var(--brand-font-body)] text-sm font-bold uppercase tracking-widest cursor-pointer shadow-[4px_4px_0_0_var(--brand-accent)] hover:bg-[var(--brand-accent)] hover:shadow-none focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]",
    textarea:
      "w-full min-h-32 px-4 py-3 bg-[var(--brand-surface)] border-[3px] border-solid border-[var(--brand-primary)] rounded-none font-[family-name:var(--brand-font-body)] text-sm text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] hover:bg-[var(--brand-hover)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]",
  },
  DataList: {
    action:
      "px-4 py-2 bg-[var(--brand-surface)] border-[3px] border-solid border-[var(--brand-primary)] rounded-none font-[family-name:var(--brand-font-body)] text-xs font-bold uppercase tracking-widest text-[var(--brand-fg)] cursor-pointer hover:bg-[var(--brand-primary)] hover:text-[var(--brand-bg)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]",
    badge:
      "inline-block px-2 py-1 border-2 border-solid border-[var(--brand-primary)] rounded-none font-[family-name:var(--brand-font-body)] text-xs font-bold uppercase tracking-widest text-[var(--brand-fg)]",
    empty:
      "py-16 text-center font-[family-name:var(--brand-font-heading)] text-3xl text-[var(--brand-fg-muted)]",
    error:
      "font-[family-name:var(--brand-font-body)] text-sm uppercase tracking-wider text-red-600",
    image:
      "size-16 object-cover rounded-none border-[3px] border-solid border-[var(--brand-primary)]",
    item: "flex items-center gap-6 py-5 border-b border-dashed border-[var(--brand-primary)] cursor-pointer hover:bg-[var(--brand-hover)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]",
    itemMeta:
      "font-[family-name:var(--brand-font-body)] text-xs uppercase tracking-widest text-[var(--brand-fg-muted)]",
    itemSubtitle: "font-[family-name:var(--brand-font-body)] text-sm text-[var(--brand-fg-muted)]",
    itemTitle:
      "font-[family-name:var(--brand-font-heading)] text-2xl font-bold leading-tight text-[var(--brand-fg)]",
    list: "flex flex-col border-t-[3px] border-solid border-[var(--brand-primary)]",
    root: "w-full bg-[var(--brand-bg)] border-[3px] border-solid border-[var(--brand-primary)] shadow-[6px_6px_0_0_var(--brand-primary)] rounded-none p-6 flex flex-col gap-6 font-[family-name:var(--brand-font-body)] text-[var(--brand-fg)]",
    search:
      "w-full px-4 py-3 bg-[var(--brand-surface)] border-[3px] border-solid border-[var(--brand-primary)] rounded-none font-[family-name:var(--brand-font-body)] text-sm uppercase tracking-wider text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] hover:bg-[var(--brand-hover)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]",
    skeleton: "h-16 w-full animate-pulse bg-[var(--brand-border)] rounded-none",
  },
  DataTable: {
    cell: "px-6 py-5 font-[family-name:var(--brand-font-body)] text-sm text-[var(--brand-fg)]",
    empty:
      "px-6 py-16 text-center font-[family-name:var(--brand-font-heading)] text-3xl text-[var(--brand-fg-muted)]",
    error:
      "px-6 py-4 border-t-[3px] border-solid border-[var(--brand-primary)] font-[family-name:var(--brand-font-body)] text-sm uppercase tracking-wider text-red-600",
    filter:
      "px-4 py-3 bg-[var(--brand-surface)] border-[3px] border-solid border-[var(--brand-primary)] rounded-none font-[family-name:var(--brand-font-body)] text-xs uppercase tracking-widest text-[var(--brand-fg)] cursor-pointer hover:bg-[var(--brand-hover)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]",
    head: "border-b-[3px] border-solid border-[var(--brand-primary)]",
    headCell:
      "px-6 py-4 font-[family-name:var(--brand-font-body)] text-xs font-bold uppercase tracking-widest text-[var(--brand-fg)]",
    pageButton:
      "px-4 py-2 bg-[var(--brand-surface)] border-[3px] border-solid border-[var(--brand-primary)] rounded-none font-[family-name:var(--brand-font-body)] text-xs uppercase tracking-widest text-[var(--brand-fg)] cursor-pointer hover:bg-[var(--brand-primary)] hover:text-[var(--brand-bg)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)] disabled:opacity-40",
    pagination:
      "flex items-center justify-between gap-4 p-6 border-t-[3px] border-solid border-[var(--brand-primary)] font-[family-name:var(--brand-font-body)] text-xs uppercase tracking-widest",
    root: "w-full bg-[var(--brand-bg)] border-[3px] border-solid border-[var(--brand-primary)] shadow-[6px_6px_0_0_var(--brand-primary)] rounded-none font-[family-name:var(--brand-font-body)] text-[var(--brand-fg)]",
    row: "border-b border-dashed border-[var(--brand-primary)] cursor-pointer hover:bg-[var(--brand-hover)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[var(--brand-accent)]",
    search:
      "min-w-[16rem] px-4 py-3 bg-[var(--brand-surface)] border-[3px] border-solid border-[var(--brand-primary)] rounded-none font-[family-name:var(--brand-font-body)] text-sm uppercase tracking-wider text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] hover:bg-[var(--brand-hover)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]",
    skeleton: "h-5 w-full animate-pulse bg-[var(--brand-border)] rounded-none",
    table: "w-full border-collapse text-left",
    toolbar:
      "flex flex-wrap items-center justify-between gap-4 p-6 border-b-[3px] border-solid border-[var(--brand-primary)]",
  },
};
