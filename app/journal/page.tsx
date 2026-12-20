
"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { jsPDF } from "jspdf";

type JournalEntry = {
  id?: string;
  entry_date: string;
  reflection_1: string;
  reflection_2: string;
  reflection_3: string;
  reflection_4: string;
  reflection_5: string;
  memory_1: string;
  memory_2: string;
  memory_3: string;
  memory_4: string;
  memory_5: string;
};

const questions = [
  "How was my day?",
  "What made me happy today?",
  "What made me sad or upset?",
  "What did I learn today?",
  "What am I looking forward to tomorrow?",
];

const memoryLabels = [
  "A little thing I want to remember...",
  "Another moment worth keeping...",
  "Something that made me smile...",
  "A thought I don't want to forget...",
  "One more memory from today...",
];

const months = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
];

function getTodayDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === "year")?.value;
  const month = parts.find((p) => p.type === "month")?.value;
  const day = parts.find((p) => p.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

function emptyEntry(date: string): JournalEntry {
  return {
    entry_date: date,
    reflection_1: "",
    reflection_2: "",
    reflection_3: "",
    reflection_4: "",
    reflection_5: "",
    memory_1: "",
    memory_2: "",
    memory_3: "",
    memory_4: "",
    memory_5: "",
  };
}

function formatDate(date: string) {
  return new Date(date + "T12:00:00").toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function createJournalPDF(
  pdf: jsPDF,
  date: string,
  entry: JournalEntry
) {
  const margin = 10;
  const contentWidth = 190;

  const green = [64, 84, 71] as [number, number, number];
  const brown = [128, 110, 99] as [number, number, number];
  const blush = [197, 143, 145] as [number, number, number];
  const pale = [252, 249, 242] as [number, number, number];

  pdf.setFillColor(248, 241, 223);
  pdf.rect(0, 0, 210, 297, "F");

  pdf.setDrawColor(197, 143, 145);
  pdf.setLineWidth(0.5);
  pdf.roundedRect(7, 7, 196, 283, 4, 4, "S");

  pdf.setTextColor(...blush);
  pdf.setFont("times", "bold");
  pdf.setFontSize(9);
  pdf.text("YOUR DAY, YOUR STORY", 105, 17, {
    align: "center",
  });

  pdf.setTextColor(...green);
  pdf.setFont("times", "bold");
  pdf.setFontSize(21);
  pdf.text("Dear Diary.", 105, 27, {
    align: "center",
  });

  pdf.setTextColor(...brown);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.text(formatDate(date), 105, 33, {
    align: "center",
  });

  pdf.setDrawColor(232, 221, 210);
  pdf.line(margin, 38, 200, 38);

  const reflectionFields = [
    entry.reflection_1,
    entry.reflection_2,
    entry.reflection_3,
    entry.reflection_4,
    entry.reflection_5,
  ];

  const memoryFields = [
    entry.memory_1,
    entry.memory_2,
    entry.memory_3,
    entry.memory_4,
    entry.memory_5,
  ];

  let y = 44;

  pdf.setTextColor(...green);
  pdf.setFont("times", "bold");
  pdf.setFontSize(12);
  pdf.text("Let's reflect on today.", margin, y);

  y += 6;

  function drawSection(
    label: string,
    answer: string,
    number: number,
    boxHeight: number,
    memory = false
  ) {
    if (memory) {
  pdf.setFillColor(255, 255, 255);
} else {
  pdf.setFillColor(...pale);
}
    pdf.setDrawColor(232, 221, 210);
    pdf.roundedRect(
      margin,
      y,
      contentWidth,
      boxHeight,
      2,
      2,
      "FD"
    );

    pdf.setTextColor(...blush);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7);

    const heading = memory
      ? `♡  ${label}`
      : `0${number}.  ${label}`;

    pdf.text(heading, margin + 3, y + 4.5);

    const availableHeight = boxHeight - 7;
    const maxLines = Math.max(1, Math.floor(availableHeight / 2.8));

    let fontSize = 6.5;
    let lines: string[] = [];

    for (let size = 6.5; size >= 4.5; size -= 0.5) {
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(size);

      lines = pdf.splitTextToSize(
        answer.trim() || " ",
        contentWidth - 7
      );

      fontSize = size;

      if (lines.length <= maxLines) break;
    }

    pdf.setTextColor(...brown);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(fontSize);

    pdf.text(
      lines.slice(0, maxLines),
      margin + 3,
      y + 9
    );

    if (lines.length > maxLines) {
      pdf.setFontSize(5);
      pdf.text(
        "More text saved in your online journal.",
        margin + 3,
        y + boxHeight - 1.5
      );
    }

    y += boxHeight + 1.5;
  }

  reflectionFields.forEach((answer, index) => {
    drawSection(questions[index], answer, index + 1, 23);
  });

  y += 2;

  pdf.setTextColor(...green);
  pdf.setFont("times", "bold");
  pdf.setFontSize(12);
  pdf.text("Five Things I Want to Remember", margin, y);

  y += 6;

  memoryFields.forEach((answer, index) => {
    drawSection(memoryLabels[index], answer, index + 1, 19, true);
  });

  pdf.setTextColor(...brown);
  pdf.setFont("times", "italic");
  pdf.setFontSize(7);
  pdf.text(
    "One day, these little moments will become your favourite memories.",
    105,
    284,
    { align: "center" }
  );
}

export default function JournalPage() {
  const today = getTodayDate();

  const [selectedDate, setSelectedDate] = useState(today);
  const [entry, setEntry] = useState<JournalEntry>(
    emptyEntry(today)
  );

  const [journalOpened, setJournalOpened] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [downloadMonth, setDownloadMonth] = useState(
    String(Number(today.slice(5, 7)) - 1)
  );
  const [downloadYear, setDownloadYear] = useState(
    today.slice(0, 4)
  );
  const [pdfLoading, setPdfLoading] = useState(false);

  async function openJournal() {
    if (!selectedDate) {
      setMessage("Please select a date first.");
      return;
    }

    setLoading(true);
    setMessage("");
    setJournalOpened(false);

    const supabase = createClient();

    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (userError || !userData.user) {
      setMessage("Please log in to use your journal.");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("journal_entries")
      .select("*")
      .eq("user_id", userData.user.id)
      .eq("entry_date", selectedDate)
      .maybeSingle();

    if (error) {
      setMessage("Could not open your journal. Please try again.");
    } else {
      setEntry(data || emptyEntry(selectedDate));
      setJournalOpened(true);
    }

    setLoading(false);
  }

  function updateField(field: keyof JournalEntry, value: string) {
    setEntry((previous) => ({
      ...previous,
      [field]: value,
    }));
    setMessage("");
  }

  async function saveEntry() {
    setSaving(true);
    setMessage("");

    const supabase = createClient();

    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (userError || !userData.user) {
      setMessage("Please log in before saving your journal.");
      setSaving(false);
      return;
    }

    const { error } = await supabase
      .from("journal_entries")
      .upsert(
        {
          ...entry,
          user_id: userData.user.id,
          entry_date: selectedDate,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "user_id,entry_date",
        }
      );

    if (error) {
      console.error(error);
      setMessage("Your journal could not be saved. Please try again.");
    } else {
      setMessage("Your little moments have been saved. ♡");
    }

    setSaving(false);
  }

  function downloadJournal() {
    window.print();
  }

  async function downloadPeriodPDF(
    startDate: string,
    endDate: string,
    fileName: string
  ) {
    setPdfLoading(true);
    setMessage("");

    try {
      const supabase = createClient();

      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        setMessage("Please log in to download your journal.");
        setPdfLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("journal_entries")
        .select("*")
        .eq("user_id", userData.user.id)
        .gte("entry_date", startDate)
        .lte("entry_date", endDate);

      if (error) {
        console.error(error);
        setMessage("Could not load your journal entries.");
        setPdfLoading(false);
        return;
      }

      const entries = new Map<string, JournalEntry>();

      (data || []).forEach((item) => {
        entries.set(item.entry_date, item as JournalEntry);
      });

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const start = new Date(startDate + "T12:00:00");
      const end = new Date(endDate + "T12:00:00");

      let firstPage = true;

      for (
        const current = new Date(start);
        current <= end;
        current.setDate(current.getDate() + 1)
      ) {
        if (!firstPage) {
          pdf.addPage();
        }

        firstPage = false;

        const date = [
          current.getFullYear(),
          String(current.getMonth() + 1).padStart(2, "0"),
          String(current.getDate()).padStart(2, "0"),
        ].join("-");

        createJournalPDF(
          pdf,
          date,
          entries.get(date) || emptyEntry(date)
        );
      }

      pdf.save(fileName);
      setMessage("Your Journal PDF is ready! ♡");
    } catch (error) {
      console.error(error);
      setMessage("Something went wrong while creating your PDF.");
    }

    setPdfLoading(false);
  }

  async function downloadMonthlyPDF() {
    const year = Number(downloadYear);
    const month = Number(downloadMonth);

    if (!year || year < 1900 || year > 2200) {
      setMessage("Please enter a valid year.");
      return;
    }

    const lastDay = new Date(year, month + 1, 0).getDate();

    const startDate = `${year}-${String(month + 1).padStart(2, "0")}-01`;
    const endDate = `${year}-${String(month + 1).padStart(2, "0")}-${lastDay}`;

    await downloadPeriodPDF(
      startDate,
      endDate,
      `Dear-Diary-${months[month]}-${year}.pdf`
    );
  }

  async function downloadYearlyPDF() {
    const year = Number(downloadYear);

    if (!year || year < 1900 || year > 2200) {
      setMessage("Please enter a valid year.");
      return;
    }

    await downloadPeriodPDF(
      `${year}-01-01`,
      `${year}-12-31`,
      `Dear-Diary-${year}.pdf`
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F1DF] px-4 py-8 text-[#405447] sm:px-8">
      <div className="mx-auto max-w-3xl">

        <div className="print:hidden">
          <a
            href="/dashboard"
            className="mb-8 inline-block text-sm text-[#806E63] hover:text-[#405447]"
          >
            ← Back to Dashboard
          </a>

          <header className="mb-12 text-center">
            <p className="mb-3 text-sm tracking-[0.25em] text-[#B68D91]">
              YOUR LITTLE CORNER
            </p>

            <h1 className="font-serif text-5xl font-semibold sm:text-6xl">
              Dear Diary<span className="text-[#C58F91]">.</span>
            </h1>

            <p className="mt-4 font-serif text-lg italic text-[#806E63]">
              A place for all the little things that make up your life.
            </p>
          </header>

          <section className="rounded-3xl bg-white/75 p-6 shadow-sm sm:p-9">
            <div className="mb-6 text-center">
              <p className="mb-2 text-sm tracking-widest text-[#B68D91]">
                YOUR DAILY JOURNAL
              </p>

              <h2 className="font-serif text-3xl">
                Which day would you like to visit?
              </h2>

              <p className="mt-3 text-sm text-[#806E63]">
                Choose a date to write a new entry or revisit an old one.
              </p>
            </div>

            <label
              htmlFor="journal-date"
              className="mb-2 block text-sm font-medium"
            >
              Select your date
            </label>

            <input
              id="journal-date"
              type="date"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setJournalOpened(false);
                setMessage("");
              }}
              className="w-full rounded-xl border border-[#E8DDD2] bg-[#FCF9F2] px-4 py-3 text-[#405447] outline-none focus:border-[#C58F91]"
            />

            <button
              onClick={openJournal}
              disabled={loading || !selectedDate}
              className="mt-4 rounded-full bg-[#EBCFD0] px-5 py-2 text-sm text-[#405447] transition hover:bg-[#DDBBBC] disabled:opacity-60"
            >
              {loading ? "Opening..." : "Open My Journal ♡"}
            </button>

            {message && !journalOpened && (
              <p className="mt-4 text-sm text-[#806E63]">
                {message}
              </p>
            )}
          </section>

          <section className="mt-8 rounded-3xl bg-white/75 p-6 shadow-sm sm:p-8">
            <div className="mb-6 text-center">
              <p className="mb-2 text-sm tracking-widest text-[#B68D91]">
                KEEP YOUR MEMORIES
              </p>

              <h2 className="font-serif text-3xl">
                Download Your Journal
              </h2>

              <p className="mt-3 text-sm text-[#806E63]">
                Every date gets its own page, including days with no entries.
              </p>
            </div>

            <label
              htmlFor="download-month"
              className="mb-2 block text-sm font-medium"
            >
              Choose month
            </label>

            <select
              id="download-month"
              value={downloadMonth}
              onChange={(e) => setDownloadMonth(e.target.value)}
              className="mb-4 w-full rounded-xl border border-[#E8DDD2] bg-[#FCF9F2] px-4 py-3 outline-none"
            >
              {months.map((month, index) => (
                <option key={month} value={index}>
                  {month}
                </option>
              ))}
            </select>

            <label
              htmlFor="download-year"
              className="mb-2 block text-sm font-medium"
            >
              Choose year
            </label>

            <input
              id="download-year"
              type="number"
              min="1900"
              max="2200"
              value={downloadYear}
              onChange={(e) => setDownloadYear(e.target.value)}
              className="w-full rounded-xl border border-[#E8DDD2] bg-[#FCF9F2] px-4 py-3 outline-none"
            />

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={downloadMonthlyPDF}
                disabled={pdfLoading}
                className="rounded-full bg-[#EBCFD0] px-5 py-2.5 text-sm text-[#405447] transition hover:bg-[#DDBBBC] disabled:opacity-60"
              >
                {pdfLoading ? "Preparing..." : "Download Monthly PDF ↓"}
              </button>

              <button
                onClick={downloadYearlyPDF}
                disabled={pdfLoading}
                className="rounded-full bg-[#DCE6D5] px-5 py-2.5 text-sm text-[#405447] transition hover:bg-[#C9D9C0] disabled:opacity-60"
              >
                {pdfLoading ? "Preparing..." : "Download Yearly PDF ↓"}
              </button>
            </div>

            {message && (
              <p className="mt-4 text-sm text-[#806E63]">
                {message}
              </p>
            )}
          </section>
        </div>

        {journalOpened && (
          <section id="journal-print" className="mt-10">
            <div className="mb-8 text-center">
              <p className="mb-2 text-sm tracking-widest text-[#B68D91] print:hidden">
                YOUR DAY, YOUR STORY
              </p>

              <h2 className="font-serif text-3xl">
                Dear Diary,
              </h2>

              <p className="mt-2 text-sm text-[#806E63]">
                {formatDate(selectedDate)}
              </p>
            </div>

            <section className="mb-9 space-y-4">
              <h3 className="font-serif text-2xl print:mb-4">
                Let's reflect on today.
              </h3>

              {questions.map((question, index) => {
                const field =
                  `reflection_${index + 1}` as keyof JournalEntry;

                const value = entry[field] as string;

                return (
                  <div
                    key={field}
                    className="rounded-2xl bg-white/75 p-4 shadow-sm print:rounded-none print:border-b print:border-[#E8DDD2] print:bg-white print:shadow-none"
                  >
                    <label
                      htmlFor={field}
                      className="mb-2 block font-serif text-base"
                    >
                      <span className="mr-2 text-[#C58F91]">
                        0{index + 1}.
                      </span>
                      {question}
                    </label>

                    <textarea
                      id={field}
                      value={value}
                      onChange={(e) =>
                        updateField(field, e.target.value)
                      }
                      placeholder="Write whatever is on your mind..."
                      rows={2}
                      className="w-full resize-y rounded-xl border border-[#E8DDD2] bg-[#FCF9F2] px-3 py-2 text-sm leading-6 text-[#806E63] outline-none placeholder:text-[#B6A69A] focus:border-[#C58F91] print:hidden"
                    />

                    <p className="hidden whitespace-pre-wrap text-sm leading-6 text-[#806E63] print:block">
                      {value || " "}
                    </p>
                  </div>
                );
              })}
            </section>

            <section className="rounded-3xl bg-[#EBCFD0]/45 p-4 print:rounded-none print:bg-white print:p-0">
              <div className="mb-4 text-center">
                <h3 className="font-serif text-2xl">
                  Five Things I Want to Remember
                </h3>

                <p className="mt-2 text-sm text-[#806E63]">
                  Little things that made this day special.
                </p>
              </div>

              <div className="space-y-2">
                {memoryLabels.map((label, index) => {
                  const field =
                    `memory_${index + 1}` as keyof JournalEntry;

                  const value = entry[field] as string;

                  return (
                    <div
                      key={field}
                      className="rounded-2xl bg-white/80 p-3 print:rounded-none print:border-b print:border-[#E8DDD2]"
                    >
                      <label
                        htmlFor={field}
                        className="mb-1 block font-serif text-sm"
                      >
                        <span className="mr-2 text-[#C58F91]">♡</span>
                        {label}
                      </label>

                      <textarea
                        id={field}
                        value={value}
                        onChange={(e) =>
                          updateField(field, e.target.value)
                        }
                        placeholder="I'll remember this because..."
                        rows={1}
                        className="w-full resize-y rounded-xl border border-[#E8DDD2] bg-[#FCF9F2] px-3 py-1.5 text-sm leading-5 text-[#806E63] outline-none placeholder:text-[#B6A69A] focus:border-[#C58F91] print:hidden"
                      />

                      <p className="hidden whitespace-pre-wrap text-sm leading-6 text-[#806E63] print:block">
                        {value || " "}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            <div className="mt-8 flex flex-wrap items-center gap-3 print:hidden">
              <button
                onClick={saveEntry}
                disabled={saving}
                className="rounded-full bg-[#405447] px-5 py-2.5 text-sm text-white transition hover:bg-[#304438] disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save My Journal ♡"}
              </button>

              <button
                onClick={downloadJournal}
                className="rounded-full border border-[#C58F91] bg-white px-5 py-2.5 text-sm text-[#405447] transition hover:bg-[#EBCFD0]/30"
              >
                Download This Day ↓
              </button>
            </div>

            {message && (
              <p className="mt-4 text-sm text-[#806E63] print:hidden">
                {message}
              </p>
            )}

            <button
              onClick={() => {
                setJournalOpened(false);
                setMessage("");
              }}
              className="mt-6 text-sm text-[#806E63] hover:text-[#405447] print:hidden"
            >
              ← Choose Another Date
            </button>
          </section>
        )}

        <footer className="mt-12 pb-8 text-center print:hidden">
          <p className="font-serif text-sm italic text-[#A18B80]">
            One day, these little moments will become your favourite memories. ♡
          </p>
        </footer>
      </div>

      <style jsx global>{`
        @media print {
          body {
            background: white !important;
          }

          @page {
            margin: 18mm;
          }
        }
      `}</style>
    </main>
  );
}
