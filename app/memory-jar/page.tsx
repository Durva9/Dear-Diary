
"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/utils/supabase/client";

type Photo = {
  photo_date: string;
  google_drive_file_id: string;
};

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function MemoryJarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date(2000, 0, 1));
  const [today, setToday] = useState<Date | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyDate, setBusyDate] = useState<string | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [userId, setUserId] = useState<string | null>(null);

  const [selectedYear, setSelectedYear] = useState(2000);
  const [availableYears, setAvailableYears] = useState<number[]>([]);
  const [exporting, setExporting] = useState(false);

  const supabase = useMemo(() => createClient(), []);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const monthName = currentMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;

  const currentMonthIndex = today
    ? today.getFullYear() * 12 + today.getMonth()
    : 0;

  const displayedMonthIndex = year * 12 + month;

  const isCurrentOrPastMonth =
    today !== null && displayedMonthIndex <= currentMonthIndex;

  useEffect(() => {
    const now = new Date();

    setToday(now);
    setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedYear(now.getFullYear());
  }, []);

  useEffect(() => {
    async function loadUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        setUserId(user.id);
      } else {
        window.location.href = "/login";
      }
    }

    loadUser();
  }, [supabase]);

  useEffect(() => {
    if (!userId) return;

    async function loadAvailableYears() {
      const { data, error } = await supabase
        .from("memory_jar_photos")
        .select("photo_date")
        .eq("user_id", userId)
        .order("photo_date", { ascending: true });

      if (error) {
        console.error("Unable to load memory years:", error);
        return;
      }

      const currentYear = new Date().getFullYear();

      const firstYear = data?.length
        ? Number(data[0].photo_date.slice(0, 4))
        : currentYear;

      const years: number[] = [];

      for (let y = currentYear; y >= firstYear; y--) {
        years.push(y);
      }

      setAvailableYears(years);
    }

    loadAvailableYears();
  }, [supabase, userId]);

  useEffect(() => {
    if (!userId || !today) return;

    async function loadPhotos() {
      setLoading(true);
      setMessage("");

      const startDate = `${year}-${String(month + 1).padStart(2, "0")}-01`;
      const endDate = `${year}-${String(month + 1).padStart(2, "0")}-${daysInMonth}`;

      const { data, error } = await supabase
        .from("memory_jar_photos")
        .select("photo_date, google_drive_file_id")
        .eq("user_id", userId)
        .gte("photo_date", startDate)
        .lte("photo_date", endDate);

      if (error) {
        setMessage("Unable to load your memories. Please try again.");
      } else {
        setPhotos(data || []);
      }

      setLoading(false);
    }

    loadPhotos();
  }, [supabase, userId, year, month, daysInMonth, today]);

  function dateForDay(
    day: number,
    targetYear = year,
    targetMonth = month
  ) {
    return `${targetYear}-${String(targetMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }

  function photoExists(date: string) {
    return photos.some((photo) => photo.photo_date === date);
  }

  async function refreshPhotos() {
    if (!userId) return;

    const startDate = `${year}-${String(month + 1).padStart(2, "0")}-01`;
    const endDate = `${year}-${String(month + 1).padStart(2, "0")}-${daysInMonth}`;

    const { data, error } = await supabase
      .from("memory_jar_photos")
      .select("photo_date, google_drive_file_id")
      .eq("user_id", userId)
      .gte("photo_date", startDate)
      .lte("photo_date", endDate);

    if (error) {
      throw new Error("Unable to refresh your calendar.");
    }

    setPhotos(data || []);
  }

  async function uploadPhoto(date: string, file: File) {
    if (!userId) return;

    if (file.size > 10 * 1024 * 1024) {
      setMessage("Please choose a photo smaller than 10 MB.");
      return;
    }

    setBusyDate(date);
    setMessage("");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("date", date);

    try {
      const response = await fetch("/api/google/upload", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Upload failed.");
      }

      await refreshPhotos();
      setMessage("Your memory has been saved! ♡");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setBusyDate(null);
    }
  }

  async function deletePhoto(date: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this memory?"
    );

    if (!confirmed) return;

    setBusyDate(date);
    setMessage("");

    try {
      const response = await fetch("/api/google/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to delete photo.");
      }

      setPhotos((previous) =>
        previous.filter((photo) => photo.photo_date !== date)
      );

      setSelectedPhoto(null);
      setMessage("Memory deleted.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setBusyDate(null);
    }
  }

  function changeMonth(direction: number) {
    setCurrentMonth(new Date(year, month + direction, 1));
    setSelectedPhoto(null);
    setMessage("");
  }

  async function getPhotosForMonth(
    targetYear: number,
    targetMonth: number
  ): Promise<Photo[]> {
    if (!userId) throw new Error("Please log in again.");

    const startDate = `${targetYear}-${String(targetMonth + 1).padStart(2, "0")}-01`;
    const endDay = new Date(targetYear, targetMonth + 1, 0).getDate();
    const endDate = `${targetYear}-${String(targetMonth + 1).padStart(2, "0")}-${endDay}`;

    const { data, error } = await supabase
      .from("memory_jar_photos")
      .select("photo_date, google_drive_file_id")
      .eq("user_id", userId)
      .gte("photo_date", startDate)
      .lte("photo_date", endDate);

    if (error) throw error;

    return data || [];
  }

  async function createMonthCanvas(
    targetYear: number,
    targetMonth: number,
    monthPhotos: Photo[]
  ) {
    const html2canvas = (await import("html2canvas")).default;

    const container = document.createElement("div");

    container.style.width = "1120px";
    container.style.height = "790px";
    container.style.position = "fixed";
    container.style.left = "-2000px";
    container.style.top = "0";
    container.style.background = "#FFFCF5";
    container.style.padding = "30px";
    container.style.boxSizing = "border-box";
    container.style.fontFamily = "Georgia, serif";
    container.style.color = "#405447";

    const heading = document.createElement("div");
    heading.style.textAlign = "center";
    heading.style.marginBottom = "15px";

    const smallHeading = document.createElement("div");
    smallHeading.textContent = "LITTLE MOMENTS, FOREVER";
    smallHeading.style.fontSize = "12px";
    smallHeading.style.letterSpacing = "5px";
    smallHeading.style.color = "#A58C83";

    const title = document.createElement("h1");
    title.textContent = new Date(
      targetYear,
      targetMonth,
      1
    ).toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });
    title.style.fontSize = "38px";
    title.style.fontWeight = "normal";
    title.style.margin = "8px 0";

    heading.appendChild(smallHeading);
    heading.appendChild(title);
    container.appendChild(heading);

    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(7, minmax(0, 1fr))";
    grid.style.gap = "6px";

    const totalDays = new Date(
      targetYear,
      targetMonth + 1,
      0
    ).getDate();

    const startingDay =
      (new Date(targetYear, targetMonth, 1).getDay() + 6) % 7;

    const totalCells = startingDay + totalDays;
    const weekRows = Math.ceil(totalCells / 7);

    grid.style.gridTemplateRows =
      `28px repeat(${weekRows}, minmax(0, 1fr))`;

    grid.style.height = "650px";

    WEEKDAYS.forEach((day) => {
      const weekday = document.createElement("div");
      weekday.textContent = day;
      weekday.style.textAlign = "center";
      weekday.style.fontSize = "15px";
      weekday.style.fontWeight = "bold";
      weekday.style.color = "#806E63";
      grid.appendChild(weekday);
    });

    const photoDates = new Set(
      monthPhotos.map((photo) => photo.photo_date)
    );

    for (let cell = 0; cell < totalCells; cell++) {
      const day = cell - startingDay + 1;

      const dateCell = document.createElement("div");

      dateCell.style.background = "#FAF6EF";
      dateCell.style.border = "1px solid #EEE3D9";
      dateCell.style.borderRadius = "10px";
      dateCell.style.padding = "6px";
      dateCell.style.overflow = "hidden";
      dateCell.style.boxSizing = "border-box";
      dateCell.style.minHeight = "0";

      if (day < 1) {
        dateCell.style.background = "transparent";
        dateCell.style.border = "none";
      } else {
        const date = dateForDay(day, targetYear, targetMonth);

        const number = document.createElement("div");
        number.textContent = String(day);
        number.style.fontSize = "14px";
        number.style.fontWeight = "bold";
        number.style.marginBottom = "3px";
        dateCell.appendChild(number);

        if (photoDates.has(date)) {
          const photo = document.createElement("img");

          photo.src = `/api/google/photo?date=${date}`;
          photo.alt = `Memory from ${date}`;
          photo.style.width = "100%";
          photo.style.height = "75px";
          photo.style.objectFit = "cover";
          photo.style.borderRadius = "6px";

          dateCell.appendChild(photo);
        }
      }

      grid.appendChild(dateCell);
    }

    container.appendChild(grid);
    document.body.appendChild(container);

    try {
      const images = Array.from(container.querySelectorAll("img"));

      await Promise.all(
        images.map(
          (img) =>
            new Promise<void>((resolve) => {
              if (img.complete) {
                resolve();
              } else {
                img.onload = () => resolve();
                img.onerror = () => resolve();
              }
            })
        )
      );

      const canvas = await html2canvas(container, {
        scale: 2,
        backgroundColor: "#FFFCF5",
        useCORS: true,
        width: 1120,
        height: 790,
        windowWidth: 1120,
        windowHeight: 790,
      });

      return canvas;
    } finally {
      document.body.removeChild(container);
    }
  }

  async function downloadMonthlyPDF() {
    if (exporting || loading) return;

    setExporting(true);
    setMessage("");

    try {
      const { jsPDF } = await import("jspdf");

      const monthPhotos = await getPhotosForMonth(year, month);

      const canvas = await createMonthCanvas(
        year,
        month,
        monthPhotos
      );

      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });

      pdf.addImage(
        canvas.toDataURL("image/jpeg", 0.95),
        "JPEG",
        0,
        0,
        297,
        210
      );

      pdf.save(
        `Memory-Jar-${year}-${String(month + 1).padStart(2, "0")}.pdf`
      );

      setMessage("Your monthly Memory Jar PDF is ready! ♡");
    } catch (error) {
      console.error("Monthly PDF error:", error);
      setMessage("Unable to create the monthly PDF. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  async function downloadYearlyPDF() {
    if (exporting) return;

    setExporting(true);
    setMessage("");

    try {
      const { jsPDF } = await import("jspdf");

      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });

      for (let monthIndex = 0; monthIndex < 12; monthIndex++) {
        const monthPhotos = await getPhotosForMonth(
          selectedYear,
          monthIndex
        );

        const canvas = await createMonthCanvas(
          selectedYear,
          monthIndex,
          monthPhotos
        );

        if (monthIndex > 0) {
          pdf.addPage("a4", "landscape");
        }

        pdf.addImage(
          canvas.toDataURL("image/jpeg", 0.95),
          "JPEG",
          0,
          0,
          297,
          210
        );
      }

      pdf.save(`Memory-Jar-${selectedYear}.pdf`);

      setMessage("Your yearly Memory Jar PDF is ready! ♡");
    } catch (error) {
      console.error("Yearly PDF error:", error);
      setMessage("Unable to create the yearly PDF. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F8F1DF] px-4 py-8 text-[#806E63] sm:px-8">
      <div className="mx-auto max-w-6xl">

        <a
          href="/dashboard"
          className="inline-block text-sm font-medium text-[#526B58] hover:underline"
        >
          ← Back to Dashboard
        </a>

        <header className="mb-8 mt-7 text-center">
          <p className="mb-2 text-sm tracking-[0.3em] text-[#A58C83]">
            LITTLE MOMENTS, FOREVER
          </p>

          <h1 className="font-serif text-4xl text-[#405447] sm:text-5xl">
            Memory Jar ♡
          </h1>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-6">
            A little corner to collect the moments that make life beautiful.
            One photograph, one day at a time.
          </p>
        </header>

        {/* CALENDAR */}

        <section className="rounded-3xl border border-[#E8DCD0] bg-[#FFFCF5] p-4 shadow-sm sm:p-7">

          <div className="mb-7 flex items-center justify-between gap-3">
            <button
              onClick={() => changeMonth(-1)}
              className="rounded-full bg-[#EBCFD0] px-4 py-2 text-sm text-[#654F50] hover:opacity-80"
            >
              ← Previous
            </button>

            <h2 className="text-center font-serif text-xl text-[#405447] sm:text-2xl">
              {monthName}
            </h2>

            <button
              onClick={() => changeMonth(1)}
              disabled={!today || displayedMonthIndex >= currentMonthIndex}
              className="rounded-full bg-[#DCE6D5] px-4 py-2 text-sm text-[#405447] hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next →
            </button>
          </div>

          {message && (
            <p className="mb-4 rounded-xl bg-[#F3E8E2] p-3 text-center text-sm">
              {message}
            </p>
          )}

          <div className="grid grid-cols-7 gap-1.5 sm:gap-3">

            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-2 text-center text-xs font-semibold text-[#8C796F] sm:text-sm"
              >
                {day}
              </div>
            ))}

            {Array.from({ length: firstDay }).map((_, index) => (
              <div key={`empty-${index}`} />
            ))}

            {Array.from({ length: daysInMonth }, (_, index) => {
              const day = index + 1;
              const date = dateForDay(day);
              const hasPhoto = photoExists(date);

              const isToday =
                today !== null &&
                today.getFullYear() === year &&
                today.getMonth() === month &&
                today.getDate() === day;

              const photoUrl = `/api/google/photo?date=${date}`;

              return (
                <div
                  key={date}
                  className={`relative flex min-h-28 flex-col overflow-hidden rounded-xl border p-1.5 sm:min-h-40 sm:p-2 ${
                    isToday
                      ? "border-[#9AAE91] bg-[#EEF2E8]"
                      : "border-[#EEE3D9] bg-[#FAF6EF]"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#66594F] sm:text-sm">
                      {day}
                    </span>

                    {isToday && (
                      <span className="text-[9px] text-[#68816A] sm:text-xs">
                        Today
                      </span>
                    )}
                  </div>

                  {hasPhoto ? (
                    <>
                      <button
                        onClick={() => setSelectedPhoto(date)}
                        className="relative flex-1 overflow-hidden rounded-lg"
                        aria-label={`View memory from ${date}`}
                      >
                        <img
                          src={photoUrl}
                          alt={`Memory from ${date}`}
                          className="h-full min-h-16 w-full rounded-lg object-cover sm:min-h-24"
                        />
                      </button>

                      <div className="mt-1 flex justify-center">
                        <button
                          onClick={() => deletePhoto(date)}
                          disabled={busyDate === date}
                          className="text-[10px] text-[#AD7777] underline disabled:opacity-50 sm:text-xs"
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  ) : (
                    <label
                      className={`flex flex-1 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#DDCEC0] bg-white/60 px-1 text-center hover:bg-[#F5EEE5] ${
                        !isCurrentOrPastMonth
                          ? "pointer-events-none opacity-40"
                          : ""
                      }`}
                    >
                      <span className="text-xl text-[#B99D91]">+</span>

                      <span className="mt-1 text-[9px] sm:text-xs">
                        Add memory
                      </span>

                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        disabled={
                          !isCurrentOrPastMonth || busyDate === date
                        }
                        onChange={(event) => {
                          const file = event.target.files?.[0];

                          if (file) uploadPhoto(date, file);

                          event.target.value = "";
                        }}
                      />
                    </label>
                  )}

                  {busyDate === date && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/80 text-xs">
                      Please wait...
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {loading && (
            <p className="py-5 text-center text-sm">
              Gathering your memories...
            </p>
          )}

        </section>

        {/* MONTHLY AND YEARLY PDF DOWNLOADS */}

        <section className="mt-6 rounded-3xl border border-[#E8DCD0] bg-[#FFFCF5] p-4 shadow-sm sm:p-6">
          <h2 className="mb-4 text-center font-serif text-2xl text-[#405447]">
            Keep your memories forever ♡
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">

            <div className="rounded-2xl bg-[#EBCFD0]/40 p-4">
              <h3 className="font-serif text-xl text-[#654F50]">
                Monthly memories
              </h3>

              <p className="mb-4 mt-2 text-sm">
                Download the complete displayed month on one PDF page.
              </p>

              <button
                onClick={downloadMonthlyPDF}
                disabled={exporting || loading}
                className="w-full rounded-full bg-[#EBCFD0] px-4 py-3 text-sm font-medium text-[#654F50] hover:opacity-80 disabled:opacity-50"
              >
                Download Monthly PDF
              </button>
            </div>

            <div className="rounded-2xl bg-[#DCE6D5]/60 p-4">
              <h3 className="font-serif text-xl text-[#405447]">
                Yearly memories
              </h3>

              <p className="mb-3 mt-2 text-sm">
                Download a complete year with one month on each page.
              </p>

              <label className="mb-2 block text-sm font-medium">
                Select year
              </label>

              <select
                value={selectedYear}
                onChange={(event) =>
                  setSelectedYear(Number(event.target.value))
                }
                className="mb-3 w-full rounded-xl border border-[#C8D5C0] bg-white px-3 py-2 text-sm text-[#405447]"
              >
                {availableYears.map((availableYear) => (
                  <option key={availableYear} value={availableYear}>
                    {availableYear}
                  </option>
                ))}
              </select>

              <button
                onClick={downloadYearlyPDF}
                disabled={exporting || availableYears.length === 0}
                className="w-full rounded-full bg-[#C9D8C1] px-4 py-3 text-sm font-medium text-[#405447] hover:opacity-80 disabled:opacity-50"
              >
                Download Yearly PDF
              </button>
            </div>

          </div>

          {exporting && (
            <p className="mt-4 text-center text-sm text-[#68816A]">
              Preparing your beautiful PDF. Please wait...
            </p>
          )}
        </section>

        <p className="mt-6 text-center text-xs text-[#9A887C]">
          Every little moment deserves a place in your jar. ♡
        </p>
      </div>

      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl rounded-2xl bg-[#FFFCF5] p-3 sm:p-5"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              onClick={() => setSelectedPhoto(null)}
              className="mb-3 ml-auto block rounded-full bg-[#EBCFD0] px-4 py-2 text-sm text-[#654F50]"
            >
              Close ✕
            </button>

            <img
              src={`/api/google/photo?date=${selectedPhoto}`}
              alt={`Memory from ${selectedPhoto}`}
              className="max-h-[75vh] w-full rounded-xl object-contain"
            />

            <p className="mt-3 text-center text-sm text-[#806E63]">
              {new Date(`${selectedPhoto}T00:00:00`).toLocaleDateString(
                "en-IN",
                {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }
              )}
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
