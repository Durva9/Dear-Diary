
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

type Category =
  | "Health & Wellness"
  | "Personal Growth"
  | "Self-Care"
  | "Everyday Life"
  | "Creativity";

type Habit = {
  id: string;
  name: string;
  category: Category;
  completed: boolean;
};

const categories: Category[] = [
  "Health & Wellness",
  "Personal Growth",
  "Self-Care",
  "Everyday Life",
  "Creativity",
];

const startingHabits = [
  { name: "Drink 8 glasses of water", category: "Health & Wellness" },
  { name: "Gym / Workout for 1 hour", category: "Health & Wellness" },
  { name: "Take medicines", category: "Health & Wellness" },
  { name: "Reading for 1 hour", category: "Personal Growth" },
  { name: "Practise cybersecurity", category: "Personal Growth" },
  { name: "Morning skincare", category: "Self-Care" },
  { name: "Night skincare", category: "Self-Care" },
  { name: "Keep my room organised", category: "Everyday Life" },
  { name: "No social media for 1 hour", category: "Everyday Life" },
  { name: "Crochet", category: "Creativity" },
];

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

export default function HabitsPage() {
  const router = useRouter();

  const [habits, setHabits] = useState<Habit[]>([]);
  const [waterCount, setWaterCount] = useState(0);
  const [view, setView] = useState("Daily");
  const [newHabit, setNewHabit] = useState("");
  const [newCategory, setNewCategory] =
    useState<Category>("Health & Wellness");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const todayKey = getTodayKey();
  const supabase = createClient();

  // Load habits and today's progress from Supabase.
  useEffect(() => {
    let cancelled = false;

    async function loadHabits() {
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

        let { data: habitRows, error: habitError } = await supabase
          .from("habits")
          .select("id, name, category")
          .eq("user_id", user.id)
          .eq("is_active", true)
          .order("created_at", { ascending: true });

        if (habitError) throw habitError;

        // Add the original 10 habits for a new account.
        if (!habitRows || habitRows.length === 0) {
          const { data: insertedRows, error: insertError } = await supabase
            .from("habits")
            .insert(
              startingHabits.map((habit) => ({
                user_id: user.id,
                name: habit.name,
                category: habit.category,
              }))
            )
            .select("id, name, category");

          if (insertError) throw insertError;

          habitRows = insertedRows;
        }

        const { data: logRows, error: logError } = await supabase
          .from("habit_logs")
          .select("habit_id, completed, water_glasses")
          .eq("user_id", user.id)
          .eq("log_date", todayKey);

        if (logError) throw logError;

        if (cancelled) return;

        const logs = logRows || [];

        const loadedHabits: Habit[] = (habitRows || []).map((habit) => {
          const log = logs.find((item) => item.habit_id === habit.id);

          return {
            id: habit.id,
            name: habit.name,
            category: habit.category as Category,
            completed:
              habit.name === "Drink 8 glasses of water"
                ? (log?.water_glasses || 0) === 8
                : log?.completed || false,
          };
        });

        const waterHabit = loadedHabits.find(
          (habit) => habit.name === "Drink 8 glasses of water"
        );

        const waterLog = waterHabit
          ? logs.find((item) => item.habit_id === waterHabit.id)
          : null;

        setHabits(loadedHabits);
        setWaterCount(waterLog?.water_glasses || 0);
      } catch (error) {
        console.error("Habit loading error:", error);

        if (!cancelled) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Could not load your habits. Please try again."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadHabits();

    return () => {
      cancelled = true;
    };
  }, [router, todayKey]);

  // Save daily habit progress.
  const saveHabitLog = async (
    habitId: string,
    completed: boolean,
    glasses = 0
  ) => {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      router.push("/login");
      throw new Error("Please log in again.");
    }

    const { error } = await supabase
      .from("habit_logs")
      .upsert(
        {
          user_id: user.id,
          habit_id: habitId,
          log_date: todayKey,
          completed,
          water_glasses: glasses,
        },
        {
          onConflict: "user_id,habit_id,log_date",
        }
      );

    if (error) throw error;
  };

  const completedCount = habits.filter((habit) =>
    habit.name === "Drink 8 glasses of water"
      ? waterCount === 8
      : habit.completed
  ).length;

  const totalCount = habits.length;
  const percentage =
    totalCount === 0
      ? 0
      : Math.round((completedCount / totalCount) * 100);

  const toggleHabit = async (id: string) => {
    const habit = habits.find((item) => item.id === id);
    if (!habit) return;

    const nextCompleted = !habit.completed;

    setSaving(true);
    setErrorMessage("");

    try {
      await saveHabitLog(id, nextCompleted);

      setHabits((previous) =>
        previous.map((item) =>
          item.id === id
            ? { ...item, completed: nextCompleted }
            : item
        )
      );
    } catch (error) {
      console.error(error);
      setErrorMessage("Could not save this habit. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const updateWater = async (nextCount: number, habitId: string) => {
    setSaving(true);
    setErrorMessage("");

    try {
      await saveHabitLog(habitId, nextCount === 8, nextCount);

      setWaterCount(nextCount);

      setHabits((previous) =>
        previous.map((habit) =>
          habit.id === habitId
            ? { ...habit, completed: nextCount === 8 }
            : habit
        )
      );
    } catch (error) {
      console.error(error);
      setErrorMessage("Could not save your water intake. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const addHabit = async () => {
    if (!newHabit.trim()) return;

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
        .from("habits")
        .insert({
          user_id: user.id,
          name: newHabit.trim(),
          category: newCategory,
        })
        .select("id, name, category")
        .single();

      if (error) throw error;

      setHabits((previous) => [
        ...previous,
        {
          id: data.id,
          name: data.name,
          category: data.category as Category,
          completed: false,
        },
      ]);

      setNewHabit("");
      setShowAddForm(false);
    } catch (error) {
      console.error(error);
      setErrorMessage("Could not add your habit. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const deleteHabit = async (id: string) => {
    setSaving(true);
    setErrorMessage("");

    try {
      const { error } = await supabase
        .from("habits")
        .update({ is_active: false })
        .eq("id", id);

      if (error) throw error;

      setHabits((previous) =>
        previous.filter((habit) => habit.id !== id)
      );
    } catch (error) {
      console.error(error);
      setErrorMessage("Could not delete this habit. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const saveEdit = async (id: string) => {
    if (!editingName.trim()) return;

    setSaving(true);
    setErrorMessage("");

    try {
      const { error } = await supabase
        .from("habits")
        .update({ name: editingName.trim() })
        .eq("id", id);

      if (error) throw error;

      setHabits((previous) =>
        previous.map((habit) =>
          habit.id === id
            ? { ...habit, name: editingName.trim() }
            : habit
        )
      );

      setEditingId(null);
      setEditingName("");
    } catch (error) {
      console.error(error);
      setErrorMessage("Could not update this habit. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F1DF] px-4 text-[#405447]">
        <p className="font-serif text-2xl">Loading your habits... ♡</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F1DF] px-4 py-8 text-[#405447] sm:px-8">
      <div className="mx-auto max-w-5xl">

        <a
          href="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#806E63] transition hover:text-[#405447]"
        >
          ← Back to dashboard
        </a>

        <header className="mb-8">
          <p className="mb-2 text-sm tracking-[0.2em] text-[#A7837B] uppercase">
            A little progress every day
          </p>

          <h1 className="font-serif text-4xl font-semibold sm:text-5xl">
            Today's habits<span className="text-[#C58F91]">.</span>
          </h1>

          <p className="mt-3 text-[#806E63]">{today}</p>

          <p className="mt-3 max-w-xl text-[#806E63]">
            Small steps, every day. You don't have to be perfect.
            Just keep showing up for yourself. ♡
          </p>
        </header>

        {errorMessage && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {/* Progress card */}
        <section className="mb-8 rounded-3xl bg-[#DCE6D5] p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-[#61715F]">Your daily progress</p>
              <h2 className="mt-2 font-serif text-3xl">
                {completedCount} of {totalCount} completed
              </h2>
            </div>

            <div className="text-right">
              <p className="font-serif text-4xl font-semibold">
                {percentage}%
              </p>
              <p className="text-sm text-[#61715F]">Keep going!</p>
            </div>
          </div>

          <div className="mt-6 h-3 overflow-hidden rounded-full bg-white/70">
            <div
              className="h-full rounded-full bg-[#789477] transition-all duration-500"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </section>

        {/* View selector */}
        <div className="mb-6 flex flex-wrap gap-2">
          {["Daily", "Weekly", "Monthly", "Yearly"].map((item) => (
            <button
              key={item}
              onClick={() => setView(item)}
              className={`rounded-full px-5 py-2 text-sm transition ${
                view === item
                  ? "bg-[#405447] text-white"
                  : "bg-white/70 text-[#806E63] hover:bg-[#EBCFD0]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {view === "Daily" ? (
          <>
            {/* Add habit */}
            <div className="mb-6 flex justify-end">
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="rounded-full bg-[#405447] px-5 py-3 text-sm text-white transition hover:bg-[#526B59]"
              >
                {showAddForm ? "Cancel" : "+ Add a habit"}
              </button>
            </div>

            {showAddForm && (
              <section className="mb-8 rounded-3xl bg-white/80 p-6 shadow-sm">
                <h2 className="mb-4 font-serif text-2xl">
                  A new little habit
                </h2>

                <input
                  value={newHabit}
                  onChange={(event) => setNewHabit(event.target.value)}
                  placeholder="Write your habit..."
                  className="mb-4 w-full rounded-xl border border-[#E6DCD0] bg-[#FFFCF6] px-4 py-3 outline-none focus:border-[#A7837B]"
                />

                <select
                  value={newCategory}
                  onChange={(event) =>
                    setNewCategory(event.target.value as Category)
                  }
                  className="mb-4 w-full rounded-xl border border-[#E6DCD0] bg-[#FFFCF6] px-4 py-3 outline-none"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>

                <button
                  onClick={addHabit}
                  disabled={saving || !newHabit.trim()}
                  className="rounded-full bg-[#405447] px-6 py-3 text-white disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save habit"}
                </button>
              </section>
            )}

            {/* Habit categories */}
            <div className="space-y-6">
              {categories.map((category) => {
                const categoryHabits = habits.filter(
                  (habit) => habit.category === category
                );

                if (categoryHabits.length === 0) return null;

                return (
                  <section
                    key={category}
                    className="rounded-3xl bg-white/75 p-5 shadow-sm sm:p-7"
                  >
                    <h2 className="mb-5 font-serif text-2xl">
                      {category}
                    </h2>

                    <div className="space-y-4">
                      {categoryHabits.map((habit) => (
                        <div
                          key={habit.id}
                          className="rounded-2xl bg-[#F8F1DF]/65 p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex min-w-0 flex-1 items-center gap-3">
                              {habit.name !== "Drink 8 glasses of water" && (
                                <input
                                  type="checkbox"
                                  checked={habit.completed}
                                  onChange={() => toggleHabit(habit.id)}
                                  disabled={saving}
                                  className="h-5 w-5 shrink-0 accent-[#789477]"
                                />
                              )}

                              <div className="min-w-0 flex-1">
                                {editingId === habit.id ? (
                                  <div className="flex flex-wrap gap-2">
                                    <input
                                      value={editingName}
                                      onChange={(event) =>
                                        setEditingName(event.target.value)
                                      }
                                      className="min-w-0 flex-1 rounded-lg border border-[#D8C8B8] bg-white px-3 py-2"
                                    />
                                    <button
                                      onClick={() => saveEdit(habit.id)}
                                      disabled={saving}
                                      className="text-sm text-[#527354]"
                                    >
                                      Save
                                    </button>
                                  </div>
                                ) : (
                                  <p
                                    className={`font-medium ${
                                      habit.completed
                                        ? "text-[#9B9B8D] line-through"
                                        : ""
                                    }`}
                                  >
                                    {habit.name}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-3 text-sm">
                              <button
                                onClick={() => {
                                  setEditingId(habit.id);
                                  setEditingName(habit.name);
                                }}
                                className="text-[#806E63] hover:text-[#405447]"
                              >
                                Edit
                              </button>

                              <button
                                onClick={() => deleteHabit(habit.id)}
                                disabled={saving}
                                className="text-[#B47C7C] hover:text-[#914D4D]"
                              >
                                Delete
                              </button>
                            </div>
                          </div>

                          {/* Interactive water glasses */}
                          {habit.name === "Drink 8 glasses of water" && (
                            <div className="mt-5 rounded-2xl bg-[#E8F1F3] p-4 sm:p-5">
                              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <p className="font-medium text-[#456575]">
                                    Your water intake
                                  </p>
                                  <p className="text-sm text-[#718C98]">
                                    Tap a glass whenever you drink water.
                                  </p>
                                </div>

                                <p className="font-serif text-2xl font-semibold text-[#527F96]">
                                  {waterCount}/8
                                </p>
                              </div>

                              <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
                                {Array.from({ length: 8 }, (_, index) => {
                                  const filled = index < waterCount;

                                  return (
                                    <button
                                      key={index}
                                      type="button"
                                      disabled={saving}
                                      aria-label={`Glass ${index + 1}, ${
                                        filled ? "filled" : "empty"
                                      }`}
                                      aria-pressed={filled}
                                      onClick={() =>
                                        updateWater(
                                          filled ? index : index + 1,
                                          habit.id
                                        )
                                      }
                                      className="group flex flex-col items-center gap-2 rounded-xl p-2 transition hover:bg-white/70 focus:outline-none focus:ring-2 focus:ring-[#77A9BE] disabled:opacity-60"
                                    >
                                      <svg
                                        viewBox="0 0 48 60"
                                        className="h-12 w-10 transition-transform group-hover:scale-110"
                                        aria-hidden="true"
                                      >
                                        <defs>
                                          <clipPath id={`glass-${habit.id}-${index}`}>
                                            <path d="M8 5 L40 5 L35 54 Q24 58 13 54 Z" />
                                          </clipPath>
                                        </defs>

                                        <path
                                          d="M8 5 L40 5 L35 54 Q24 58 13 54 Z"
                                          fill="#FFFFFF"
                                          fillOpacity="0.75"
                                          stroke="#7199AA"
                                          strokeWidth="2.5"
                                        />

                                        {filled && (
                                          <rect
                                            x="5"
                                            y="20"
                                            width="38"
                                            height="40"
                                            fill="#72B5D0"
                                            clipPath={`url(#glass-${habit.id}-${index})`}
                                          />
                                        )}
                                      </svg>

                                      <span className="text-xs text-[#648495]">
                                        {index + 1}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>

                              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                                <p className="text-sm text-[#527F96]">
                                  {waterCount === 8
                                    ? "Wonderful! You've reached your water goal! ♡"
                                    : waterCount === 0
                                      ? "Let's start with your first glass!"
                                      : `${8 - waterCount} more ${
                                          8 - waterCount === 1
                                            ? "glass"
                                            : "glasses"
                                        } to go!`}
                                </p>

                                <button
                                  type="button"
                                  disabled={saving}
                                  onClick={() => updateWater(0, habit.id)}
                                  className="text-xs text-[#718C98] underline hover:text-[#405447]"
                                >
                                  Reset
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>

            <p className="mt-8 text-center text-sm text-[#9A8579]">
              Every little step counts. Be proud of yourself. ♡
            </p>
          </>
        ) : (
          <section className="rounded-3xl bg-white/75 p-8 text-center shadow-sm">
            <p className="mb-3 text-3xl">🌷</p>
            <h2 className="font-serif text-2xl">
              {view} habit history
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#806E63]">
              Your {view.toLowerCase()} progress and habit history will
              be available in a future update.
            </p>
          </section>
        )}

        <footer className="mt-12 border-t border-[#E5D8C7] py-6 text-center">
          <p className="font-serif text-lg text-[#806E63]">
            dear diary<span className="text-[#C58F91]">.</span>
          </p>
          <p className="mt-1 text-xs text-[#A18C80]">
            Becoming a little better, one day at a time.
          </p>
        </footer>
      </div>
    </main>
  );
}
