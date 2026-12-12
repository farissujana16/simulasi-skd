import { Fragment, useEffect, useMemo, useState } from "react";
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  BookmarkCheck,
  LogOut,
  Flag,
  Sparkles,
} from "lucide-react";
import ResultPage from "./ResultPage";
import {
  DEFAULT_110_QUESTIONS,
  cleanExplanationText,
  sanitizeMathText,
  sortQuestionsBySummaryOrder,
} from "../data/questionBuilder";
import { formatDuration } from "../utils/examAnalysis";
import { generateAiStudySuggestion } from "../services/geminiService";
import {
  EXAM_STORAGE_KEY,
  readSessionJson,
  writeSessionJson,
  removeSessionKey,
  navigatePath,
} from "../utils/storage";

function cleanInlineText(text = "", isExplanation = false) {
  const base = isExplanation
    ? cleanExplanationText(text)
    : sanitizeMathText(text);
  return String(base)
    .replace(/@@[A-Z0-9_]+@@/gi, "")
    .replace(/^\[[^\]]+\]\s*/, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .trim();
}

function parseHtmlTableToGrid(tableHtml = "", isExplanation = false) {
  if (typeof window === "undefined" || typeof DOMParser === "undefined") {
    return null;
  }

  const doc = new DOMParser().parseFromString(tableHtml, "text/html");
  const tableEl = doc.querySelector("table");
  if (!tableEl) return null;

  const trList = [...tableEl.querySelectorAll("tr")];
  if (trList.length === 0) return null;

  const mapRow = (tr) =>
    [...tr.children]
      .filter((el) => ["TH", "TD"].includes(el.tagName))
      .map((cell) => cleanInlineText(cell.textContent || "", isExplanation));

  const hasTh =
    trList[0].querySelector("th") !== null ||
    tableEl.querySelector("thead") !== null;

  if (hasTh && trList.length >= 2) {
    return {
      headers: mapRow(trList[0]),
      rows: trList
        .slice(1)
        .map(mapRow)
        .filter((r) => r.some((c) => c !== "")),
    };
  }

  return {
    headers: null,
    rows: trList.map(mapRow).filter((r) => r.some((c) => c !== "")),
  };
}

function parseBracketMatrixToGrid(text = "", isExplanation = false) {
  const match = text.match(/\[([^\]]+)\]/);
  if (!match) return null;

  const rawItems = match[1]
    .split(",")
    .map((item) => cleanInlineText(item, isExplanation))
    .filter((item) => item !== "");

  const hasTarget = rawItems.some((item) => {
    const u = item.trim().toUpperCase();
    return u === "X" || u === "?" || u === "..." || u === "…";
  });

  let cols = 0;
  if (rawItems.length === 9) cols = 3;
  else if (rawItems.length === 4) cols = 2;
  else if (rawItems.length === 6 && hasTarget) cols = 3;
  else if (hasTarget && rawItems.length >= 4 && rawItems.length % 3 === 0) {
    cols = 3;
  }

  if (!cols) return null;

  const rows = [];
  for (let i = 0; i < rawItems.length; i += cols) {
    rows.push(rawItems.slice(i, i + cols));
  }

  const leadingText = text.slice(0, match.index).replace(/:\s*$/, "").trim();
  const trailingText = text.slice(match.index + match[0].length).trim();

  return {
    leadingText,
    trailingText,
    headers: null,
    rows,
  };
}

