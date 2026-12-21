import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { api } from "@/api/client";
import { getSessionToken } from "@/lib/api";

type Shown = { title: string; notes?: string | null; dueDate?: string | null };

// Opens one task by its address. A task that is not the signed-in user's own comes back as
// 404 from the API, and the screen only says it was not found.
export default function TaskDetail() {
  const { taskId = "" } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState<"loading" | "found" | "missing">("loading");
  const [task, setTask] = useState<Shown | null>(null);

  useEffect(() => {
    if (!getSessionToken()) {
      navigate("/log-in", { replace: true });
      return;
    }
    let live = true;
    api
      .GET("/tasks/{task_id}", { params: { path: { task_id: taskId } } })
      .then(({ data, response }) => {
        if (!live) return;
        if (response?.status === 401) {
          navigate("/log-in", { replace: true });
        } else if (data) {
          setTask(data);
          setState("found");
        } else {
          setState("missing");
        }
      })
      .catch(() => live && setState("missing"));
    return () => {
      live = false;
    };
  }, [taskId, navigate]);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <Link to="/tasks" className="underline">
        Back to task list
      </Link>
      {state === "loading" && <p className="mt-6">Loading…</p>}
      {state === "missing" && (
        <div className="mt-6" role="alert">
          <h1 className="text-2xl font-bold">Task not found</h1>
          <p className="mt-2">We could not find that task in your list.</p>
        </div>
      )}
      {state === "found" && task && (
        <div className="mt-6">
          <h1 className="text-2xl font-bold">{task.title}</h1>
          {task.notes ? <p className="mt-2">{task.notes}</p> : null}
          {task.dueDate ? <p className="mt-2">{task.dueDate}</p> : null}
        </div>
      )}
    </div>
  );
}
