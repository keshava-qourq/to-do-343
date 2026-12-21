import { NavLink, Navigate, Outlet, Route, Routes } from "react-router-dom";

import SignUp from "@/screens/SignUp";
import LogIn from "@/screens/LogIn";
import Tasks from "@/screens/Tasks";
import TaskEditor from "@/screens/TaskEditor";
import TaskDetail from "@/screens/TaskDetail";
import UserGuide from "@/screens/UserGuide";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    "block rounded-[var(--brand-radius)] px-3 py-3 text-sm md:py-2 font-medium transition-colors",
    isActive ? "bg-[var(--brand-hover)] text-[var(--brand-fg)]" : "text-[var(--brand-fg-muted)]",
  ].join(" ");

// The screens behind sign-in render inside the side menu. Login and the other
// screens shown before sign-in render on their own, with no menu around them.
function Shell() {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside
        className="w-full shrink-0 border-b p-4 md:w-56 md:border-b-0 md:border-r"
        style={{
          backgroundColor: "var(--brand-surface)",
          borderColor: "var(--brand-border)",
        }}
      >
        <p
          className="mb-4 px-3 text-sm font-semibold"
          style={{ fontFamily: "var(--brand-font-heading)" }}
        >
          {"To-do"}
        </p>
        <nav className="flex flex-col gap-1">
          <NavLink to="/tasks" className={navLinkClass}>
            {"Task list"}
          </NavLink>
          <NavLink to="/task-editor" className={navLinkClass}>
            {"Task editor"}
          </NavLink>
          <NavLink to="/user-guide" className={navLinkClass}>
            {"User guide"}
          </NavLink>
        </nav>
      </aside>
      <main className="min-w-0 flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/sign-up" element={<SignUp />} />
      <Route path="/log-in" element={<LogIn />} />
      <Route element={<Shell />}>
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/tasks/:taskId" element={<TaskDetail />} />
        <Route path="/tasks/:taskId/edit" element={<TaskDetail />} />
        <Route path="/task-editor" element={<TaskEditor />} />
        <Route path="/user-guide" element={<UserGuide />} />
      </Route>
      <Route path="*" element={<Navigate to="/log-in" replace />} />
    </Routes>
  );
}