export function parseTextAndTables(rawText = "", options = {}) {
  const isExplanation = Boolean(options?.isExplanation);

  if (typeof rawText !== "string" || !rawText.trim()) {
    return [{ type: "text", content: "" }];
  }

  const normalized = rawText.replace(/\r\n/g, "\n").trim();
  const parts = normalized.split(/(<table\b[^>]*>[\s\S]*?<\/table>)/gi);
  const blocks = [];

  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;

    if (/^<table\b[^>]*>[\s\S]*?<\/table>$/i.test(trimmed)) {
      const grid = parseHtmlTableToGrid(trimmed, isExplanation);
      if (grid && grid.rows.length > 0) {
        blocks.push({
          type: "table",
          headers: grid.headers,
          rows: grid.rows,
        });
        continue;
      }
    }

    const cleanedText = cleanInlineText(trimmed, isExplanation);
    if (!cleanedText) continue;

    const bracketMatrix = parseBracketMatrixToGrid(cleanedText, isExplanation);
    if (bracketMatrix && bracketMatrix.rows.length >= 2) {
      if (bracketMatrix.leadingText) {
        blocks.push({
          type: "text",
          content: bracketMatrix.leadingText,
        });
      }
      blocks.push({
        type: "table",
        headers: bracketMatrix.headers,
        rows: bracketMatrix.rows,
      });
      if (bracketMatrix.trailingText) {
        blocks.push({
          type: "text",
          content: bracketMatrix.trailingText,
        });
      }
      continue;
    }

    blocks.push({
      type: "text",
      content: cleanedText,
    });
  }

  return blocks.length > 0
    ? blocks
    : [{ type: "text", content: cleanInlineText(normalized, isExplanation) }];
}

