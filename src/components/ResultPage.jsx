import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  RotateCcw,
  LogOut,
  Trophy,
  AlertTriangle,
  BarChart3,
  BookOpen,
  Sparkles,
  Target,
  TrendingDown,
  Clock,
  Lightbulb,
  ChevronLeft,
  ChevronRight,
  BookOpenCheck,
} from "lucide-react";
import {
  DEFAULT_PASSING_GRADES,
  computeExamAnalysis,
  formatDuration,
} from "../utils/examAnalysis";
import { sortQuestionsBySummaryOrder } from "../data/questionBuilder";
import { RichTextWithTables } from "./ExamPage";

function ReviewExamSection({ questions = [], savedAnswers = {} }) {
  const orderedQuestions = useMemo(
    () => sortQuestionsBySummaryOrder(questions),
    [questions],
  );

  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [activeIndex, setActiveIndex] = useState(0);

  const reviewItems = useMemo(() => {
    return orderedQuestions
      .map((q, idx) => {
        const rawAns = savedAnswers[q.id];
        const userAns =
          typeof rawAns === "string" && rawAns.trim() ? rawAns.trim() : null;

        let pts = 0;
        if (userAns) {
          if (q.category === "TKP" && q.tkpScores) {
            pts = Number(q.tkpScores[userAns] ?? 0);
          } else {
            pts = userAns === q.correctKey ? 5 : 0;
          }
        }

        let reviewStatus = "UNANSWERED";
        if (!userAns) {
          reviewStatus = "UNANSWERED";
        } else if (q.category === "TKP") {
          reviewStatus = pts === 5 ? "CORRECT" : "WRONG";
        } else {
          reviewStatus = userAns === q.correctKey ? "CORRECT" : "WRONG";
        }

        return {
          ...q,
          orderIndex: idx,
          userAns,
          pts,
          reviewStatus,
        };
      })
      .filter((item) => {
        const matchCat =
          categoryFilter === "ALL" || item.category === categoryFilter;
        const matchStatus =
          statusFilter === "ALL" ||
          (statusFilter === "WRONG" && item.reviewStatus === "WRONG") ||
          (statusFilter === "UNANSWERED" &&
            item.reviewStatus === "UNANSWERED") ||
          (statusFilter === "CORRECT" && item.reviewStatus === "CORRECT");
        return matchCat && matchStatus;
      });
  }, [orderedQuestions, savedAnswers, categoryFilter, statusFilter]);

  useEffect(() => {
    setActiveIndex(0);
  }, [categoryFilter, statusFilter, reviewItems.length]);

  const safeIndex =
    reviewItems.length > 0
      ? Math.min(Math.max(0, activeIndex), reviewItems.length - 1)
      : 0;
  const currentItem = reviewItems[safeIndex] || null;

  const getGridButtonClass = (item, isCurrent) => {
    const activeRing = isCurrent
      ? "ring-2 ring-amber-500 ring-offset-1 ring-offset-white"
      : "";

    if (item.reviewStatus === "CORRECT") {
      return `bg-emerald-600 text-white border border-emerald-700 hover:bg-emerald-700 ${activeRing}`;
    }
    if (item.reviewStatus === "UNANSWERED") {
      return `bg-amber-400 text-stone-950 border border-amber-500 hover:bg-amber-500 ${activeRing}`;
    }
    return `bg-rose-600 text-white border border-rose-700 hover:bg-rose-700 ${activeRing}`;
  };

  const getOptionStyle = (optKey, item) => {
    const isSelected = item.userAns === optKey;
    const isCorrectOpt = item.correctKey === optKey;
    const tkpScore =
      item.category === "TKP" && item.tkpScores ? item.tkpScores[optKey] : null;

    if (!item.userAns) {
      if (isCorrectOpt) {
        return {
          cardClass:
            "border-emerald-600 bg-emerald-500/15 text-emerald-950 font-medium",
          badgeClass: "bg-emerald-600 text-white border-emerald-600",
          tagText:
            tkpScore !== null ? `Skor ${tkpScore} · Kunci` : "Jawaban Benar",
          tagClass: "bg-emerald-600/15 text-emerald-900",
        };
      }
      return {
        cardClass: "border-stone-200/80 bg-white/75 text-stone-700",
        badgeClass: "bg-stone-100 text-stone-700 border-stone-300",
        tagText: tkpScore !== null ? `Skor ${tkpScore}` : null,
        tagClass: "bg-stone-100 text-stone-600",
      };
    }

    if (isSelected && !isCorrectOpt) {
      return {
        cardClass: "border-rose-600 bg-rose-500/15 text-rose-950 font-medium",
        badgeClass: "bg-rose-600 text-white border-rose-600",
        tagText:
          tkpScore !== null
            ? `Dipilih · Skor ${tkpScore}`
            : "Jawaban Anda (Salah)",
        tagClass: "bg-rose-600/15 text-rose-900",
      };
    }

    if (isCorrectOpt) {
      return {
        cardClass:
          "border-emerald-600 bg-emerald-500/15 text-emerald-950 font-medium",
        badgeClass: "bg-emerald-600 text-white border-emerald-600",
        tagText: isSelected
          ? tkpScore !== null
            ? `Dipilih · Skor ${tkpScore}`
            : "Jawaban Anda (Benar)"
          : tkpScore !== null
            ? `Skor ${tkpScore} · Kunci`
            : "Jawaban Benar",
        tagClass: "bg-emerald-600/15 text-emerald-900",
      };
    }

    return {
      cardClass: "border-stone-200/80 bg-white/75 text-stone-700",
      badgeClass: "bg-stone-100 text-stone-700 border-stone-300",
      tagText: tkpScore !== null ? `Skor ${tkpScore}` : null,
      tagClass: "bg-stone-100 text-stone-600",
    };
  };

  return (
    <section className="space-y-4">
      {/* Header & Filter */}
      <div className="rounded-[2rem] bg-white/85 backdrop-blur-xl border border-white shadow-[0_20px_60px_-15px_rgba(28,25,23,0.1)] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-teal-900/10 text-teal-900 flex items-center justify-center">
            <BookOpenCheck className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-stone-900">
              Pembahasan Soal ({reviewItems.length} soal)
            </h2>
            <p className="text-xs text-stone-500">
              Klik nomor pada grid di samping untuk melihat soal dan pembahasan
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full bg-stone-100 p-1 text-xs">
            {["ALL", "TWK", "TIU", "TKP"].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1 rounded-full font-mono font-medium transition cursor-pointer ${
                  categoryFilter === cat
                    ? "bg-stone-900 text-white"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                {cat === "ALL" ? "Semua" : cat}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-full bg-stone-100 p-1 text-xs">
            {[
              { id: "ALL", label: "Semua" },
              { id: "CORRECT", label: "Benar" },
              { id: "WRONG", label: "Salah" },
              { id: "UNANSWERED", label: "Kosong" },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`px-3 py-1 rounded-full font-medium transition cursor-pointer ${
                  statusFilter === st.id
                    ? "bg-teal-800 text-white"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {!currentItem ? (
        <div className="rounded-[2rem] bg-white/85 backdrop-blur-xl border border-white p-10 text-center text-sm text-stone-500">
          Tidak ada soal yang sesuai dengan filter saat ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* CARD SOAL & PEMBAHASAN (LEBAR lg:col-span-9 SEPERTI HALAMAN EXAM) */}
          <div className="lg:col-span-9 rounded-[2rem] bg-white/85 backdrop-blur-xl border border-white shadow-[0_20px_60px_-15px_rgba(28,25,23,0.12)] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-stone-200/80">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-stone-900 text-[#f7f4ee]">
                  Soal #{currentItem.id}
                </span>
                <span className="font-mono text-xs font-semibold px-3 py-1 rounded-full bg-teal-900/10 text-teal-900">
                  {currentItem.category}
                </span>
                <span className="text-xs font-medium text-stone-600">
                  {currentItem.topic}
                </span>
              </div>

              <span
                className={`font-mono text-xs font-bold px-3 py-1 rounded-full ${
                  currentItem.reviewStatus === "CORRECT"
                    ? "bg-emerald-500/15 text-emerald-900"
                    : currentItem.reviewStatus === "UNANSWERED"
                      ? "bg-amber-500/20 text-amber-950"
                      : "bg-rose-500/15 text-rose-900"
                }`}
              >
                {currentItem.reviewStatus === "CORRECT"
                  ? `Benar (+${currentItem.pts})`
                  : currentItem.reviewStatus === "UNANSWERED"
                    ? "Tidak Diisi (+0)"
                    : `Salah (+${currentItem.pts})`}
              </span>
            </div>

            <div className="space-y-3">
              <RichTextWithTables
                text={currentItem.prompt}
                tableData={currentItem.tableData}
              />
            </div>

            <div className="space-y-2.5">
              {(currentItem.options || []).map((opt) => {
                const style = getOptionStyle(opt.key, currentItem);
                return (
                  <div
                    key={opt.key}
                    className={`w-full rounded-2xl border px-4 py-3.5 flex items-start justify-between gap-3 transition ${style.cardClass}`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-full border font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${style.badgeClass}`}
                      >
                        {opt.key}
                      </span>
                      <div className="text-sm sm:text-base leading-relaxed min-w-0">
                        <RichTextWithTables text={opt.label} compact />
                      </div>
                    </div>

                    {style.tagText && (
                      <span
                        className={`text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full shrink-0 ${style.tagClass}`}
                      >
                        {style.tagText}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Pembahasan di Bawah Opsi */}
            <div className="rounded-2xl bg-[#f7f4ee] border border-stone-200/80 p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-teal-900">
                  Pembahasan
                </span>
                <span className="text-xs font-mono text-stone-600">
                  Jawaban Anda:{" "}
                  <strong className="text-stone-900">
                    {currentItem.userAns ?? "Kosong"}
                  </strong>{" "}
                  · Kunci:{" "}
                  <strong className="text-emerald-800">
                    {currentItem.correctKey}
                  </strong>
                </span>
              </div>

              {currentItem.explanation ? (
                <RichTextWithTables
                  text={currentItem.explanation}
                  isExplanation
                />
              ) : (
                <p className="text-sm text-stone-500">
                  Pembahasan belum tersedia untuk soal ini.
                </p>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-stone-200/70">
              <button
                type="button"
                disabled={safeIndex === 0}
                onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 disabled:opacity-40 hover:bg-stone-50 transition cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Sebelumnya</span>
              </button>

              <span className="text-xs font-mono text-stone-500">
                {safeIndex + 1} / {reviewItems.length}
              </span>

              <button
                type="button"
                disabled={safeIndex >= reviewItems.length - 1}
                onClick={() =>
                  setActiveIndex((prev) =>
                    Math.min(reviewItems.length - 1, prev + 1),
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-4 py-2 text-xs font-semibold text-[#f7f4ee] disabled:opacity-40 hover:bg-teal-800 transition cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Berikutnya</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* CARD GRID NOMOR SOAL (UKURAN & SKEMA GRID + SCROLL SEPERTI EXAM) */}
          <aside className="lg:col-span-3 w-full max-w-[270px] mx-auto lg:mx-0 lg:ml-auto rounded-[1.5rem] bg-white/85 backdrop-blur-xl border border-white shadow-[0_16px_45px_-15px_rgba(28,25,23,0.1)] p-4 space-y-3 lg:sticky lg:top-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-stone-800">Daftar Nomor</h3>
              <span className="font-mono text-[11px] text-stone-500">
                {reviewItems.length} soal
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-stone-600">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-xs bg-emerald-600 inline-block" />
                Benar
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-xs bg-rose-600 inline-block" />
                Salah
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-xs bg-amber-400 inline-block" />
                Kosong
              </span>
            </div>

            <div className="max-h-88 overflow-y-auto pr-1">
              <div className="grid grid-cols-5 gap-1.5 p-1">
                {reviewItems.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`w-full aspect-square flex items-center justify-center rounded-md font-mono text-[10px] font-bold transition-all cursor-pointer ${getGridButtonClass(
                      item,
                      idx === safeIndex,
                    )}`}
                  >
                    {item.id}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}

export default function ResultPage({
  user,
  questions = [],
  savedAnswers = {},
  secondsLeft = 0,
  durationSeconds = 100 * 60,
  finishReason = "manual",
  passingGrades = DEFAULT_PASSING_GRADES,
  aiSuggestion = null,
  onRestart,
  onLogout,
}) {
  const orderedQuestions = useMemo(
    () => sortQuestionsBySummaryOrder(questions),
    [questions],
  );

  const analysis = useMemo(
    () =>
      computeExamAnalysis({
        questions: orderedQuestions,
        savedAnswers,
        secondsLeft,
        durationSeconds,
        passingGrades,
        aiSuggestion,
      }),
    [
      orderedQuestions,
      savedAnswers,
      secondsLeft,
      durationSeconds,
      passingGrades,
      aiSuggestion,
    ],
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f7f4ee] text-stone-900 px-4 sm:px-8 py-8 selection:bg-amber-200">
      <div className="pointer-events-none absolute -top-24 left-10 h-96 w-96 rounded-full bg-teal-300/25 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-10 h-96 w-96 rounded-full bg-amber-300/30 blur-3xl" />

      <div className="relative z-10 max-w-6xl mx-auto space-y-6">
        {/* 1. HEADER & RINGKASAN SKOR */}
        <div className="rounded-[2rem] bg-white/85 backdrop-blur-xl border border-white shadow-[0_20px_60px_-15px_rgba(28,25,23,0.12)] p-6 sm:p-9">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-stone-200/80">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-900/10 text-teal-900 px-3.5 py-1 text-xs font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {finishReason === "timeout"
                    ? "Waktu Habis — Tes Otomatis Diselesaikan"
                    : "Sesi Tes Selesai"}
                </span>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold ${
                    analysis.isOverallPassed
                      ? "bg-emerald-500/15 text-emerald-900"
                      : "bg-amber-500/20 text-amber-950"
                  }`}
                >
                  {analysis.isOverallPassed ? (
                    <>
                      <Trophy className="w-3.5 h-3.5 text-emerald-700" />
                      Memenuhi Passing Grade
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                      Belum Memenuhi Passing Grade
                    </>
                  )}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-3">
                Hasil & Analisis Simulasi SKD
              </h1>
              <p className="text-sm text-stone-500 mt-1">
                Peserta:{" "}
                <span className="font-medium text-stone-800">
                  {user?.username || "Peserta"}
                </span>{" "}
                · Durasi terpakai:{" "}
                <span className="font-mono text-stone-700">
                  {formatDuration(analysis.elapsedSeconds)}
                </span>{" "}
                (rata-rata {analysis.avgSecondsPerQuestion} detik/soal)
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onRestart}
                className="inline-flex items-center gap-2 rounded-full bg-stone-900 hover:bg-teal-800 text-[#f7f4ee] px-4 py-2.5 text-xs font-medium transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Ulangi Tes</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white/70 hover:bg-white px-4 py-2.5 text-xs font-medium text-stone-700 transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 my-6">
            <div className="rounded-2xl bg-[#f7f4ee] border border-stone-200/70 p-4">
              <p className="text-xs font-mono uppercase tracking-wider text-stone-500">
                Total Skor SKD
              </p>
              <p className="text-3xl font-bold text-teal-900 mt-1">
                {analysis.totalScore}{" "}
                <span className="text-sm font-normal text-stone-500">
                  / {analysis.maxPossibleScore}
                </span>
              </p>
            </div>
            <div className="rounded-2xl bg-[#f7f4ee] border border-stone-200/70 p-4">
              <p className="text-xs font-mono uppercase tracking-wider text-stone-500">
                Terjawab
              </p>
              <p className="text-3xl font-bold text-stone-900 mt-1">
                {analysis.answeredCount}{" "}
                <span className="text-sm font-normal text-stone-500">
                  / {orderedQuestions.length}
                </span>
              </p>
            </div>
            <div className="rounded-2xl bg-[#f7f4ee] border border-stone-200/70 p-4">
              <p className="text-xs font-mono uppercase tracking-wider text-stone-500">
                Benar / Skor 5
              </p>
              <p className="text-3xl font-bold text-emerald-800 mt-1">
                {analysis.correctCount}
              </p>
            </div>
            <div className="rounded-2xl bg-[#f7f4ee] border border-stone-200/70 p-4">
              <p className="text-xs font-mono uppercase tracking-wider text-stone-500">
                Poin Hilang
              </p>
              <p className="text-3xl font-bold text-rose-700 mt-1">
                -{analysis.totalLostPoints}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
              <BarChart3 className="w-4 h-4 text-teal-700" />
              <span>Capaian Subtes vs Passing Grade</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {analysis.categoryStatus.map((cat) => {
                const progressWidth = Math.min(
                  100,
                  Math.round((cat.score / Math.max(1, cat.max)) * 100),
                );
                const pgMarkerPct = Math.min(
                  100,
                  Math.round((cat.passingGrade / Math.max(1, cat.max)) * 100),
                );

                return (
                  <div
                    key={cat.category}
                    className="rounded-2xl border border-stone-200/80 bg-white/80 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-mono text-sm font-bold text-stone-900">
                          {cat.category}
                        </span>
                        <p className="text-xs text-stone-500">
                          Terjawab {cat.answered}/{cat.total} · Capaian{" "}
                          {cat.accuracyPct}%
                        </p>
                      </div>
                      <span
                        className={`text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full ${
                          cat.passed
                            ? "bg-emerald-500/15 text-emerald-800"
                            : "bg-rose-500/15 text-rose-800"
                        }`}
                      >
                        {cat.passed
                          ? `Lulus (+${cat.gap})`
                          : `Kurang ${Math.abs(cat.gap)}`}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between">
                      <span className="font-mono text-2xl font-bold text-stone-900">
                        {cat.score}
                        <span className="text-xs font-normal text-stone-400">
                          {" "}
                          / {cat.max}
                        </span>
                      </span>
                      <span className="text-xs text-stone-500 font-mono">
                        PG: {cat.passingGrade}
                      </span>
                    </div>

                    <div className="relative h-2.5 w-full rounded-full bg-stone-200/80 overflow-visible">
                      <div
                        className={`h-full rounded-full transition-all ${
                          cat.passed ? "bg-teal-700" : "bg-amber-500"
                        }`}
                        style={{ width: `${progressWidth}%` }}
                      />
                      <div
                        title={`Ambang Batas: ${cat.passingGrade}`}
                        className="absolute -top-1 bottom-[-4px] w-0.5 bg-stone-900"
                        style={{ left: `${pgMarkerPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 2. ANALISIS PERHITUNGAN & SARAN AI SUGESTIF */}
        <section className="rounded-[2rem] bg-white/85 backdrop-blur-xl border border-white shadow-[0_20px_60px_-15px_rgba(28,25,23,0.12)] p-6 sm:p-9 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200/80">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-amber-800">
                <Target className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-stone-900">
                  Hasil Analisis & Saran Belajar
                </h2>
                <p className="text-xs text-stone-500">
                  Angka kebocoran poin bersifat pasti; rekomendasi AI bersifat
                  saran belajar
                </p>
              </div>
            </div>

            {analysis.weakestCategory && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 border border-rose-500/20 px-3.5 py-1.5 text-xs font-semibold text-rose-900">
                <TrendingDown className="w-3.5 h-3.5 text-rose-700" />
                Capaian Terendah: {analysis.weakestCategory.category} (
                {analysis.weakestCategory.accuracyPct}%)
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-stone-200/80 bg-white/80 p-4">
              <p className="text-[11px] font-mono uppercase tracking-wider text-stone-500">
                Hilang karena Salah
              </p>
              <p className="text-xl font-bold text-rose-700 mt-1 font-mono">
                -{analysis.lostFromWrong} poin
              </p>
              <p className="text-[11px] text-stone-500 mt-0.5">
                {analysis.wrongCount} soal keliru
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200/80 bg-white/80 p-4">
              <p className="text-[11px] font-mono uppercase tracking-wider text-stone-500">
                Hilang karena Kosong
              </p>
              <p className="text-xl font-bold text-stone-800 mt-1 font-mono">
                -{analysis.lostFromUnanswered} poin
              </p>
              <p className="text-[11px] text-stone-500 mt-0.5">
                {analysis.unansweredCount} soal kosong
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200/80 bg-white/80 p-4">
              <p className="text-[11px] font-mono uppercase tracking-wider text-stone-500">
                Selisih TKP (&lt; 5)
              </p>
              <p className="text-xl font-bold text-amber-700 mt-1 font-mono">
                -{analysis.lostFromSuboptimalTkp} poin
              </p>
              <p className="text-[11px] text-stone-500 mt-0.5">
                {analysis.partialCount} soal skor 1–4
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200/80 bg-white/80 p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-mono uppercase tracking-wider text-stone-500">
                  Tempo Pengerjaan
                </p>
                <Clock className="w-3.5 h-3.5 text-teal-700" />
              </div>
              <p className="text-xl font-bold text-teal-900 mt-1 font-mono">
                {analysis.avgSecondsPerQuestion} dtk/soal
              </p>
              <p className="text-[11px] text-stone-500 mt-0.5">
                Acuan umum: &le; 60 dtk/soal
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#f7f4ee] border border-stone-200/80 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-amber-900">
                <Lightbulb className="w-4 h-4 shrink-0 text-amber-700" />
                <h3 className="text-sm font-bold">
                  Saran Fokus Belajar (Sugestif AI)
                </h3>
              </div>
              <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-950">
                Saran · Bukan Skor Pasti
              </span>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              {analysis.aiSuggestion.summaryNote} —{" "}
              <span className="text-stone-800 font-medium">
                {analysis.aiSuggestion.pacingSuggestion}
              </span>
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {analysis.aiSuggestion.focusSuggestions.map((s, idx) => (
                <div
                  key={`${s.category}-${s.topic}-${idx}`}
                  className="rounded-xl bg-white/90 border border-stone-200/70 p-3.5 space-y-1.5"
                >
                  <span className="font-mono text-[10px] font-bold text-teal-900 bg-teal-700/10 px-2 py-0.5 rounded">
                    {s.category} · {s.topic}
                  </span>
                  <p className="text-xs font-semibold text-stone-800 leading-snug">
                    {s.suggestion}
                  </p>
                  <p className="text-[11px] text-stone-500 leading-relaxed">
                    {s.studyTip}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 h-full rounded-2xl border border-stone-200/80 bg-white/75 p-5 flex flex-col space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-stone-900">
                  Peringkat Penguasaan Materi
                </h3>
                <span className="text-[11px] font-mono text-stone-400">
                  {analysis.topicsSorted.length} topik
                </span>
              </div>

              <div className="space-y-3 flex-1">
                {analysis.topicsSorted.map((item) => {
                  const barColor =
                    item.pct < 60
                      ? "bg-rose-500"
                      : item.pct < 80
                        ? "bg-amber-500"
                        : "bg-teal-700";
                  const textColor =
                    item.pct < 60
                      ? "text-rose-700"
                      : item.pct < 80
                        ? "text-amber-700"
                        : "text-emerald-800";

                  return (
                    <div
                      key={`${item.category}-${item.topic}`}
                      className="space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-stone-900 text-[#f7f4ee] shrink-0">
                            {item.category}
                          </span>
                          <span className="font-medium text-stone-800 truncate">
                            {item.topic}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 font-mono">
                          <span className="text-[11px] text-stone-500">
                            {item.score}/{item.max}
                          </span>
                          <span className={`font-bold ${textColor}`}>
                            {item.pct}%
                          </span>
                        </div>
                      </div>
                      <div className="h-2 w-full rounded-full bg-stone-200/75 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${barColor}`}
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 h-full flex flex-col gap-4">
              <div className="rounded-2xl bg-rose-500/[0.06] border border-rose-500/20 p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-rose-700" />
                  <h3 className="text-sm font-bold text-rose-950">
                    Prioritas Latihan Ulang
                  </h3>
                </div>
                <div className="space-y-2">
                  {analysis.weakestTopics.map((item) => (
                    <div
                      key={`weak-${item.category}-${item.topic}`}
                      className="rounded-xl bg-white/90 border border-rose-200/70 px-3.5 py-2.5 flex items-center justify-between gap-2"
                    >
                      <div>
                        <span className="font-mono text-[10px] font-bold text-rose-800 bg-rose-500/10 px-1.5 py-0.5 rounded">
                          {item.category}
                        </span>
                        <p className="text-xs font-semibold text-stone-800 mt-0.5">
                          {item.topic}
                        </p>
                      </div>
                      <div className="text-right font-mono">
                        <span className="text-xs font-bold text-rose-700">
                          {item.pct}%
                        </span>
                        <p className="text-[10px] text-stone-500">
                          -{item.lostPts} poin
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-teal-500/[0.06] border border-teal-600/20 p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-teal-800" />
                  <h3 className="text-sm font-bold text-teal-950">
                    Materi Paling Dikuasai
                  </h3>
                </div>
                <div className="space-y-2">
                  {analysis.strongestTopics.map((item) => (
                    <div
                      key={`strong-${item.category}-${item.topic}`}
                      className="rounded-xl bg-white/90 border border-teal-200/70 px-3.5 py-2.5 flex items-center justify-between gap-2"
                    >
                      <div>
                        <span className="font-mono text-[10px] font-bold text-teal-900 bg-teal-700/10 px-1.5 py-0.5 rounded">
                          {item.category}
                        </span>
                        <p className="text-xs font-semibold text-stone-800 mt-0.5">
                          {item.topic}
                        </p>
                      </div>
                      <span className="font-mono text-xs font-bold text-emerald-800">
                        {item.pct}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. CARD PEMBAHASAN SOAL & GRID NOMOR SOAL */}
        <ReviewExamSection
          questions={orderedQuestions}
          savedAnswers={savedAnswers}
        />
      </div>
    </div>
  );
}
