
"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/utils/supabase/client";

type PlannerEvent = {
  id: string;
  title: string;
  event_date: string;
  event_time: string | null;
  category: string;
  priority: "low" | "medium" | "high";
  completed: boolean;
  notes: string | null;
};

const supabase = createClient();

const categories = [
  "Personal",
  "Work",
  "Study",
  "Health",
  "Family",
  "Other",
];

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime(time: string | null) {
  if (!time) return "No time set";

  const [hours, minutes] = time.split(":");
  const date = new Date();
  date.setHours(Number(hours), Number(minutes));

  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default function PlannerPage() {
  const today = new Date();

  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const [events, setEvents] = useState<PlannerEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [editingEvent, setEditingEvent] = useState<PlannerEvent | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState(dateKey(today));
  const [eventTime, setEventTime] = useState("");
  const [category, setCategory] = useState("Personal");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [notes, setNotes] = useState("");

  const monthKey = `${currentMonth.getFullYear()}-${String(
    currentMonth.getMonth() + 1
  ).padStart(2, "0")}`;

  const todayKey = dateKey(today);

  const monthName = currentMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const startingDay = (firstDay.getDay() + 6) % 7;

    const days: (Date | null)[] = [];

    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }

    for (let day = 1; day <= lastDay.getDate(); day++) {
      days.push(new Date(year, month, day));
    }

    while (days.length % 7 !== 0) {
      days.push(null);
    }

    return days;
  }, [currentMonth]);

  useEffect(() => {
    loadEvents();
  }, [monthKey]);

  async function loadEvents() {
    setLoading(true);
    setErrorMessage("");

    const startDate = `${monthKey}-01`;

    const lastDay = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + 1,
      0
    ).getDate();

    const endDate = `${monthKey}-${String(lastDay).padStart(2, "0")}`;

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setErrorMessage("Please log in to view your plans.");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("planner_events")
      .select("*")
      .eq("user_id", user.id)
      .gte("event_date", startDate)
      .lte("event_date", endDate)
      .order("event_date")
      .order("event_time");

    if (error) {
      setErrorMessage(error.message);
    } else {
      setEvents((data || []) as PlannerEvent[]);
    }

    setLoading(false);
  }

  function getDayEvents(date: string) {
    return events.filter((event) => event.event_date === date);
  }

  function openAddForm(date: string) {
    setEditingEvent(null);
    setTitle("");
    setEventDate(date);
    setEventTime("");
    setCategory("Personal");
    setPriority("medium");
    setNotes("");
    setErrorMessage("");
    setShowForm(true);
  }

  function openEditForm(event: PlannerEvent) {
    setEditingEvent(event);
    setTitle(event.title);
    setEventDate(event.event_date);
    setEventTime(event.event_time || "");
    setCategory(event.category || "Personal");
    setPriority(event.priority || "medium");
    setNotes(event.notes || "");
    setErrorMessage("");
    setShowForm(true);
  }

  async function saveEvent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!title.trim()) {
      setErrorMessage("Please enter a plan title.");
      return;
    }

    setSaving(true);
    setErrorMessage("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setErrorMessage("Please log in again.");
      setSaving(false);
      return;
    }

    const eventData = {
      title: title.trim(),
      event_date: eventDate,
      event_time: eventTime || null,
      category,
      priority,
      notes: notes.trim() || null,
      user_id: user.id,
    };

    let error;

    if (editingEvent) {
      const result = await supabase
        .from("planner_events")
        .update(eventData)
        .eq("id", editingEvent.id)
        .eq("user_id", user.id);

      error = result.error;
    } else {
      const result = await supabase
        .from("planner_events")
        .insert(eventData);

      error = result.error;
    }

    if (error) {
      setErrorMessage(error.message);
      setSaving(false);
      return;
    }

    setSaving(false);
    setShowForm(false);
    setEditingEvent(null);

    await loadEvents();
    setSelectedDate(eventDate);
  }

  async function deleteEvent(event: PlannerEvent) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${event.title}"?`
    );

    if (!confirmed) return;

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase
      .from("planner_events")
      .delete()
      .eq("id", event.id)
      .eq("user_id", user.id);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    await loadEvents();
  }

  async function toggleCompleted(event: PlannerEvent) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase
      .from("planner_events")
      .update({ completed: !event.completed })
      .eq("id", event.id)
      .eq("user_id", user.id);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    await loadEvents();
  }

  function changeMonth(amount: number) {
    setCurrentMonth(
      new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth() + amount,
        1
      )
    );
    setSelectedDate(null);
  }

  function goToToday() {
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(todayKey);
  }

  const selectedDayEvents = selectedDate
    ? getDayEvents(selectedDate)
    : [];

  const priorityColor = {
    low: "bg-[#DCE6D5] text-[#405447]",
    medium: "bg-[#F8E8C9] text-[#806E63]",
    high: "bg-[#EBCFD0] text-[#80575B]",
  };

  return (
    <main className="min-h-screen bg-[#F8F1DF] px-4 py-8 text-[#405447] sm:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Back to Dashboard */}
        <div className="mb-6">
          <a
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-full bg-white/80 px-5 py-2.5 text-sm text-[#405447] shadow-sm transition hover:bg-[#EBCFD0]"
          >
            ← Back to Dashboard
          </a>
        </div>

        {/* Header */}
        <div className="mb-8">
          <p className="mb-2 text-sm tracking-widest text-[#A18B7D]">
            YOUR LITTLE PLANS
          </p>

          <h1 className="font-serif text-4xl font-bold sm:text-5xl">
            Planner<span className="text-[#C58F91]">.</span>
          </h1>

          <p className="mt-3 text-[#806E63]">
            Make space for everything you want to do.
          </p>
        </div>

        {/* Calendar */}
        <section className="rounded-3xl bg-white/80 p-4 shadow-sm sm:p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold">
                {monthName}
              </h2>
              <p className="mt-1 text-sm text-[#A18B7D]">
                Your month, at your own pace.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => changeMonth(-1)}
                className="rounded-full bg-[#F8F1DF] px-4 py-2 hover:bg-[#EBCFD0]"
                aria-label="Previous month"
              >
                ←
              </button>

              <button
                onClick={goToToday}
                className="rounded-full bg-[#DCE6D5] px-4 py-2 text-sm"
              >
                Today
              </button>

              <button
                onClick={() => changeMonth(1)}
                className="rounded-full bg-[#F8F1DF] px-4 py-2 hover:bg-[#EBCFD0]"
                aria-label="Next month"
              >
                →
              </button>
            </div>
          </div>

          {/* Weekdays */}
          <div className="mb-2 grid grid-cols-7 gap-1 sm:gap-2">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
              (day) => (
                <div
                  key={day}
                  className="py-2 text-center text-xs font-semibold text-[#A18B7D] sm:text-sm"
                >
                  {day}
                </div>
              )
            )}
          </div>

          {/* Calendar dates */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {calendarDays.map((date, index) => {
              if (!date) {
                return (
                  <div
                    key={`empty-${index}`}
                    className="min-h-24 rounded-xl sm:min-h-32"
                  />
                );
              }

              const key = dateKey(date);
              const dayEvents = getDayEvents(key);
              const isToday = key === todayKey;
              const isSelected = key === selectedDate;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedDate(key)}
                  className={`min-h-24 min-w-0 rounded-xl border p-1.5 text-left transition sm:min-h-32 sm:p-3 ${
                    isSelected
                      ? "border-[#C58F91] bg-[#F8E8E8]"
                      : isToday
                      ? "border-[#A9B99F] bg-[#F1F5ED]"
                      : "border-[#EFE8DB] bg-[#FFFEFB] hover:bg-[#F8F1DF]"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold sm:h-7 sm:w-7 sm:text-sm ${
                        isToday
                          ? "bg-[#405447] text-white"
                          : "text-[#806E63]"
                      }`}
                    >
                      {date.getDate()}
                    </span>

                    {dayEvents.length > 0 && (
                      <span className="text-[10px] text-[#A18B7D] sm:text-xs">
                        {dayEvents.length}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    {dayEvents.slice(0, 2).map((event) => (
                      <div
                        key={event.id}
                        className={`truncate rounded-md px-1 py-1 text-[9px] sm:px-2 sm:text-xs ${
                          event.completed
                            ? "bg-[#E9E6DF] text-[#A18B7D] line-through"
                            : event.priority === "high"
                            ? "bg-[#EBCFD0] text-[#80575B]"
                            : event.priority === "low"
                            ? "bg-[#DCE6D5] text-[#405447]"
                            : "bg-[#DAD4E9] text-[#625777]"
                        }`}
                      >
                        {event.event_time
                          ? `${event.event_time.slice(0, 5)} `
                          : ""}
                        {event.title}
                      </div>
                    ))}

                    {dayEvents.length > 2 && (
                      <p className="px-1 text-[9px] text-[#A18B7D] sm:text-xs">
                        +{dayEvents.length - 2} more
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-center text-xs text-[#A18B7D]">
            ♡ Tap any date to see all your plans for that day.
          </p>
        </section>

        {/* Monthly overview */}
        <section className="mt-6 rounded-3xl bg-white/80 p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl font-semibold">
                This month's plans
              </h2>
              <p className="mt-1 text-sm text-[#A18B7D]">
                Everything you have planned for {monthName}.
              </p>
            </div>

            <span className="rounded-full bg-[#DCE6D5] px-3 py-1 text-sm">
              {events.length} plans
            </span>
          </div>

          {events.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#A18B7D]">
              Nothing planned yet. Start with something small. ♡
            </p>
          ) : (
            <div className="space-y-3">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="flex flex-wrap items-center gap-3 rounded-2xl bg-[#FAF6ED] p-4"
                >
                  <button
                    type="button"
                    onClick={() => toggleCompleted(event)}
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                      event.completed
                        ? "border-[#789078] bg-[#789078] text-white"
                        : "border-[#B7AA9C]"
                    }`}
                    aria-label="Toggle completion"
                  >
                    {event.completed ? "✓" : ""}
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditForm(event)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p
                      className={`font-medium ${
                        event.completed
                          ? "text-[#A18B7D] line-through"
                          : ""
                      }`}
                    >
                      {event.title}
                    </p>

                    <p className="mt-1 text-xs text-[#A18B7D]">
                      {formatDate(event.event_date)} ·{" "}
                      {formatTime(event.event_time)} · {event.category}
                    </p>
                  </button>

                  <span
                    className={`rounded-full px-3 py-1 text-xs ${
                      priorityColor[event.priority]
                    }`}
                  >
                    {event.priority}
                  </span>

                  <button
                    type="button"
                    onClick={() => openEditForm(event)}
                    className="text-sm text-[#806E63] hover:text-[#C58F91]"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteEvent(event)}
                    className="text-sm text-[#B66F73] hover:text-[#80575B]"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {errorMessage && !showForm && (
          <p className="mt-4 rounded-xl bg-[#EBCFD0] p-3 text-sm text-[#80575B]">
            {errorMessage}
          </p>
        )}

        {loading && (
          <p className="mt-4 text-center text-sm text-[#A18B7D]">
            Loading your plans...
          </p>
        )}
      </div>

      {/* DAY DETAILS POPUP */}
      {selectedDate && !showForm && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#403B35]/40 p-4"
          onClick={() => setSelectedDate(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Plans for selected date"
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-[#FFFCF6] p-5 shadow-xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs tracking-widest text-[#A18B7D]">
                  YOUR DAY
                </p>

                <h2 className="mt-1 font-serif text-2xl font-semibold">
                  {formatDate(selectedDate)}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="rounded-full bg-[#F8F1DF] px-3 py-2"
                aria-label="Close popup"
              >
                ✕
              </button>
            </div>

            {selectedDayEvents.length === 0 ? (
              <div className="rounded-2xl bg-[#F8F1DF] px-4 py-8 text-center">
                <p className="font-serif text-lg">
                  A little space for you.
                </p>
                <p className="mt-2 text-sm text-[#A18B7D]">
                  You don't have any plans for this day yet.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedDayEvents.map((event) => (
                  <div
                    key={event.id}
                    className="rounded-2xl bg-[#F8F1DF] p-4"
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleCompleted(event)}
                        className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                          event.completed
                            ? "border-[#789078] bg-[#789078] text-white"
                            : "border-[#B7AA9C]"
                        }`}
                        aria-label="Toggle completion"
                      >
                        {event.completed ? "✓" : ""}
                      </button>

                      <div className="min-w-0 flex-1">
                        <h3
                          className={`font-medium ${
                            event.completed
                              ? "text-[#A18B7D] line-through"
                              : ""
                          }`}
                        >
                          {event.title}
                        </h3>

                        <p className="mt-1 text-sm text-[#806E63]">
                          {formatTime(event.event_time)}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <span className="rounded-full bg-white/80 px-3 py-1 text-xs text-[#806E63]">
                            {event.category}
                          </span>

                          <span
                            className={`rounded-full px-3 py-1 text-xs ${
                              priorityColor[event.priority]
                            }`}
                          >
                            {event.priority} priority
                          </span>
                        </div>

                        {event.notes && (
                          <p className="mt-3 whitespace-pre-wrap text-sm text-[#806E63]">
                            {event.notes}
                          </p>
                        )}

                        <div className="mt-4 flex gap-4 text-sm">
                          <button
                            type="button"
                            onClick={() => openEditForm(event)}
                            className="text-[#405447] underline"
                          >
                            Edit plan
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteEvent(event)}
                            className="text-[#B66F73] underline"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => openAddForm(selectedDate)}
              className="mt-5 w-full rounded-full bg-[#405447] px-5 py-3 text-sm font-medium text-white hover:bg-[#536B59]"
            >
              + Add a plan for this day
            </button>
          </section>
        </div>
      )}

      {/* ADD / EDIT PLAN POPUP */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#403B35]/40 p-4"
          onClick={() => setShowForm(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={editingEvent ? "Edit plan" : "Add plan"}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-[#FFFCF6] p-5 shadow-xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold">
                {editingEvent ? "Edit your plan" : "A new little plan"}
              </h2>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-full bg-[#F8F1DF] px-3 py-2"
                aria-label="Close form"
              >
                ✕
              </button>
            </div>

            <form onSubmit={saveEvent} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm text-[#806E63]">
                  What would you like to plan?
                </label>

                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Read a book, go shopping..."
                  required
                  className="w-full rounded-xl border border-[#E8DFD1] bg-white px-4 py-3 outline-none focus:border-[#C58F91]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm text-[#806E63]">
                  Date
                </label>

                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[#E8DFD1] bg-white px-4 py-3 outline-none focus:border-[#C58F91]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm text-[#806E63]">
                  Time (optional)
                </label>

                <input
                  type="time"
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                  className="w-full rounded-xl border border-[#E8DFD1] bg-white px-4 py-3 outline-none focus:border-[#C58F91]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm text-[#806E63]">
                  Category
                </label>

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-[#E8DFD1] bg-white px-4 py-3 outline-none"
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm text-[#806E63]">
                  Priority
                </label>

                <select
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as "low" | "medium" | "high")
                  }
                  className="w-full rounded-xl border border-[#E8DFD1] bg-white px-4 py-3 outline-none"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm text-[#806E63]">
                  Notes (optional)
                </label>

                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Add a few details..."
                  className="w-full resize-none rounded-xl border border-[#E8DFD1] bg-white px-4 py-3 outline-none focus:border-[#C58F91]"
                />
              </div>

              {errorMessage && (
                <p className="rounded-xl bg-[#EBCFD0] p-3 text-sm text-[#80575B]">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-full bg-[#405447] px-5 py-3 font-medium text-white hover:bg-[#536B59] disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingEvent
                  ? "Save changes"
                  : "Save my plan"}
              </button>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