function HtmlQuestionTable({ headers = null, rows = [] }) {
  if (!Array.isArray(rows) || rows.length === 0) return null;

  return (
    <div className="inline-block max-w-full overflow-x-auto rounded-xl border border-stone-200/90 bg-white shadow-2xs my-2 align-top">
      <table className="w-auto text-center border-collapse font-mono text-xs sm:text-sm">
        {Array.isArray(headers) && headers.length > 0 && (
          <thead className="bg-stone-100 text-stone-800 border-b border-stone-200">
            <tr>
              {headers.map((h, idx) => (
                <th
                  key={`th-${idx}`}
                  className="py-2.5 px-5 min-w-[3.5rem] whitespace-nowrap font-semibold border-r last:border-r-0 border-stone-200/80"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody className="divide-y divide-stone-200/80">
          {rows.map((row, rIdx) => (
            <tr key={`tr-${rIdx}`} className="hover:bg-amber-500/5">
              {row.map((cell, cIdx) => {
                const val = String(cell ?? "").trim();
                const isHighlight =
                  val.toUpperCase() === "X" ||
                  val === "..." ||
                  val === "…" ||
                  val === "?";

                return (
                  <td
                    key={`td-${rIdx}-${cIdx}`}
                    className={`py-2.5 px-5 min-w-[3.5rem] whitespace-nowrap border-r last:border-r-0 border-stone-200/80 ${
                      isHighlight
                        ? "font-bold text-teal-800 bg-teal-500/10"
                        : "text-stone-800"
                    }`}
                  >
                    {cell}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function RichTextWithTables({
  text = "",
  tableData = null,
  compact = false,
  isExplanation = false,
}) {
  const blocks = useMemo(
    () => parseTextAndTables(text, { isExplanation }),
    [text, isExplanation],
  );

  return (
    <div className={compact ? "space-y-2" : "space-y-3.5"}>
      {blocks.map((block, index) => {
        if (block.type === "table") {
          return (
            <HtmlQuestionTable
              key={`tbl-${index}`}
              headers={block.headers}
              rows={block.rows}
            />
          );
        }

        return (
          <Fragment key={`txt-${index}`}>
            <p
              className={
                compact
                  ? "text-xs sm:text-sm text-stone-800 leading-relaxed whitespace-pre-line"
                  : "text-base sm:text-lg leading-relaxed text-stone-800 font-medium whitespace-pre-line"
              }
            >
              {block.content}
            </p>
          </Fragment>
        );
      })}

      {tableData?.rows?.length > 0 && (
        <HtmlQuestionTable headers={tableData.headers} rows={tableData.rows} />
      )}
    </div>
  );
}

export default function ExamPage({
  user,
  onLogout,
  onFinishedChange,
  questions = DEFAULT_110_QUESTIONS,
  durationSeconds = 100 * 60,
}) {
  const orderedQuestions = useMemo(() => {
    const source =
      Array.isArray(questions) && questions.length > 0
        ? questions
        : DEFAULT_110_QUESTIONS;
    return sortQuestionsBySummaryOrder(source);
  }, [questions]);

  const savedSession = useMemo(
    () => readSessionJson(EXAM_STORAGE_KEY, null),
    [],
  );

  const [currentIndex, setCurrentIndex] = useState(() => {
    const idx = savedSession?.currentIndex ?? 0;
    return idx >= 0 && idx < orderedQuestions.length ? idx : 0;
  });
  const [draftAnswers, setDraftAnswers] = useState(
    savedSession?.draftAnswers ?? {},
  );
  const [savedAnswers, setSavedAnswers] = useState(
    savedSession?.savedAnswers ?? {},
  );
  const [saveToast, setSaveToast] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(
    typeof savedSession?.secondsLeft === "number"
      ? savedSession.secondsLeft
      : durationSeconds,
  );
  const [isFinished, setIsFinished] = useState(
    Boolean(savedSession?.isFinished),
  );
  const [finishReason, setFinishReason] = useState(
    savedSession?.finishReason ?? null,
  );
  const [aiSuggestion, setAiSuggestion] = useState(null);

  const currentQuestion = orderedQuestions[currentIndex] || orderedQuestions[0];

  const answeredCount = useMemo(
    () => Object.keys(savedAnswers).length,
    [savedAnswers],
  );

  useEffect(() => {
    const targetPath = isFinished ? "/result" : "/exam";
    navigatePath(targetPath);
    onFinishedChange?.(isFinished);
  }, [isFinished, onFinishedChange]);

  useEffect(() => {
    if (!savedSession?.isFinished && window.location.pathname === "/result") {
      navigatePath("/exam", { replace: true });
    }
  }, [savedSession?.isFinished]);

  useEffect(() => {
    writeSessionJson(EXAM_STORAGE_KEY, {
      currentIndex,
      draftAnswers,
      savedAnswers,
      secondsLeft,
      isFinished,
      finishReason,
    });
  }, [
    currentIndex,
    draftAnswers,
    savedAnswers,
    secondsLeft,
    isFinished,
    finishReason,
  ]);

  useEffect(() => {
    if (isFinished) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsFinished(true);
          setFinishReason("timeout");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isFinished]);

  useEffect(() => {
    if (!isFinished || aiSuggestion) return;

    let cancelled = false;
    const elapsed = Math.max(0, durationSeconds - secondsLeft);
    const avgSec = answeredCount > 0 ? Math.round(elapsed / answeredCount) : 0;

    generateAiStudySuggestion({
      totalScore: answeredCount * 5,
      maxPossibleScore: orderedQuestions.length * 5,
      avgSecondsPerQuestion: avgSec,
      weakestTopics: [],
      lostFromWrong: 0,
      lostFromUnanswered:
        Math.max(0, orderedQuestions.length - answeredCount) * 5,
    })
      .then((suggestion) => {
        if (!cancelled && suggestion) {
          setAiSuggestion(suggestion);
        }
      })
      .catch(() => {
        // Fallback deterministik di ResultPage tetap berjalan otomatis jika gagal
      });

    return () => {
      cancelled = true;
    };
  }, [
    isFinished,
    aiSuggestion,
    durationSeconds,
    secondsLeft,
    answeredCount,
    orderedQuestions.length,
  ]);

  const handleSelectOption = (optionKey) => {
    if (isFinished || !currentQuestion) return;
    setSaveToast("");
    setDraftAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionKey }));
  };

  const handleSaveAnswer = () => {
    if (isFinished || !currentQuestion) return;
    const chosen =
      draftAnswers[currentQuestion.id] ?? savedAnswers[currentQuestion.id];
    if (!chosen) {
      setSaveToast("Pilih salah satu opsi dulu sebelum menyimpan.");
      return;
    }
    setSavedAnswers((prev) => ({ ...prev, [currentQuestion.id]: chosen }));
    setSaveToast(`Jawaban nomor ${currentQuestion.id} tersimpan.`);
  };

  const goToIndex = (nextIdx) => {
    if (nextIdx < 0 || nextIdx >= orderedQuestions.length) return;
    setSaveToast("");
    setCurrentIndex(nextIdx);
  };

  const handleNext = () => {
    if (!currentQuestion) return;
    const chosen = draftAnswers[currentQuestion.id];
    if (chosen && savedAnswers[currentQuestion.id] !== chosen) {
      setSavedAnswers((prev) => ({ ...prev, [currentQuestion.id]: chosen }));
    }
    goToIndex(currentIndex + 1);
  };

  const handleRestart = () => {
    removeSessionKey(EXAM_STORAGE_KEY);
    setCurrentIndex(0);
    setDraftAnswers({});
    setSavedAnswers({});
    setSaveToast("");
    setSecondsLeft(durationSeconds);
    setIsFinished(false);
    setFinishReason(null);
    setAiSuggestion(null);
    navigatePath("/exam");
  };

  if (isFinished) {
    return (
      <ResultPage
        user={user}
        questions={orderedQuestions}
        savedAnswers={savedAnswers}
        secondsLeft={secondsLeft}
        durationSeconds={durationSeconds}
        finishReason={finishReason}
        aiSuggestion={aiSuggestion}
        onRestart={handleRestart}
        onLogout={onLogout}
      />
    );
  }

  if (!currentQuestion) return null;

  const isCriticalTime = secondsLeft <= 60;
  const activeSelection =
    draftAnswers[currentQuestion.id] ??
    savedAnswers[currentQuestion.id] ??
    null;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f7f4ee] text-stone-900 px-4 sm:px-6 lg:px-8 py-5 selection:bg-amber-200">
      <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-amber-300/30 blur-3xl" />
      <div className="pointer-events-none absolute top-1/2 -right-28 h-96 w-96 rounded-full bg-teal-300/25 blur-3xl" />

      <div className="relative z-10 max-w-7xl mx-auto space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-900/10">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-900/5 px-3 py-1 text-xs font-medium text-stone-700">
              <Sparkles className="w-3.5 h-3.5 text-teal-700" />
              <span>Simulasi CAT SKD · {orderedQuestions.length} Soal</span>
            </span>
            <span className="text-xs text-stone-500 hidden sm:inline">
              Peserta:{" "}
              <strong className="font-medium text-stone-800">
                {user?.username}
              </strong>
            </span>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-900/15 bg-white/70 hover:bg-white px-3.5 py-1.5 text-xs font-medium text-stone-600 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-9 rounded-[2rem] bg-white/85 backdrop-blur-xl border border-white shadow-[0_20px_60px_-15px_rgba(28,25,23,0.1)] p-6 sm:p-8 flex flex-col justify-between min-h-[540px]">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-stone-200/70">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-stone-900 text-[#f7f4ee]">
                    Soal #{currentQuestion.id} / {orderedQuestions.length}
                  </span>
                  <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-700/10 text-teal-900">
                    {currentQuestion.category}
                  </span>
                  <span className="text-xs text-stone-500">
                    {currentQuestion.topic}
                  </span>
                </div>

                {savedAnswers[currentQuestion.id] ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800 bg-emerald-500/15 px-3 py-1 rounded-full">
                    <BookmarkCheck className="w-3.5 h-3.5" />
                    Tersimpan ({savedAnswers[currentQuestion.id]})
                  </span>
                ) : (
                  <span className="text-xs text-stone-400">Belum disimpan</span>
                )}
              </div>

              <div className="mt-6">
                <RichTextWithTables
                  text={currentQuestion.prompt}
                  tableData={currentQuestion.tableData}
                />
              </div>

              <div className="mt-6 space-y-3">
                {currentQuestion.options.map((opt) => {
                  const isSelected = activeSelection === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleSelectOption(opt.key)}
                      className={`w-full text-left rounded-2xl border p-4 transition-all flex items-start gap-3.5 cursor-pointer ${
                        isSelected
                          ? "border-teal-700 bg-teal-700/10 shadow-sm"
                          : "border-stone-200/90 bg-white/60 hover:bg-stone-50 hover:border-stone-300"
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center font-mono text-xs font-bold transition-colors ${
                          isSelected
                            ? "bg-teal-800 text-white"
                            : "bg-stone-100 text-stone-700"
                        }`}
                      >
                        {opt.key}
                      </span>
                      <div className="text-sm sm:text-[15px] leading-snug text-stone-800 pt-0.5 flex-1">
                        <RichTextWithTables text={opt.label} compact />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-stone-200/70 space-y-3">
              {saveToast && (
                <p className="text-xs font-medium text-teal-800 bg-teal-500/10 border border-teal-700/15 rounded-xl px-3.5 py-2">
                  {saveToast}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => goToIndex(currentIndex - 1)}
                  disabled={currentIndex === 0}
                  className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white/80 hover:bg-white disabled:opacity-40 disabled:pointer-events-none px-4 py-2.5 text-sm font-medium text-stone-700 transition cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Kembali</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveAnswer}
                  className="inline-flex items-center gap-2 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-600/25 px-5 py-2.5 text-sm font-semibold text-amber-950 transition cursor-pointer"
                >
                  <BookmarkCheck className="w-4 h-4 text-amber-800" />
                  <span>Simpan</span>
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  disabled={currentIndex === orderedQuestions.length - 1}
                  className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 hover:bg-teal-800 disabled:opacity-40 disabled:pointer-events-none px-5 py-2.5 text-sm font-medium text-[#f7f4ee] transition cursor-pointer"
                >
                  <span>Selanjutnya</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>

          <aside className="lg:col-span-3 w-full max-w-[270px] mx-auto lg:mx-0 lg:ml-auto space-y-4">
            <div
              className={`rounded-[1.5rem] border p-4 backdrop-blur-xl transition-colors ${
                isCriticalTime
                  ? "bg-rose-500/10 border-rose-500/30 text-rose-900"
                  : "bg-white/85 border-white shadow-[0_16px_45px_-15px_rgba(28,25,23,0.1)]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500">
                  Sisa Waktu
                </span>
                <Clock
                  className={`w-3.5 h-3.5 ${
                    isCriticalTime
                      ? "text-rose-700 animate-pulse"
                      : "text-teal-700"
                  }`}
                />
              </div>
              <div className="mt-1.5 font-mono text-2xl sm:text-3xl font-bold tracking-tight">
                {formatDuration(secondsLeft)}
              </div>
              <p className="text-[11px] text-stone-500 mt-1 leading-snug">
                Otomatis selesai saat waktu habis.
              </p>
            </div>

            <div className="rounded-[1.5rem] bg-white/85 backdrop-blur-xl border border-white shadow-[0_16px_45px_-15px_rgba(28,25,23,0.1)] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-bold text-stone-800">
                  Daftar Nomor
                </h2>
                <span className="font-mono text-[11px] text-stone-500">
                  {answeredCount}/{orderedQuestions.length}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-stone-600">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-xs bg-teal-700 inline-block" />
                  Terisi
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-xs bg-stone-100 border border-stone-300 inline-block" />
                  Kosong
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-xs ring-2 ring-amber-500 bg-white inline-block" />
                  Aktif
                </span>
              </div>

              <div className="max-h-88 overflow-y-auto pr-1">
                <div className="grid grid-cols-5 gap-1.5 p-1">
                  {orderedQuestions.map((q, idx) => {
                    const isAnswered = Boolean(savedAnswers[q.id]);
                    const isCurrent = idx === currentIndex;
                    const colorClass = isAnswered
                      ? "bg-teal-700 text-white border border-teal-800 hover:bg-teal-800"
                      : "bg-stone-100/90 text-stone-700 border border-stone-200 hover:bg-stone-200/70";
                    const activeRing = isCurrent
                      ? "ring-2 ring-amber-500 ring-offset-1 ring-offset-white"
                      : "";

                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => goToIndex(idx)}
                        className={`w-full aspect-square flex items-center justify-center rounded-md font-mono text-[10px] font-bold transition-all cursor-pointer ${colorClass} ${activeRing}`}
                      >
                        {q.id}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2.5 border-t border-stone-200/70">
                <button
                  type="button"
                  onClick={() => {
                    setIsFinished(true);
                    setFinishReason("manual");
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-rose-700 hover:bg-rose-800 text-white font-semibold py-2 px-3 text-xs transition cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Selesai Tes</span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
