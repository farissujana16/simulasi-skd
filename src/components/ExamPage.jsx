import { useEffect, useMemo, useState } from "react";
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  BookmarkCheck,
  CheckCircle2,
  RotateCcw,
  LogOut,
  Flag,
  Sparkles,
} from "lucide-react";

function build110Questions() {
  const questions = [];

  // 1–30: TWK (30 soal)
  const twkTopics = [
    "Nasionalisme",
    "Integritas",
    "Bela Negara",
    "Pilar Negara",
    "Bahasa Negara",
  ];
  for (let i = 1; i <= 30; i += 1) {
    const topic = twkTopics[(i - 1) % twkTopics.length];
    questions.push({
      id: i,
      category: "TWK",
      topic,
      prompt: `[TWK · ${topic}] Dalam kehidupan berbangsa dan bernegara, situasi nomor ${i} menuntut sikap yang paling mencerminkan pengamalan nilai kebangsaan secara konsisten. Tindakan manakah yang paling tepat?`,
      options: [
        {
          key: "A",
          label: `Mengutamakan kepentingan kelompok sendiri pada kasus ke-${i} sebelum mempertimbangkan dampak luas.`,
        },
        {
          key: "B",
          label: `Menjunjung tinggi prinsip persatuan, keadilan, dan aturan hukum yang berlaku pada kasus ke-${i}.`,
        },
        {
          key: "C",
          label: `Menghindari keterlibatan pada isu kebangsaan nomor ${i} karena dianggap bukan urusan pribadi.`,
        },
        {
          key: "D",
          label: `Mengambil keputusan sepihak tanpa mengindahkan musyawarah pada peristiwa ke-${i}.`,
        },
        {
          key: "E",
          label: `Menunda sikap tegas hingga tekanan publik meningkat pada kasus ke-${i}.`,
        },
      ],
      correctKey: "B",
      explanation: `Sikap pada butir B paling selaras dengan nilai ${topic} dan kepentingan nasional.`,
    });
  }

  // 31–65: TIU (35 soal)
  const tiuTopics = [
    "Penalaran Numerik",
    "Silogisme & Analogi",
    "Figural & Pola",
    "Aritmetika & Perbandingan",
  ];
  for (let i = 31; i <= 65; i += 1) {
    const topic = tiuTopics[(i - 31) % tiuTopics.length];
    const base = (i - 30) * 2;
    questions.push({
      id: i,
      category: "TIU",
      topic,
      prompt: `[TIU · ${topic}] Diketahui pola hubungan logis/numerik pada soal ke-${i} mengikuti urutan ${base}, ${base + 4}, ${base + 8}, ${base + 12}, ... Nilai atau simpulan berikutnya yang paling tepat adalah...`,
      options: [
        { key: "A", label: `Hasil/simpulan A (${base + 14})` },
        { key: "B", label: `Hasil/simpulan B (${base + 15})` },
        { key: "C", label: `Hasil/simpulan C (${base + 16})` },
        { key: "D", label: `Hasil/simpulan D (${base + 18})` },
        { key: "E", label: `Hasil/simpulan E (${base + 20})` },
      ],
      correctKey: "C",
      explanation: `Selisih tetap +4 pada setiap langkah menghasilkan ${base + 16}.`,
    });
  }

  // 66–110: TKP (45 soal, skor 1–5 per opsi)
  const tkpTopics = [
    "Pelayanan Publik",
    "Jejaring Kerja",
    "Sosial Budaya",
    "Teknologi Informasi & Komunikasi",
    "Profesionalisme",
    "Anti Radikalisme",
  ];
  for (let i = 66; i <= 110; i += 1) {
    const topic = tkpTopics[(i - 66) % tkpTopics.length];
    questions.push({
      id: i,
      category: "TKP",
      topic,
      prompt: `[TKP · ${topic}] Di lingkungan kerja atau masyarakat, kamu menghadapi dinamika pada situasi ke-${i} yang membutuhkan respons cepat, terukur, dan berintegritas. Langkah yang paling tepat kamu lakukan adalah...`,
      options: [
        {
          key: "A",
          label:
            "Menangani inti masalah secara konstruktif, komunikatif, dan tetap mengikuti prosedur yang berlaku.",
        },
        {
          key: "B",
          label:
            "Membantu sebatas tugas rutin lalu menyerahkan sisanya tanpa koordinasi lanjutan.",
        },
        {
          key: "C",
          label:
            "Menunggu arahan berulang kali meskipun langkah awal sudah jelas.",
        },
        {
          key: "D",
          label:
            "Mengeluhkan kendala yang muncul sebelum mencoba mencari alternatif solusi.",
        },
        {
          key: "E",
          label:
            "Mengabaikan situasi tersebut karena sedang fokus pada pekerjaan lain.",
        },
      ],
      tkpScores: { A: 5, B: 4, C: 3, D: 2, E: 1 },
      correctKey: "A",
      explanation: `Opsi A menunjukkan kualitas terbaik (skor 5) untuk aspek ${topic}.`,
    });
  }

  return questions;
}

