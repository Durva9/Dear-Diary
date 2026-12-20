
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

type VisionBoard = {
  id: string;
  board_year: number;
  file_path: string;
};

type DisplayBoard = VisionBoard & {
  imageUrl: string;
};

function getIndiaDate() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(new Date());

  const getPart = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);

  return {
    year: getPart("year"),
    month: getPart("month"),
    day: getPart("day"),
  };
}

export default function VisionBoardPage() {
  const supabase = createClient();

  const [boards, setBoards] = useState<DisplayBoard[]>([]);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const indiaDate = getIndiaDate();

  const currentYear = indiaDate.year;
  const isDecember = indiaDate.month === 12;
  const upcomingYear = currentYear + 1;

  const canEdit =
    isDecember && selectedYear === upcomingYear;

  const selectedBoard = boards.find(
    (board) => board.board_year === selectedYear
  );

  useEffect(() => {
    async function loadBoards() {
      setLoading(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.href = "/login";
        return;
      }

      setUserId(user.id);

      const { data, error } = await supabase
        .from("vision_boards")
        .select("id, board_year, file_path")
        .eq("user_id", user.id)
        .order("board_year", { ascending: false });

      if (error) {
        console.error("Unable to load vision boards:", error);
        setMessage("Unable to load your Vision Boards.");
        setLoading(false);
        return;
      }

      const displayBoards: DisplayBoard[] = [];

      for (const board of data || []) {
        const { data: signedData, error: signedError } =
          await supabase.storage
            .from("vision-boards")
            .createSignedUrl(board.file_path, 3600);

        if (signedError || !signedData) {
          console.error("Unable to display board:", signedError);
          continue;
        }

        displayBoards.push({
          ...board,
          imageUrl: signedData.signedUrl,
        });
      }

      setBoards(displayBoards);

      const defaultYear = isDecember
        ? upcomingYear
        : currentYear;

      const availableDefault = displayBoards.some(
        (board) => board.board_year === defaultYear
      );

      setSelectedYear(
        availableDefault
          ? defaultYear
          : displayBoards[0]?.board_year ?? defaultYear
      );

      setLoading(false);
    }

    loadBoards();
  }, []);

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!canEdit) {
      setMessage("Your Vision Board is currently locked.");
      event.target.value = "";
      return;
    }

    const allowedTypes = [
      "image/png",
      "image/jpeg",
    ];

    if (!allowedTypes.includes(file.type)) {
      setMessage("Please upload a PNG or JPG image.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage("Please choose an image smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setMessage("");

    event.target.value = "";
  }

  async function saveVisionBoard() {
    if (!userId || !selectedFile || !canEdit) return;

    setUploading(true);
    setMessage("");

    try {
      const extension =
        selectedFile.type === "image/png" ? "png" : "jpg";

      const filePath =
        `${userId}/${upcomingYear}/vision-board.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("vision-boards")
        .upload(filePath, selectedFile, {
          upsert: true,
          contentType: selectedFile.type,
        });

      if (uploadError) throw uploadError;

      const { error: databaseError } = await supabase
        .from("vision_boards")
        .upsert(
          {
            user_id: userId,
            board_year: upcomingYear,
            file_path: filePath,
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: "user_id,board_year",
          }
        );

      if (databaseError) throw databaseError;

      const { data: signedData, error: signedError } =
        await supabase.storage
          .from("vision-boards")
          .createSignedUrl(filePath, 3600);

      if (signedError || !signedData) {
        throw signedError || new Error("Unable to display image.");
      }

      const { data: savedBoard, error: boardError } =
        await supabase
          .from("vision_boards")
          .select("id, board_year, file_path")
          .eq("user_id", userId)
          .eq("board_year", upcomingYear)
          .single();

      if (boardError) throw boardError;

      const newBoard: DisplayBoard = {
        ...savedBoard,
        imageUrl: signedData.signedUrl,
      };

      setBoards((previous) => [
        ...previous.filter(
          (board) => board.board_year !== upcomingYear
        ),
        newBoard,
      ].sort((a, b) => b.board_year - a.board_year));

      setSelectedYear(upcomingYear);
      setSelectedFile(null);
      setPreview(null);
      setMessage("Your Vision Board has been saved! ♡");

    } catch (error) {
      console.error("Vision Board upload error:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to save your Vision Board. Please try again."
      );
    } finally {
      setUploading(false);
    }
  }

  function cancelPreview() {
    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setPreview(null);
    setSelectedFile(null);
    setMessage("");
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

        <header className="mb-8 mt-8 text-center">

          <p className="mb-2 text-sm tracking-[0.3em] text-[#A58C83]">
            DREAM IT. BELIEVE IT. BECOME IT.
          </p>

          <h1 className="font-serif text-4xl text-[#405447] sm:text-5xl">
            My Vision Board ♡
          </h1>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-6">
            A picture of the life you're working towards.
            Keep your dreams somewhere you can see them.
          </p>

        </header>

        <section className="mb-6 rounded-3xl border border-[#E8DCD0] bg-[#FFFCF5] p-5 shadow-sm sm:p-7">

          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">

            <div>
              <h2 className="font-serif text-2xl text-[#405447]">
                Your yearly dreams
              </h2>

              <p className="mt-1 text-sm">
                Choose a year to see its Vision Board.
              </p>
            </div>

            {boards.length > 0 && (
              <select
                value={selectedYear ?? ""}
                onChange={(event) => {
                  setSelectedYear(Number(event.target.value));
                  setPreview(null);
                  setSelectedFile(null);
                  setMessage("");
                }}
                className="w-full rounded-xl border border-[#DCCFC2] bg-white px-4 py-3 text-sm text-[#405447] sm:w-auto"
              >
                {boards.map((board) => (
                  <option
                    key={board.board_year}
                    value={board.board_year}
                  >
                    {board.board_year} Vision Board
                  </option>
                ))}

                {isDecember &&
                  !boards.some(
                    (board) => board.board_year === upcomingYear
                  ) && (
                    <option value={upcomingYear}>
                      {upcomingYear} Vision Board
                    </option>
                  )}
              </select>
            )}

          </div>

          <div className="mt-5 rounded-2xl bg-[#F3EDE3] p-4 text-center">

            {canEdit ? (
              <>
                <p className="font-medium text-[#405447]">
                  ✨ Your {upcomingYear} Vision Board preparation time!
                </p>

                <p className="mt-1 text-xs leading-5">
                  You can upload or change your board until December 31.
                  It will automatically lock on January 1.
                </p>
              </>
            ) : (
              <>
                <p className="font-medium text-[#405447]">
                  🔒 Vision Board viewing mode
                </p>

                <p className="mt-1 text-xs leading-5">
                  Your board is protected. You can view it,
                  but uploading or changing it is not allowed now.
                  The next editing window opens on December 1.
                </p>
              </>
            )}

          </div>

        </section>

        {message && (
          <div className="mb-5 rounded-2xl bg-[#F3E8E2] p-4 text-center text-sm">
            {message}
          </div>
        )}

        {loading ? (
          <div className="rounded-3xl bg-[#FFFCF5] p-16 text-center">
            Gathering your dreams... ♡
          </div>
        ) : (
          <section className="overflow-hidden rounded-3xl border border-[#E8DCD0] bg-[#FFFCF5] p-3 shadow-sm sm:p-6">

            <div className="mb-5 text-center">
              <p className="text-xs tracking-[0.25em] text-[#A58C83]">
                A LITTLE REMINDER OF YOUR WHY
              </p>

              <h2 className="mt-2 font-serif text-3xl text-[#405447]">
                {selectedYear}
              </h2>
            </div>

            {preview ? (
              <div className="space-y-4">

                <div className="overflow-hidden rounded-2xl border border-[#E8DCD0] bg-[#FAF6EF]">
                  <img
                    src={preview}
                    alt="Vision Board preview"
                    className="mx-auto max-h-[75vh] w-full object-contain"
                  />
                </div>

                <div className="flex flex-wrap justify-center gap-3">

                  <button
                    onClick={cancelPreview}
                    disabled={uploading}
                    className="rounded-full border border-[#DCCFC2] px-6 py-3 text-sm text-[#806E63] hover:bg-[#F5EEE5] disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={saveVisionBoard}
                    disabled={uploading}
                    className="rounded-full bg-[#C9D8C1] px-7 py-3 text-sm font-medium text-[#405447] hover:opacity-80 disabled:opacity-50"
                  >
                    {uploading ? "Saving..." : "Save Vision Board ♡"}
                  </button>

                </div>

              </div>
            ) : selectedBoard ? (
              <div className="overflow-hidden rounded-2xl border border-[#E8DCD0] bg-[#FAF6EF]">

                <img
                  src={selectedBoard.imageUrl}
                  alt={`${selectedYear} Vision Board`}
                  className="mx-auto max-h-[80vh] w-full object-contain"
                />

              </div>
            ) : (
              <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#E8DCD0] bg-[#FAF6EF] p-6 text-center">

                <span className="mb-4 text-5xl">🌷</span>

                <h3 className="font-serif text-2xl text-[#405447]">
                  Your dreams belong here
                </h3>

                <p className="mt-3 max-w-sm text-sm leading-6">
                  Your {selectedYear} Vision Board hasn't been uploaded yet.
                  Create it in Canva and bring it here.
                </p>

                {!canEdit && (
                  <p className="mt-4 text-xs text-[#A58C83]">
                    You can prepare your next board starting December 1.
                  </p>
                )}

              </div>
            )}

            {canEdit && !preview && (
              <div className="mt-5 text-center">

                <label className="inline-flex cursor-pointer items-center justify-center rounded-full bg-[#EBCFD0] px-7 py-3 text-sm font-medium text-[#654F50] transition hover:opacity-80">

                  {selectedBoard
                    ? "Change Vision Board ♡"
                    : "Upload Vision Board ♡"}

                  <input
                    type="file"
                    accept="image/png,image/jpeg"
                    className="hidden"
                    onChange={handleFileChange}
                  />

                </label>

                <p className="mt-3 text-xs text-[#9A887C]">
                  PNG or JPG only. Maximum file size: 10 MB.
                </p>

              </div>
            )}

          </section>
        )}

        <p className="mt-7 text-center text-xs text-[#9A887C]">
          Your dreams are worth remembering. Keep believing in them. ♡
        </p>

      </div>
    </main>
  );
}
