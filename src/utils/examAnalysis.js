export const DEFAULT_PASSING_GRADES = {
  TWK: 65,
  TIU: 80,
  TKP: 166,
};

export function formatDuration(totalSeconds = 0) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return [hours, minutes, seconds]
    .map((val) => String(val).padStart(2, "0"))
    .join(":");
}

export function scoreQuestion(question, userAnswer) {
  if (!userAnswer) return 0;

  if (question.category === "TKP" && question.tkpScores) {
    return Number(question.tkpScores[userAnswer] ?? 0);
  }

  return userAnswer === question.correctKey ? 5 : 0;
}

export function buildFallbackStudySuggestion({
  totalScore,
  maxPossibleScore,
  avgSecondsPerQuestion,
  weakestTopics = [],
  lostFromUnanswered = 0,
}) {
  const ratio = maxPossibleScore > 0 ? totalScore / maxPossibleScore : 0;
  const pacingSuggestion =
    avgSecondsPerQuestion > 60
      ? `Rata-rata waktu pengerjaan ${avgSecondsPerQuestion} detik/soal (di atas acuan 60 detik/soal); latih teknik eliminasi cepat pada soal cerita panjang.`
      : `Tempo pengerjaan ${avgSecondsPerQuestion} detik/soal sudah terkendali; pertahankan pembagian waktu antar-subtes.`;

  const focusSuggestions = weakestTopics.slice(0, 3).map((item) => ({
    category: item.category,
    topic: item.topic,
    suggestion: `Perkuat penguasaan ${item.topic} (${item.category}) karena kehilangan ${item.lostPts} poin.`,
    studyTip:
      lostFromUnanswered > 0
        ? "Pastikan tidak ada nomor kosong di akhir sesi sebelum berpindah ke soal sulit."
        : "Ulas kembali pola soal dan pembahasan pada rangkuman materi terkait.",
  }));

  return {
    isSuggestive: true,
    summaryNote:
      ratio >= 0.7
        ? "Capaian keseluruhan cukup baik; fokuskan latihan pada topik dengan kehilangan poin tertinggi."
        : "Saran berikut bersifat rekomendasi belajar (bukan perhitungan skor pasti) berdasarkan rangkuman materi.",
    pacingSuggestion,
    focusSuggestions,
    generatedAt: new Date().toISOString(),
  };
}

export function computeExamAnalysis({
  questions = [],
  savedAnswers = {},
  secondsLeft = 0,
  durationSeconds = 100 * 60,
  passingGrades = DEFAULT_PASSING_GRADES,
  aiSuggestion = null,
}) {
  const elapsedSeconds = Math.max(0, durationSeconds - secondsLeft);
  const categoryStats = {
    TWK: {
      category: "TWK",
      score: 0,
      max: 0,
      total: 0,
      answered: 0,
      correct: 0,
    },
    TIU: {
      category: "TIU",
      score: 0,
      max: 0,
      total: 0,
      answered: 0,
      correct: 0,
    },
    TKP: {
      category: "TKP",
      score: 0,
      max: 0,
      total: 0,
      answered: 0,
      correct: 0,
    },
  };

  const topicMap = new Map();
  let totalScore = 0;
  let maxPossibleScore = 0;
  let answeredCount = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let partialCount = 0;
  let unansweredCount = 0;
  let lostFromWrong = 0;
  let lostFromUnanswered = 0;
  let lostFromSuboptimalTkp = 0;

  const details = questions.map((q) => {
    const userAns = savedAnswers[q.id] ?? null;
    const pts = scoreQuestion(q, userAns);
    const maxPts = 5;
    const lostPts = maxPts - pts;

    totalScore += pts;
    maxPossibleScore += maxPts;

    const catEntry = categoryStats[q.category] || {
      category: q.category,
      score: 0,
      max: 0,
      total: 0,
      answered: 0,
      correct: 0,
    };
    catEntry.score += pts;
    catEntry.max += maxPts;
    catEntry.total += 1;
    if (userAns) {
      catEntry.answered += 1;
      answeredCount += 1;
    }
    if (pts === 5) {
      catEntry.correct += 1;
      correctCount += 1;
    }
    categoryStats[q.category] = catEntry;

    let status = "UNANSWERED";
    if (!userAns) {
      unansweredCount += 1;
      lostFromUnanswered += maxPts;
    } else if (pts === 5) {
      status = "CORRECT";
    } else if (q.category === "TKP" && pts > 0) {
      status = "PARTIAL";
      partialCount += 1;
      lostFromSuboptimalTkp += lostPts;
    } else {
      status = "WRONG";
      wrongCount += 1;
      lostFromWrong += lostPts;
    }

    const topicKey = `${q.category}::${q.topic}`;
    const prevTopic = topicMap.get(topicKey) || {
      category: q.category,
      topic: q.topic,
      score: 0,
      max: 0,
      total: 0,
      lostPts: 0,
    };
    prevTopic.score += pts;
    prevTopic.max += maxPts;
    prevTopic.total += 1;
    prevTopic.lostPts += lostPts;
    topicMap.set(topicKey, prevTopic);

    return {
      id: q.id,
      category: q.category,
      topic: q.topic,
      prompt: q.prompt,
      tableData: q.tableData ?? null,
      options: q.options,
      userAns,
      correctKey: q.correctKey,
      pts,
      lostPts,
      status,
      explanation: q.explanation || "",
    };
  });

  const categoryStatus = ["TWK", "TIU", "TKP"].map((catKey) => {
    const entry = categoryStats[catKey];
    const pg = Number(passingGrades[catKey] ?? 0);
    const accuracyPct =
      entry.max > 0 ? Math.round((entry.score / entry.max) * 100) : 0;
    return {
      ...entry,
      passingGrade: pg,
      gap: entry.score - pg,
      passed: entry.score >= pg,
      accuracyPct,
    };
  });

  const isOverallPassed = categoryStatus.every((c) => c.passed);
  const weakestCategory =
    [...categoryStatus].sort((a, b) => a.accuracyPct - b.accuracyPct)[0] ||
    null;

  const topicsSorted = Array.from(topicMap.values()).map((t) => ({
    ...t,
    pct: t.max > 0 ? Math.round((t.score / t.max) * 100) : 0,
  }));

  const weakestTopics = [...topicsSorted]
    .filter((t) => t.lostPts > 0)
    .sort((a, b) => a.pct - b.pct || b.lostPts - a.lostPts)
    .slice(0, 3);

  const strongestTopics = [...topicsSorted]
    .sort((a, b) => b.pct - a.pct || b.score - a.score)
    .slice(0, 3);

  const avgSecondsPerQuestion =
    answeredCount > 0 ? Math.round(elapsedSeconds / answeredCount) : 0;

  const resolvedAiSuggestion =
    aiSuggestion && Array.isArray(aiSuggestion.focusSuggestions)
      ? aiSuggestion
      : buildFallbackStudySuggestion({
          totalScore,
          maxPossibleScore,
          avgSecondsPerQuestion,
          weakestTopics,
          lostFromUnanswered,
        });

  return {
    totalScore,
    maxPossibleScore,
    totalLostPoints: maxPossibleScore - totalScore,
    answeredCount,
    correctCount,
    wrongCount,
    partialCount,
    unansweredCount,
    lostFromWrong,
    lostFromUnanswered,
    lostFromSuboptimalTkp,
    elapsedSeconds,
    avgSecondsPerQuestion,
    categoryStatus,
    isOverallPassed,
    weakestCategory,
    topicsSorted,
    weakestTopics,
    strongestTopics,
    aiSuggestion: resolvedAiSuggestion,
    details,
  };
}