const DEFAULT_110_QUESTIONS = build110Questions();

function formatDuration(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;

  if (hrs > 0) {
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function ExamPage({
  user,
  onLogout,
  questions = DEFAULT_110_QUESTIONS,
  durationSeconds = 110 * 60,
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [draftAnswers, setDraftAnswers] = useState({});
  const [savedAnswers, setSavedAnswers] = useState({});
  const [saveToast, setSaveToast] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(durationSeconds);
  const [isFinished, setIsFinished] = useState(false);
  const [finishReason, setFinishReason] = useState(null);

  const currentQuestion = questions[currentIndex];

  useEffect(() => {
    if (isFinished) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsFinished(true);
          setFinishReason("timeout");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isFinished]);

  const handleSelectOption = (optionKey) => {
    if (isFinished) return;
    setSaveToast("");
    setDraftAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionKey,
    }));
  };

  const handleSaveAnswer = () => {
    if (isFinished) return;
    const chosen =
      draftAnswers[currentQuestion.id] ?? savedAnswers[currentQuestion.id];
    if (!chosen) {
      setSaveToast("Pilih salah satu opsi dulu sebelum menyimpan.");
      return;
    }

    setSavedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: chosen,
    }));
    setSaveToast(`Jawaban nomor ${currentQuestion.id} tersimpan.`);
  };

  const goToIndex = (nextIdx) => {
    if (nextIdx < 0 || nextIdx >= questions.length) return;
    setSaveToast("");
    setCurrentIndex(nextIdx);
  };

  const handleNext = () => {
    const chosen = draftAnswers[currentQuestion.id];
    if (chosen && savedAnswers[currentQuestion.id] !== chosen) {
      setSavedAnswers((prev) => ({
        ...prev,
        [currentQuestion.id]: chosen,
      }));
    }
    goToIndex(currentIndex + 1);
  };

  const handlePrev = () => {
    goToIndex(currentIndex - 1);
  };

  const handleFinishManual = () => {
    setIsFinished(true);
    setFinishReason("manual");
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setDraftAnswers({});
    setSavedAnswers({});
    setSaveToast("");
    setSecondsLeft(durationSeconds);
    setIsFinished(false);
    setFinishReason(null);
  };

  const summary = useMemo(() => {
    let answeredCount = 0;
    let totalScore = 0;
    let maxPossibleScore = 0;

    const byCategory = {
      TWK: { score: 0, max: 0, answered: 0, total: 0 },
      TIU: { score: 0, max: 0, answered: 0, total: 0 },
      TKP: { score: 0, max: 0, answered: 0, total: 0 },
    };

    const details = questions.map((q) => {
      const userAns = savedAnswers[q.id] || null;
      if (userAns) answeredCount += 1;

      if (!byCategory[q.category]) {
        byCategory[q.category] = { score: 0, max: 0, answered: 0, total: 0 };
      }
      byCategory[q.category].total += 1;
      byCategory[q.category].max += 5;
      if (userAns) byCategory[q.category].answered += 1;

      maxPossibleScore += 5;

      if (q.category === "TKP" && q.tkpScores) {
        const pts = userAns ? (q.tkpScores[userAns] ?? 0) : 0;
        totalScore += pts;
        byCategory[q.category].score += pts;
        return { ...q, userAns, pts, maxPts: 5 };
      }

      const isCorrect = userAns === q.correctKey;
      const pts = isCorrect ? 5 : 0;
      totalScore += pts;
      byCategory[q.category].score += pts;
      return { ...q, userAns, pts, maxPts: 5, isCorrect };
    });

    return {
      answeredCount,
      unansweredCount: questions.length - answeredCount,
      totalScore,
      maxPossibleScore,
      byCategory,
      details,
    };
  }, [questions, savedAnswers]);

  if (isFinished) {
    return (
      <div className="relative min-h-screen overflow-hidden bg-[#f7f4ee] text-stone-900 px-4 sm:px-8 py-8">
        <div className="pointer-events-none absolute -top-24 left-10 h-96 w-96 rounded-full bg-teal-300/25 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-10 h-96 w-96 rounded-full bg-amber-300/30 blur-3xl" />

        <div className="relative z-10 max-w-5xl mx-auto space-y-6">
          <div className="rounded-[2rem] bg-white/85 backdrop-blur-xl border border-white shadow-[0_20px_60px_-15px_rgba(28,25,23,0.12)] p-6 sm:p-9">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-stone-200/80">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-teal-900/10 text-teal-900 px-3.5 py-1 text-xs font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {finishReason === "timeout"
                    ? "Waktu Habis — Tes Otomatis Diselesaikan"
                    : "Sesi Tes Selesai"}
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-3">
                  Hasil Latihan SKD ({questions.length} Soal)
                </h1>
                <p className="text-sm text-stone-500 mt-1">
                  Peserta:{" "}
                  <span className="font-medium text-stone-700">
                    {user?.username}
                  </span>{" "}
                  · Sisa waktu:{" "}
                  <span className="font-mono">
                    {formatDuration(secondsLeft)}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleRestart}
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

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-6">
              <div className="rounded-2xl bg-[#f7f4ee] border border-stone-200/70 p-4">
                <p className="text-xs font-mono uppercase tracking-wider text-stone-500">
                  Total Skor
                </p>
                <p className="text-3xl font-bold text-teal-900 mt-1">
                  {summary.totalScore}{" "}
                  <span className="text-sm font-normal text-stone-500">
                    / {summary.maxPossibleScore}
                  </span>
                </p>
              </div>

              <div className="rounded-2xl bg-[#f7f4ee] border border-stone-200/70 p-4">
                <p className="text-xs font-mono uppercase tracking-wider text-stone-500">
                  Soal Terjawab
                </p>
                <p className="text-3xl font-bold text-stone-900 mt-1">
                  {summary.answeredCount}{" "}
                  <span className="text-sm font-normal text-stone-500">
                    / {questions.length}
                  </span>
                </p>
              </div>

              <div className="rounded-2xl bg-[#f7f4ee] border border-stone-200/70 p-4">
                <p className="text-xs font-mono uppercase tracking-wider text-stone-500">
                  Belum Terjawab
                </p>
                <p className="text-3xl font-bold text-amber-700 mt-1">
                  {summary.unansweredCount}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-7">
              {["TWK", "TIU", "TKP"].map((cat) => {
                const info = summary.byCategory[cat];
                return (
                  <div
                    key={cat}
                    className="rounded-2xl border border-stone-200/80 bg-white/70 px-4 py-3 flex items-center justify-between"
                  >
                    <div>
                      <span className="font-mono text-xs font-bold text-teal-900">
                        {cat}
                      </span>
                      <p className="text-xs text-stone-500">
                        Terjawab {info.answered}/{info.total}
                      </p>
                    </div>
                    <span className="font-mono text-base font-bold text-stone-900">
                      {info.score}{" "}
                      <span className="text-xs font-normal text-stone-400">
                        / {info.max}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-500">
                Rincian Jawaban ({questions.length} Nomor)
              </h2>
              <div className="max-h-[420px] overflow-y-auto pr-1.5 space-y-2.5">
                {summary.details.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-stone-200/80 bg-white/75 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-bold px-2 py-0.5 rounded bg-stone-900 text-[#f7f4ee]">
                          No. {item.id}
                        </span>
                        <span className="font-mono font-semibold text-teal-800 bg-teal-500/10 px-2 py-0.5 rounded">
                          {item.category}
                        </span>
                        <span className="text-stone-500">{item.topic}</span>
                      </div>
                      <p className="text-sm text-stone-800 line-clamp-2">
                        {item.prompt}
                      </p>
                      <p className="text-xs text-stone-500">
                        Jawabanmu:{" "}
                        <span className="font-semibold text-stone-800">
                          {item.userAns ?? "Kosong"}
                        </span>{" "}
                        · Kunci/Terbaik:{" "}
                        <span className="font-semibold text-teal-800">
                          {item.correctKey}
                        </span>
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <span className="inline-block font-mono text-sm font-bold px-3 py-1 rounded-full bg-stone-100 text-stone-800">
                        +{item.pts} poin
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isCriticalTime = secondsLeft <= 60;
  const activeSelection =
    draftAnswers[currentQuestion.id] ??
    savedAnswers[currentQuestion.id] ??
    null;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f7f4ee] text-stone-900 px-4 sm:px-6 lg:px-8 py-6 selection:bg-amber-200">
      <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-amber-300/30 blur-3xl" />
      <div className="pointer-events-none absolute top-1/2 -right-28 h-96 w-96 rounded-full bg-teal-300/25 blur-3xl" />

      <div className="relative z-10 max-w-7xl mx-auto space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-900/10">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-900/5 px-3 py-1 text-xs font-medium text-stone-700">
              <Sparkles className="w-3.5 h-3.5 text-teal-700" />
              <span>Simulasi CAT SKD · {questions.length} Soal</span>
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
          {/* KOLOM KIRI */}
          <section className="lg:col-span-9 rounded-[2rem] bg-white/85 backdrop-blur-xl border border-white shadow-[0_20px_60px_-15px_rgba(28,25,23,0.1)] p-6 sm:p-8 flex flex-col justify-between min-h-[540px]">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-stone-200/70">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-stone-900 text-[#f7f4ee]">
                    Soal #{currentQuestion.id} / {questions.length}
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
                <p className="text-base sm:text-lg leading-relaxed text-stone-800 font-medium">
                  {currentQuestion.prompt}
                </p>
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
                      <span className="text-sm sm:text-[15px] leading-snug text-stone-800 pt-0.5">
                        {opt.label}
                      </span>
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
                  onClick={handlePrev}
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
                  disabled={currentIndex === questions.length - 1}
                  className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 hover:bg-teal-800 disabled:opacity-40 disabled:pointer-events-none px-5 py-2.5 text-sm font-medium text-[#f7f4ee] transition cursor-pointer"
                >
                  <span>Selanjutnya</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>

          {/* KOLOM KANAN: Card Countdown & Grid No Soal Ringkas dengan Area Scroll Lebih Panjang */}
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
                  {summary.answeredCount}/{questions.length}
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

              {/* 5 Kolom + Scrollable Lebih Panjang + Persegi Kecil + Gap Sama */}
              <div className="max-h-88 overflow-y-auto pr-1">
                <div className="grid grid-cols-5 gap-1.5 p-1">
                  {questions.map((q, idx) => {
                    const isAnswered = Boolean(savedAnswers[q.id]);
                    const isCurrent = idx === currentIndex;

                    let colorClass =
                      "bg-stone-100/90 text-stone-700 border border-stone-200 hover:bg-stone-200/70";
                    if (isAnswered) {
                      colorClass =
                        "bg-teal-700 text-white border border-teal-800 hover:bg-teal-800";
                    }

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
                  onClick={handleFinishManual}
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
