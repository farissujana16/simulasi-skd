import { useEffect, useState, useCallback, useRef } from "react";
import { AlertCircle, Loader2, Sparkles } from "lucide-react";
import LoginPage from "./components/LoginPage";
import ExamPage from "./components/ExamPage";
import { DEFAULT_110_QUESTIONS } from "./data/questionBuilder";
import { generateQuestionsFromSummary } from "./services/geminiService";
import {
  AUTH_STORAGE_KEY,
  EXAM_STORAGE_KEY,
  readSessionJson,
  writeSessionJson,
  removeSessionKey,
  navigatePath,
} from "./utils/storage";

const QUESTIONS_STORAGE_KEY = "skd_active_questions_v1";

function resolvePath(pathname, hasUser, isPreparingExam) {
  if (!hasUser || isPreparingExam) return "/login";
  return pathname === "/result" ? "/result" : "/exam";
}

function getProgressLabel(progress) {
  if (progress < 30) return "Menghubungkan ke Gemini & membaca rangkuman...";
  if (progress < 70)
    return "Menyusun butir soal & pembahasan sesuai kisi-kisi...";
  if (progress < 100)
    return "Memvalidasi format soal & menyiapkan sesi ujian...";
  return "Selesai! Mengarahkan ke halaman ujian...";
}

export default function App() {
  const [user, setUser] = useState(() =>
    readSessionJson(AUTH_STORAGE_KEY, null),
  );
  const [isPreparingExam, setIsPreparingExam] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);

  const [currentPath, setCurrentPath] = useState(() =>
    resolvePath(
      window.location.pathname,
      Boolean(readSessionJson(AUTH_STORAGE_KEY, null)),
      false,
    ),
  );

  const [questions, setQuestions] = useState(() => {
    const savedQuestions = readSessionJson(QUESTIONS_STORAGE_KEY, null);
    return Array.isArray(savedQuestions) && savedQuestions.length > 0
      ? savedQuestions
      : DEFAULT_110_QUESTIONS;
  });

  const [examSessionKey, setExamSessionKey] = useState(0);
  const [aiError, setAiError] = useState("");
  const skipNextQuestionsPersistRef = useRef(false);
  const progressTimerRef = useRef(null);

  const clearProgressTimer = () => {
    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
  };

  useEffect(() => () => clearProgressTimer(), []);

  useEffect(() => {
    const target = resolvePath(
      window.location.pathname,
      Boolean(user),
      isPreparingExam,
    );
    navigatePath(target, { replace: true });
    setCurrentPath(target);
  }, [user, isPreparingExam]);

  useEffect(() => {
    const onPopState = () => {
      const target = resolvePath(
        window.location.pathname,
        Boolean(user),
        isPreparingExam,
      );
      navigatePath(target, { replace: true });
      setCurrentPath(target);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [user, isPreparingExam]);

  useEffect(() => {
    if (skipNextQuestionsPersistRef.current) {
      skipNextQuestionsPersistRef.current = false;
      return;
    }
    writeSessionJson(QUESTIONS_STORAGE_KEY, questions);
  }, [questions]);

  const prepareExamAfterLogin = useCallback(async (loggedUser) => {
    clearProgressTimer();
    setAiError("");
    setLoadingProgress(8);
    setIsPreparingExam(true);
    navigatePath("/login", { replace: true });
    setCurrentPath("/login");

    // Simulasi progres bertahap hingga batas aman 88% saat menunggu respons API
    progressTimerRef.current = setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 88) return prev;
        const step = prev < 35 ? 6 : prev < 65 ? 3 : 1;
        return Math.min(88, prev + step);
      });
    }, 250);

    let nextQuestions = DEFAULT_110_QUESTIONS;
    try {
      const generated = await generateQuestionsFromSummary({ count: 110 });
      if (!Array.isArray(generated) || generated.length === 0) {
        throw new Error("Gemini tidak mengembalikan daftar soal yang valid.");
      }
      nextQuestions = generated;
    } catch (err) {
      setAiError(err?.message || "Gagal memuat soal dari rangkuman.");
    } finally {
      clearProgressTimer();
      setLoadingProgress(100);

      await new Promise((resolve) => setTimeout(resolve, 250));

      removeSessionKey(EXAM_STORAGE_KEY);
      writeSessionJson(QUESTIONS_STORAGE_KEY, nextQuestions);
      setQuestions(nextQuestions);
      setExamSessionKey((prev) => prev + 1);
      setIsPreparingExam(false);
      writeSessionJson(AUTH_STORAGE_KEY, loggedUser);
      setUser(loggedUser);
      navigatePath("/exam");
      setCurrentPath("/exam");
    }
  }, []);

  const handleLoginSuccess = (loggedUser) => {
    prepareExamAfterLogin(loggedUser);
  };

  const handleLogout = () => {
    clearProgressTimer();
    removeSessionKey(AUTH_STORAGE_KEY);
    removeSessionKey(EXAM_STORAGE_KEY);
    removeSessionKey(QUESTIONS_STORAGE_KEY);
    skipNextQuestionsPersistRef.current = true;
    setAiError("");
    setLoadingProgress(0);
    setIsPreparingExam(false);
    setQuestions(DEFAULT_110_QUESTIONS);
    setUser(null);
    navigatePath("/login");
    setCurrentPath("/login");
  };

  const handleFinishedChange = useCallback((finished) => {
    setCurrentPath(finished ? "/result" : "/exam");
  }, []);

  if (isPreparingExam) {
    return (
      <div className="relative min-h-screen overflow-hidden bg-[#f7f4ee] text-stone-900 flex items-center justify-center px-4">
        <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-amber-300/30 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-10 h-96 w-96 rounded-full bg-teal-300/25 blur-3xl" />

        <div className="relative z-10 w-full max-w-md rounded-[2rem] bg-white/85 backdrop-blur-xl border border-white shadow-[0_20px_60px_-15px_rgba(28,25,23,0.12)] p-8 text-center space-y-5">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-teal-900/10 flex items-center justify-center text-teal-800">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-stone-900/5 px-3 py-1 text-xs font-medium text-stone-700">
            <Sparkles className="w-3.5 h-3.5 text-teal-700" />
            <span>Menyiapkan Sesi Ujian</span>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl font-bold tracking-tight text-stone-900">
              Menyusun Soal dari Rangkuman...
            </h1>
            <p className="text-xs text-stone-600 leading-relaxed">
              {getProgressLabel(loadingProgress)}
            </p>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2 text-left">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-stone-500">Progres Fetch</span>
              <span className="font-bold text-teal-900">
                {loadingProgress}%
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-stone-200/80 overflow-hidden">
              <div
                className="h-full rounded-full bg-teal-800 transition-all duration-300 ease-out"
                style={{ width: `${loadingProgress}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user || currentPath === "/login") {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  // const isGeminiSource = questions[0]?.meta?.provider === "gemini-ai";
  const computedDuration = 100 * 60;

  return (
    <div className="min-h-screen bg-[#f7f4ee] text-stone-900">
      {currentPath === "/exam" && aiError && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="rounded-2xl bg-white/80 backdrop-blur-md border border-white/90 shadow-sm px-4 py-2.5 flex items-center gap-2 text-xs text-rose-700 font-medium">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{aiError}</span>
          </div>
        </div>
      )}

      <ExamPage
        key={`${examSessionKey}-${questions.length}`}
        user={user}
        questions={questions}
        durationSeconds={computedDuration}
        onLogout={handleLogout}
        onFinishedChange={handleFinishedChange}
      />
    </div>
  );
}
