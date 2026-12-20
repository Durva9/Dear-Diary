
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

type Task = {
  id: string;
  title: string;
  time: string;
  completed: boolean;
  finalStatus?: "completed" | "unfinished";
};

function getTodayKey() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

export default function TodoPage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState("");
  const [taskTime, setTaskTime] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const [confirmedUnfinished, setConfirmedUnfinished] =
    useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const todayKey = getTodayKey();
  const supabase = createClient();

  const completedTasks = tasks.filter((task) => task.completed);
  const unfinishedTasks = tasks.filter((task) => !task.completed);

  const progress =
    tasks.length === 0
      ? 0
      : Math.round((completedTasks.length / tasks.length) * 100);

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

  // Load today's tasks from Supabase.
  useEffect(() => {
    let cancelled = false;

    async function loadTasks() {
      setLoading(true);
      setErrorMessage("");

      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          router.push("/login");
          return;
        }

        const { data, error } = await supabase
          .from("todo_tasks")
          .select("id, title, task_time, completed, final_status, reviewed_at")
          .eq("user_id", user.id)
          .eq("task_date", todayKey)
          .order("created_at", { ascending: true });

        if (error) throw error;

        if (cancelled) return;

        const loadedTasks: Task[] = (data || []).map((task) => ({
          id: task.id,
          title: task.title,
          time: task.task_time || "",
          completed: task.completed,
          finalStatus: task.final_status || undefined,
        }));

        setTasks(loadedTasks);

        setReviewed(
          loadedTasks.length > 0 &&
          loadedTasks.every((task) => task.finalStatus !== undefined) &&
          data!.every((task) => task.reviewed_at !== null)
        );
      } catch (error) {
        console.error("To-Do loading error:", error);

        if (!cancelled) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Could not load your tasks."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadTasks();

    return () => {
      cancelled = true;
    };
  }, [router, todayKey]);

  // Add a new task.
  const addTask = async () => {
    if (!newTask.trim() || saving) return;

    setSaving(true);
    setErrorMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.push("/login");
        return;
      }

      const { data, error } = await supabase
        .from("todo_tasks")
        .insert({
          user_id: user.id,
          task_date: todayKey,
          title: newTask.trim(),
          task_time: taskTime || null,
          completed: false,
        })
        .select("id, title, task_time, completed, final_status")
        .single();

      if (error) throw error;

      setTasks((previous) => [
        ...previous,
        {
          id: data.id,
          title: data.title,
          time: data.task_time || "",
          completed: data.completed,
          finalStatus: data.final_status || undefined,
        },
      ]);

      setNewTask("");
      setTaskTime("");
      setShowAddForm(false);
      setReviewed(false);
      setConfirmedUnfinished([]);
    } catch (error) {
      console.error(error);
      setErrorMessage("Could not save your task. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Mark a task completed or unfinished.
  const toggleTask = async (id: string) => {
    const task = tasks.find((item) => item.id === id);
    if (!task || saving) return;

    const nextCompleted = !task.completed;

    setSaving(true);
    setErrorMessage("");

    try {
      const { error } = await supabase
        .from("todo_tasks")
        .update({
          completed: nextCompleted,
          final_status: null,
          reviewed_at: null,
        })
        .eq("id", id);

      if (error) throw error;

      setTasks((previous) =>
        previous.map((item) =>
          item.id === id
            ? {
                ...item,
                completed: nextCompleted,
                finalStatus: undefined,
              }
            : item
        )
      );

      setReviewed(false);
      setConfirmedUnfinished([]);
    } catch (error) {
      console.error(error);
      setErrorMessage("Could not update your task. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Delete a task from the database.
  const deleteTask = async (id: string) => {
    if (saving) return;

    setSaving(true);
    setErrorMessage("");

    try {
      const { error } = await supabase
        .from("todo_tasks")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setTasks((previous) =>
        previous.filter((task) => task.id !== id)
      );

      setReviewed(false);
      setConfirmedUnfinished([]);
    } catch (error) {
      console.error(error);
      setErrorMessage("Could not delete your task. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Save the end-of-day review.
  const finishReview = async () => {
    if (saving) return;

    const allUnfinishedConfirmed = unfinishedTasks.every((task) =>
      confirmedUnfinished.includes(task.id)
    );

    if (!allUnfinishedConfirmed) {
      setErrorMessage(
        "Please confirm every unfinished task before completing your review."
      );
      return;
    }

    setSaving(true);
    setErrorMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.push("/login");
        return;
      }

      const reviewedAt = new Date().toISOString();

      const { error } = await supabase
        .from("todo_tasks")
        .update({
          final_status: "unfinished",
          reviewed_at: reviewedAt,
        })
        .eq("user_id", user.id)
        .eq("task_date", todayKey)
        .eq("completed", false);

      if (error) throw error;

      const { error: completedError } = await supabase
        .from("todo_tasks")
        .update({
          final_status: "completed",
          reviewed_at: reviewedAt,
        })
        .eq("user_id", user.id)
        .eq("task_date", todayKey)
        .eq("completed", true);

      if (completedError) throw completedError;

      setTasks((previous) =>
        previous.map((task) => ({
          ...task,
          finalStatus: task.completed ? "completed" : "unfinished",
        }))
      );

      setShowReview(false);
      setReviewed(true);
      setConfirmedUnfinished([]);
    } catch (error) {
      console.error(error);
      setErrorMessage("Could not save your review. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F1DF] text-[#405447]">
        <p className="font-serif text-2xl">Loading your little list... ♡</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F1DF] px-4 py-8 text-[#405447] sm:px-8">
      <div className="mx-auto max-w-4xl">

        <a
          href="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#806E63] transition hover:text-[#405447]"
        >
          ← Back to dashboard
        </a>

        {/* Header */}
        <header className="mb-8">
          <p className="mb-2 text-sm uppercase tracking-[0.2em] text-[#A7837B]">
            One thing at a time
          </p>

          <h1 className="font-serif text-4xl font-semibold sm:text-5xl">
            Today's little tasks<span className="text-[#C58F91]">.</span>
          </h1>

          <p className="mt-3 text-[#806E63]">{today}</p>

          <p className="mt-3 max-w-xl leading-7 text-[#806E63]">
            A little list for everything you want to get done today.
            Add things as they come to mind, take your time, and
            celebrate every little accomplishment. ♡
          </p>
        </header>

        {errorMessage && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {/* Progress */}
        <section className="mb-8 rounded-3xl bg-[#EBCFD0] p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-[#805F60]">Your daily progress</p>
              <h2 className="mt-2 font-serif text-3xl">
                {completedTasks.length} of {tasks.length} tasks done
              </h2>
            </div>

            <div className="text-right">
              <p className="font-serif text-4xl font-semibold">
                {progress}%
              </p>
              <p className="text-sm text-[#805F60]">Completed</p>
            </div>
          </div>

          <div className="mt-6 h-3 overflow-hidden rounded-full bg-white/60">
            <div
              className="h-full rounded-full bg-[#B47F83] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </section>

        {/* Add task button */}
        <div className="mb-6 flex justify-end">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="rounded-full bg-[#405447] px-6 py-3 text-sm text-white transition hover:bg-[#526B59]"
          >
            {showAddForm ? "Cancel" : "+ Add a task"}
          </button>
        </div>

        {/* Add task form */}
        {showAddForm && (
          <section className="mb-8 rounded-3xl bg-white/80 p-6 shadow-sm">
            <h2 className="mb-4 font-serif text-2xl">
              What's on your mind?
            </h2>

            <label className="mb-2 block text-sm text-[#806E63]">
              Task name
            </label>

            <input
              value={newTask}
              onChange={(event) => setNewTask(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") addTask();
              }}
              placeholder="e.g. Organise my wardrobe..."
              className="mb-4 w-full rounded-xl border border-[#E6DCD0] bg-[#FFFCF6] px-4 py-3 outline-none focus:border-[#A7837B]"
            />

            <label className="mb-2 block text-sm text-[#806E63]">
              Time (optional)
            </label>

            <input
              type="time"
              value={taskTime}
              onChange={(event) => setTaskTime(event.target.value)}
              className="mb-5 w-full rounded-xl border border-[#E6DCD0] bg-[#FFFCF6] px-4 py-3 outline-none focus:border-[#A7837B]"
            />

            <button
              onClick={addTask}
              disabled={saving || !newTask.trim()}
              className="rounded-full bg-[#405447] px-6 py-3 text-white transition hover:bg-[#526B59] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving ? "Saving..." : "Add to my list"}
            </button>
          </section>
        )}

        {/* Task list */}
        <section className="rounded-3xl bg-white/75 p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl">Your little list</h2>
              <p className="mt-1 text-sm text-[#A18C80]">
                {tasks.length === 0
                  ? "Your day is waiting for its first task."
                  : `${tasks.length} ${
                      tasks.length === 1 ? "task" : "tasks"
                    } on your list`}
              </p>
            </div>

            <span className="rounded-full bg-[#F8F1DF] px-4 py-2 text-xs text-[#806E63]">
              {unfinishedTasks.length} remaining
            </span>
          </div>

          {tasks.length === 0 ? (
            <div className="rounded-2xl bg-[#F8F1DF]/70 px-5 py-12 text-center">
              <p className="mb-3 text-4xl">♡</p>
              <h3 className="font-serif text-xl">
                Nothing on your list yet
              </h3>
              <p className="mt-2 text-sm text-[#9A8579]">
                Add your first task whenever you're ready.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className={`flex items-center gap-3 rounded-2xl p-4 transition ${
                    task.completed
                      ? "bg-[#DCE6D5]/70"
                      : "bg-[#F8F1DF]/70"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={task.completed}
                    disabled={saving}
                    onChange={() => toggleTask(task.id)}
                    aria-label={`Mark ${task.title} as ${
                      task.completed ? "unfinished" : "completed"
                    }`}
                    className="h-5 w-5 shrink-0 cursor-pointer accent-[#789477]"
                  />

                  <div className="min-w-0 flex-1">
                    <p
                      className={`break-words font-medium ${
                        task.completed
                          ? "text-[#8C9B88] line-through"
                          : ""
                      }`}
                    >
                      {task.title}
                    </p>

                    {task.time && (
                      <p className="mt-1 text-xs text-[#9A8579]">
                        {new Date(
                          `2000-01-01T${task.time}`
                        ).toLocaleTimeString("en-IN", {
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </p>
                    )}
                  </div>

                  {task.completed && (
                    <span className="text-xs text-[#789477]">
                      Done ♡
                    </span>
                  )}

                  <button
                    onClick={() => deleteTask(task.id)}
                    disabled={saving}
                    aria-label={`Delete ${task.title}`}
                    className="shrink-0 px-2 text-lg text-[#B47C7C] hover:text-[#914D4D] disabled:opacity-40"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* End of day review */}
        <section className="mt-8 rounded-3xl bg-[#DAD4E9]/70 p-6 sm:p-8">
          <p className="mb-2 text-sm uppercase tracking-wider text-[#766B91]">
            A moment for yourself
          </p>

          <h2 className="font-serif text-2xl">
            End-of-day reflection
          </h2>

          <p className="mt-3 text-sm leading-6 text-[#766B91]">
            Before wrapping up your day, let's look at what you
            accomplished and what you couldn't get to.
          </p>

          {reviewed ? (
            <div className="mt-5 rounded-2xl bg-white/70 p-4">
              <p className="font-medium text-[#526B59]">
                Today's review is complete. ♡
              </p>
              <p className="mt-1 text-sm text-[#806E63]">
                {completedTasks.length} completed and{" "}
                {unfinishedTasks.length} unfinished.
              </p>
              <button
                onClick={() => {
                  setConfirmedUnfinished([]);
                  setShowReview(true);
                }}
                className="mt-3 text-sm text-[#766B91] underline"
              >
                Review again
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setConfirmedUnfinished([]);
                setShowReview(true);
              }}
              disabled={tasks.length === 0}
              className="mt-5 rounded-full bg-[#766B91] px-6 py-3 text-sm text-white transition hover:bg-[#62577D] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Review today's tasks →
            </button>
          )}
        </section>

        {/* Review panel */}
        {showReview && (
          <section className="mt-6 rounded-3xl border border-[#DAD4E9] bg-white/90 p-6 shadow-sm sm:p-8">
            <h2 className="font-serif text-2xl">
              How did today go?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#806E63]">
              Your completed tasks are already listed below. Please
              confirm each unfinished task before saving your review.
            </p>

            <div className="mt-6">
              <h3 className="mb-3 font-medium text-[#526B59]">
                Completed tasks ({completedTasks.length})
              </h3>

              {completedTasks.length === 0 ? (
                <p className="mb-5 text-sm text-[#9A8579]">
                  No completed tasks yet.
                </p>
              ) : (
                <div className="mb-5 space-y-2">
                  {completedTasks.map((task) => (
                    <p
                      key={task.id}
                      className="rounded-xl bg-[#DCE6D5]/60 p-3 text-sm"
                    >
                      ✓ {task.title}
                    </p>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5">
              <h3 className="mb-3 font-medium text-[#A36F72]">
                Unfinished tasks ({unfinishedTasks.length})
              </h3>

              {unfinishedTasks.length === 0 ? (
                <p className="mb-5 text-sm text-[#9A8579]">
                  Everything is completed. Wonderful! ♡
                </p>
              ) : (
                <div className="mb-5 space-y-2">
                  {unfinishedTasks.map((task) => (
                    <label
                      key={task.id}
                      className="flex items-center gap-3 rounded-xl bg-[#EBCFD0]/40 p-3 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={confirmedUnfinished.includes(task.id)}
                        onChange={(event) => {
                          setConfirmedUnfinished((previous) =>
                            event.target.checked
                              ? [...previous, task.id]
                              : previous.filter((id) => id !== task.id)
                          );
                        }}
                        className="h-4 w-4 accent-[#789477]"
                      />
                      <span>Confirm unfinished: {task.title}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={finishReview}
                disabled={
                  saving ||
                  !unfinishedTasks.every((task) =>
                    confirmedUnfinished.includes(task.id)
                  )
                }
                className="rounded-full bg-[#405447] px-6 py-3 text-sm text-white hover:bg-[#526B59] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {saving ? "Saving review..." : "Confirm today's review"}
              </button>

              <button
                onClick={() => setShowReview(false)}
                className="rounded-full bg-[#F8F1DF] px-6 py-3 text-sm text-[#806E63]"
              >
                Go back
              </button>
            </div>
          </section>
        )}

        <footer className="mt-12 border-t border-[#E5D8C7] py-6 text-center">
          <p className="font-serif text-lg text-[#806E63]">
            dear diary<span className="text-[#C58F91]">.</span>
          </p>
          <p className="mt-1 text-xs text-[#A18C80]">
            One thing at a time. You're doing just fine.
          </p>
        </footer>
      </div>
    </main>
  );
}
