import summaryMarkdown from "../data/rangkuman-cpns-2026.md?raw";
import { normalizeGeminiQuestions } from "../data/questionBuilder";

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_MODEL =
  import.meta.env.VITE_GEMINI_MODEL || "gemini-3.5-flash-lite";

function getGeminiEndpoint(model = GEMINI_MODEL) {
  const cleanModel = String(model || "gemini-3.5-flash-lite").replace(
    /^models\//,
    "",
  );
  return `https://generativelanguage.googleapis.com/v1beta/models/${cleanModel}:generateContent`;
}

function assertApiKey() {
  if (!GEMINI_API_KEY) {
    throw new Error("VITE_GEMINI_API_KEY belum diisi di file .env.");
  }
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url, options, maxRetries = 2) {
  let lastError;
  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    const response = await fetch(url, options);
    if (response.ok) return response;

    const errText = await response.text();
    lastError = new Error(
      `Permintaan Gemini gagal (${response.status}): ${errText}`,
    );

    const isTemporary = response.status === 503 || response.status === 429;
    if (!isTemporary || attempt === maxRetries) {
      throw lastError;
    }
    await sleep(1000 * (attempt + 1));
  }
  throw lastError;
}

async function callGemini({ systemInstruction, userPrompt, responseSchema }) {
  assertApiKey();

  const payload = {
    systemInstruction: {
      parts: [{ text: systemInstruction }],
    },
    contents: [
      {
        role: "user",
        parts: [{ text: userPrompt }],
      },
    ],
    generationConfig: {
      responseMimeType: "application/json",
      ...(responseSchema ? { responseSchema } : {}),
    },
  };

  const response = await fetchWithRetry(
    `${getGeminiEndpoint(GEMINI_MODEL)}?key=${encodeURIComponent(GEMINI_API_KEY)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error("Respons Gemini tidak memuat teks JSON.");
  }

  return JSON.parse(rawText);
}

const QUESTION_LIST_SCHEMA = {
  type: "ARRAY",
  items: {
    type: "OBJECT",
    properties: {
      id: { type: "INTEGER" },
      category: { type: "STRING", enum: ["TWK", "TIU", "TKP"] },
      topic: { type: "STRING" },
      prompt: { type: "STRING" },
      tableData: {
        type: "OBJECT",
        properties: {
          headers: {
            type: "ARRAY",
            items: { type: "STRING" },
          },
          rows: {
            type: "ARRAY",
            items: {
              type: "ARRAY",
              items: { type: "STRING" },
            },
          },
        },
      },
      options: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: {
            key: { type: "STRING", enum: ["A", "B", "C", "D", "E"] },
            label: { type: "STRING" },
          },
          required: ["key", "label"],
        },
      },
      correctKey: { type: "STRING", enum: ["A", "B", "C", "D", "E"] },
      tkpScores: {
        type: "OBJECT",
        properties: {
          A: { type: "INTEGER" },
          B: { type: "INTEGER" },
          C: { type: "INTEGER" },
          D: { type: "INTEGER" },
          E: { type: "INTEGER" },
        },
      },
      explanation: { type: "STRING" },
    },
    required: [
      "id",
      "category",
      "topic",
      "prompt",
      "options",
      "correctKey",
      "explanation",
    ],
  },
};

export async function generateQuestionsFromSummary({ count = 15 } = {}) {
  const systemInstruction = `
Kamu adalah penyusun soal simulasi SKD CPNS berdasarkan rangkuman resmi berikut.
ATURAN KETAT:
1. Seluruh soal, topik, istilah, dan pembahasan WAJIB merujuk pada RANGKUMAN MATERI (termasuk istilah TWK: Nasionalisme, Integritas, Bela Negara, Empat Konsensus Kebangsaan, Bahasa Indonesia; serta TKP: Pelayanan Publik, Jejaring Kerja, Sosial Budaya, Adaptasi terhadap Perkembangan TIK, Profesionalisme, Anti Radikalisme; dan materi TIU sesuai rangkuman).
2. Jika menyusun soal kategori TKP, sertakan tkpScores (skor 1 sampai 5 untuk A–E) dan set correctKey ke opsi berskor 5.
3. Setiap soal memiliki 5 opsi (A, B, C, D, E) dan pembahasan singkat yang jelas dalam bahasa Indonesia.
4. Untuk soal deret angka, gunakan pemisah koma (", ") dan akhiri dengan "...".
5. Gunakan format LaTeX untuk seluruh ekspresi matematika, khususnya simbol akar menggunakan \sqrt{...} agar garis akar otomatis menyesuaikan panjang ekspresi di dalamnya. Jangan menggunakan karakter teks biasa "√" untuk ekspresi matematika yang membutuhkan garis akar panjang. atau angka pangkat Unicode (², ³), jangan menulis "dots" atau "sqrt20".
6. Tulis pembahasan secara langsung dan final tanpa kalimat coba-coba yang salah atau berulang.
7. WAJIB: Jika soal berbentuk matriks angka, tabel data, atau tabel suku/nilai (terutama topik "Pola Matriks Angka 3x3"), JANGAN menulis susunan matriks sebagai daftar satu baris dalam kurung siku seperti [2, 5, 11, 3, 7, 17, 4, 9, X].
8. Sertakan langsung tag HTML <table>...</table> (dengan <thead>, <tbody>, <tr>, <th>, <td>) di dalam prompt atau explanation DAN/ATAU isi tableData (headers dan rows).
Contoh format tabel di prompt:
<table><thead><tr><th>K1</th><th>K2</th><th>K3</th></tr></thead><tbody><tr><td>2</td><td>5</td><td>11</td></tr><tr><td>3</td><td>7</td><td>17</td></tr><tr><td>4</td><td>9</td><td>X</td></tr></tbody></table>
9. WAJIB: Hitung jawaban dengan teliti sebelum menentukan correctKey. Pastikan nilai/isi pada opsi dengan huruf correctKey sama persis dengan hasil akhir di pembahasan, dan JANGAN menulis kalimat koreksi/ralat opsi di tengah pembahasan.

RANGKUMAN MATERI:
${summaryMarkdown}
`.trim();

  const userPrompt = `Buat ${count} soal latihan baru yang selaras dengan rangkuman materi di atas.`;

  const rawQuestions = await callGemini({
    systemInstruction,
    userPrompt,
    responseSchema: QUESTION_LIST_SCHEMA,
  });

  return normalizeGeminiQuestions(rawQuestions).map((q) => ({
    ...q,
    meta: {
      ...q.meta,
      model: GEMINI_MODEL,
      referenceSource: "rangkuman-cpns-2026.md",
    },
  }));
}

const SUGGESTION_SCHEMA = {
  type: "OBJECT",
  properties: {
    summaryNote: { type: "STRING" },
    pacingSuggestion: { type: "STRING" },
    focusSuggestions: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          category: { type: "STRING" },
          topic: { type: "STRING" },
          suggestion: { type: "STRING" },
          studyTip: { type: "STRING" },
        },
        required: ["category", "topic", "suggestion", "studyTip"],
      },
    },
  },
  required: ["summaryNote", "pacingSuggestion", "focusSuggestions"],
};

export async function generateAiStudySuggestion(analysisSummary) {
  const systemInstruction = `
Kamu adalah pembimbing belajar SKD CPNS.
ATURAN:
1. Outputmu bersifat SARAN BELAJAR SUGESTIF, bukan perhitungan skor atau kelulusan pasti.
2. Kaitkan saran topik, passing grade (TWK >= 65, TIU >= 80, TKP >= 166; atau ketentuan khusus pada rangkuman), dan rumus dengan rangkuman berikut.
3. Ringkas, suportif, dan aplikatif dalam bahasa Indonesia.

RANGKUMAN MATERI:
${summaryMarkdown}
`.trim();

  const userPrompt = `
Berikut ringkasan performa sesi latihan (bukan untuk dihitung ulang, cukup dijadikan pijakan saran belajar):
${JSON.stringify({
  totalScore: analysisSummary.totalScore,
  maxPossibleScore: analysisSummary.maxPossibleScore,
  avgSecondsPerQuestion: analysisSummary.avgSecondsPerQuestion,
  weakestTopics: analysisSummary.weakestTopics,
  lostFromWrong: analysisSummary.lostFromWrong,
  lostFromUnanswered: analysisSummary.lostFromUnanswered,
})}
Berikan saran fokus belajar yang relevan dengan rangkuman.
`.trim();

  const parsed = await callGemini({
    systemInstruction,
    userPrompt,
    responseSchema: SUGGESTION_SCHEMA,
  });

  return {
    isSuggestive: true,
    summaryNote:
      parsed.summaryNote ||
      "Saran berikut bersifat rekomendasi belajar (bukan perhitungan skor pasti) berdasarkan rangkuman materi.",
    pacingSuggestion: parsed.pacingSuggestion || "",
    focusSuggestions: Array.isArray(parsed.focusSuggestions)
      ? parsed.focusSuggestions.slice(0, 3)
      : [],
    generatedAt: new Date().toISOString(),
  };
}
