export const CATEGORY_ORDER = ["TWK", "TIU", "TKP"];

export const TWK_TOPICS = [
  "Nasionalisme",
  "Integritas",
  "Bela Negara",
  "Empat Konsensus Kebangsaan",
  "Bahasa Indonesia",
];

export const TIU_TOPICS = [
  "Aljabar & Operasi Hitung Cepat",
  "Aritmatika Sosial & Bunga Tabungan",
  "Barisan, Deret & Pola Bilangan",
  "Pola Matriks Angka 3x3",
  "Perbandingan, Kecepatan & Pekerjaan",
  "Statistika & Peluang Dasar",
  "Penalaran Logis",
  "Penalaran Figural",
];

export const TKP_TOPICS = [
  "Pelayanan Publik",
  "Jejaring Kerja",
  "Sosial Budaya",
  "Adaptasi terhadap Perkembangan TIK",
  "Profesionalisme",
  "Anti Radikalisme",
];

const SUPERSCRIPT_MAP = {
  0: "⁰",
  1: "¹",
  2: "²",
  3: "³",
  4: "⁴",
  5: "⁵",
  6: "⁶",
  7: "⁷",
  8: "⁸",
  9: "⁹",
  "+": "⁺",
  "-": "⁻",
};

function toSuperscript(expr) {
  return String(expr)
    .split("")
    .map((ch) => SUPERSCRIPT_MAP[ch] ?? `^${ch}`)
    .join("");
}

function formatSquareRoot(expr) {
  const clean = String(expr ?? "").trim();
  if (!clean) return "";

  // Hanya sederhanakan jika input adalah satu bilangan bulat positif murni (bukan operasi seperti 2265 + 72)
  if (/^\d+$/.test(clean)) {
    const num = Number(clean);
    const root = Math.sqrt(num);
    if (Number.isInteger(root)) {
      return String(root);
    }
    for (let k = Math.floor(root); k >= 2; k -= 1) {
      const sq = k * k;
      if (num % sq === 0) {
        const rem = num / sq;
        return rem === 1 ? `${k}` : `${k}√(${rem})`;
      }
    }
  }

  // Untuk ekspresi majemuk (seperti 2265 + 72) atau non-kuadrat sempurna, pakai tanda kurung agar cakupan akar jelas
  return `√(${clean})`;
}

export function sanitizeMathText(text = "") {
  if (typeof text !== "string" || !text) return "";

  let out = text;

  // Lindungi tag <table>...</table> agar tidak ikut termodifikasi pembersih teks
  const htmlTables = [];
  out = out.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, (match) => {
    const token = `@@HTML_TABLE_${htmlTables.length}@@`;
    htmlTables.push(match);
    return token;
  });

  // 1. Perbaiki \ldots / \dots / "dots" yang berdiri sendiri menjadi "..."
  out = out
    .replace(/\\(ldots|cdots|dots)\b/g, "...")
    .replace(/\b(ldots|dots)\b/gi, "...");

  // 2. Perbaiki bentuk akar (\sqrt{20}, \sqrt20, sqrt(20), sqrt20)
  out = out
    .replace(/\\sqrt\s*\{([^{}]+)\}/g, (_, inner) => formatSquareRoot(inner))
    .replace(/\\sqrt\s*([0-9]+)/g, (_, inner) => formatSquareRoot(inner))
    .replace(/\bsqrt\s*\(([^()]+)\)/gi, (_, inner) => formatSquareRoot(inner))
    .replace(/\bsqrt([0-9]+)/gi, (_, inner) => formatSquareRoot(inner));

  // 3. Pecahan & simbol matematika umum
  out = out
    .replace(/\\frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g, "($1 / $2)")
    .replace(/\\times/g, "×")
    .replace(/\\cdot/g, "·")
    .replace(/\\div/g, "÷")
    .replace(/\\pm/g, "±")
    .replace(/\\neq/g, "≠")
    .replace(/\\leq/g, "≤")
    .replace(/\\geq/g, "≥")
    .replace(/\\approx/g, "≈")
    .replace(/\\infty/g, "∞")
    .replace(/\\rightarrow|\\to/g, "→")
    .replace(/\\Rightarrow/g, "⇒")
    .replace(/\\therefore/g, "∴");

  // 4. Pangkat & indeks
  out = out
    .replace(/\^\{([0-9+-]+)\}/g, (_, chars) => toSuperscript(chars))
    .replace(/\^([0-9])/g, (_, ch) => toSuperscript(ch))
    .replace(/_\{([^{}]+)\}/g, "$1")
    .replace(/_([A-Za-z0-9]+)/g, "$1");

  // 5. Pemisah deret angka memakai koma (", "), bukan "|"
  out = out.replace(/(\d+(?:[.,]\d+)?)\s*\|\s*(\d+(?:[.,]\d+)?)/g, "$1, $2");

  // 6. Bersihkan sisa delimiter LaTeX & rapikan spasi tanpa merusak newline
  out = out
    .replace(/\$\$/g, "")
    .replace(/\$/g, "")
    .replace(/\\([a-zA-Z]+)/g, "$1")
    .replace(/[{}]/g, "")
    .replace(/[ \t]{2,}/g, " ")
    .trim();

  htmlTables.forEach((tbl, idx) => {
    out = out.replace(`@@HTML_TABLE_${idx}@@`, tbl);
  });

  return out;
}

export function cleanExplanationText(text = "") {
  const cleaned = sanitizeMathText(text);
  if (!cleaned) return "";

  return cleaned
    .replace(/[^.?!]*\?\s*(Salah|Keliru|Bukan)\b[^.?!]*[.?!]?/gi, "")
    .replace(/\bCek baris \d+:\s*/gi, "")
    .replace(
      /\s*(?:Cek ulang:[^.]*\.|Koreksi opsi\s+[A-E]\s+menjadi\s+[^.]*\.)/gi,
      "",
    )
    .replace(/\s{2,}/g, " ")
    .trim();
}

function normalizeTableData(rawTable) {
  if (
    !rawTable ||
    !Array.isArray(rawTable.rows) ||
    rawTable.rows.length === 0
  ) {
    return null;
  }

  const headers = Array.isArray(rawTable.headers)
    ? rawTable.headers.map((h) => sanitizeMathText(String(h ?? "")))
    : null;

  const rows = rawTable.rows
    .filter((r) => Array.isArray(r))
    .map((r) => r.map((cell) => sanitizeMathText(String(cell ?? ""))));

  if (rows.length === 0) return null;
  return { headers, rows };
}

function normalizeOption(option) {
  return {
    ...option,
    label: sanitizeMathText(option?.label ?? ""),
  };
}

function resolveConsistentCorrectKey(
  category,
  topic,
  prompt,
  options,
  explanation,
  rawKey,
) {
  const validKeys = options.map((o) => o.key);
  const fallbackKey = validKeys.includes(rawKey) ? rawKey : validKeys[0] || "A";

  if (category === "TKP" || options.length === 0) {
    return fallbackKey;
  }

  const isMathOrMatrix =
    category === "TIU" ||
    /matriks|nilai\s+x|deret|hitung|suku/i.test(
      `${topic || ""} ${prompt || ""}`,
    );

  if (!isMathOrMatrix) {
    return fallbackKey;
  }

  const matches = [
    ...String(explanation || "").matchAll(
      /(?:adalah|hasilnya|nilai\s*x\s*=|=)\s*(-?\d+(?:[.,]\d+)?)/gi,
    ),
  ];
  const lastMatch = matches[matches.length - 1];
  if (!lastMatch) return fallbackKey;

  const targetVal = lastMatch[1].replace(",", ".").trim();
  const currentOpt = options.find((o) => o.key === fallbackKey);
  const currentLabelVal = String(currentOpt?.label ?? "")
    .replace(",", ".")
    .trim();

  if (currentLabelVal === targetVal) {
    return fallbackKey;
  }

  const matchingOpt = options.find(
    (o) =>
      String(o.label ?? "")
        .replace(",", ".")
        .trim() === targetVal,
  );
  return matchingOpt ? matchingOpt.key : fallbackKey;
}

function getTopicListByCategory(category) {
  if (category === "TWK") return TWK_TOPICS;
  if (category === "TIU") return TIU_TOPICS;
  if (category === "TKP") return TKP_TOPICS;
  return [];
}

function resolveCanonicalTopic(category, rawTopic) {
  const cleaned = sanitizeMathText(rawTopic || "");
  const topics = getTopicListByCategory(category);
  if (!topics.length) return cleaned || "Umum";

  const exactMatch = topics.find(
    (t) => t.toLowerCase() === cleaned.toLowerCase(),
  );
  if (exactMatch) return exactMatch;

  const partialMatch = topics.find(
    (t) =>
      cleaned.toLowerCase().includes(t.toLowerCase()) ||
      t.toLowerCase().includes(cleaned.toLowerCase()),
  );
  return partialMatch || topics[0];
}

export function sortQuestionsBySummaryOrder(list = []) {
  const sorted = [...list].sort((a, b) => {
    const catA = CATEGORY_ORDER.indexOf(a.category);
    const catB = CATEGORY_ORDER.indexOf(b.category);
    const rankCatA = catA === -1 ? CATEGORY_ORDER.length : catA;
    const rankCatB = catB === -1 ? CATEGORY_ORDER.length : catB;
    if (rankCatA !== rankCatB) return rankCatA - rankCatB;

    const topicsA = getTopicListByCategory(a.category);
    const topicsB = getTopicListByCategory(b.category);
    const topicIdxA = topicsA.indexOf(a.topic);
    const topicIdxB = topicsB.indexOf(b.topic);
    const rankTopicA = topicIdxA === -1 ? topicsA.length : topicIdxA;
    const rankTopicB = topicIdxB === -1 ? topicsB.length : topicIdxB;
    if (rankTopicA !== rankTopicB) return rankTopicA - rankTopicB;

    return Number(a.id ?? 0) - Number(b.id ?? 0);
  });

  return sorted.map((item, idx) => ({
    ...item,
    id: idx + 1,
  }));
}

export function normalizeGeminiQuestions(rawList = []) {
  const normalized = rawList.map((item, idx) => {
    const category = CATEGORY_ORDER.includes(item.category)
      ? item.category
      : "TWK";
    const topic = resolveCanonicalTopic(category, item.topic);
    const prompt = sanitizeMathText(item.prompt || "");
    const tableData = normalizeTableData(item.tableData);
    const options = Array.isArray(item.options)
      ? item.options.map(normalizeOption)
      : [];
    const explanation = cleanExplanationText(item.explanation || "");
    const correctKey = resolveConsistentCorrectKey(
      category,
      topic,
      prompt,
      options,
      explanation,
      item.correctKey || "A",
    );

    return {
      id: item.id ?? idx + 1,
      category,
      topic,
      prompt,
      ...(tableData ? { tableData } : {}),
      options,
      correctKey,
      ...(item.tkpScores ? { tkpScores: item.tkpScores } : {}),
      explanation,
      meta: {
        provider: "gemini-ai",
        model: item.meta?.model || "gemini-3.5-flash-lite",
        generatedAt: item.meta?.generatedAt || new Date().toISOString(),
        referenceSource: item.meta?.referenceSource || "rangkuman-cpns-2026.md",
      },
    };
  });

  return sortQuestionsBySummaryOrder(normalized);
}

function createTwkQuestion(index, topic) {
  return {
    id: index,
    category: "TWK",
    topic,
    prompt: `Dalam kehidupan berbangsa dan bernegara, situasi nomor ${index} menuntut sikap yang paling mencerminkan pengamalan nilai kebangsaan secara konsisten. Tindakan manakah yang paling tepat?`,
    options: [
      {
        key: "A",
        label: `Mengutamakan kepentingan kelompok sendiri pada kasus ke-${index} sebelum mempertimbangkan dampak luas.`,
      },
      {
        key: "B",
        label: `Menjunjung tinggi prinsip persatuan, keadilan, dan aturan hukum yang berlaku pada kasus ke-${index}.`,
      },
      {
        key: "C",
        label: `Menghindari keterlibatan pada isu kebangsaan nomor ${index} karena dianggap bukan urusan pribadi.`,
      },
      {
        key: "D",
        label: `Mengambil keputusan sepihak tanpa mengindahkan musyawarah pada peristiwa ke-${index}.`,
      },
      {
        key: "E",
        label: `Menunda sikap tegas hingga tekanan publik meningkat pada kasus ke-${index}.`,
      },
    ],
    correctKey: "B",
    explanation: `Sikap pada butir B paling selaras dengan aspek ${topic} dan kepentingan nasional.`,
    meta: { provider: "local-builder" },
  };
}

function createTiuQuestion(index, topic) {
  if (topic === "Pola Matriks Angka 3x3") {
    return {
      id: index,
      category: "TIU",
      topic,
      prompt: `Perhatikan susunan angka pada tabel berikut:\n<table><thead><tr><th>Kolom 1</th><th>Kolom 2</th><th>Kolom 3</th></tr></thead><tbody><tr><td>1</td><td>4</td><td>9</td></tr><tr><td>4</td><td>9</td><td>21</td></tr><tr><td>7</td><td>11</td><td>X</td></tr></tbody></table>\nTentukan nilai X berdasarkan pola angka pada tabel tersebut!`,
      options: [
        { key: "A", label: "27" },
        { key: "B", label: "31" },
        { key: "C", label: "33" },
        { key: "D", label: "35" },
        { key: "E", label: "37" },
      ],
      correctKey: "C",
      explanation:
        "Pada tiap baris tabel, selisih antar-kolom mengikuti pola teratur hingga nilai X pada baris ketiga kolom ketiga diperoleh 33.",
      meta: { provider: "local-builder" },
    };
  }

  const base = (index - 30) * 2;
  const sequenceText = `${base}, ${base + 4}, ${base + 8}, ${base + 12}, ...`;

  return {
    id: index,
    category: "TIU",
    topic,
    prompt: `Diketahui pola hubungan numerik mengikuti deret ${sequenceText} Nilai berikutnya yang paling tepat adalah...`,
    options: [
      { key: "A", label: `Nilai A (${base + 14})` },
      { key: "B", label: `Nilai B (${base + 15})` },
      { key: "C", label: `Nilai C (${base + 16})` },
      { key: "D", label: `Nilai D (${base + 18})` },
      { key: "E", label: `Nilai E (${base + 20})` },
    ],
    correctKey: "C",
    explanation: `Deret ${base}, ${base + 4}, ${base + 8}, ${base + 12} memiliki selisih tetap +4 pada setiap langkah, sehingga suku berikutnya adalah ${base + 16}.`,
    meta: { provider: "local-builder" },
  };
}

function createTkpQuestion(index, topic) {
  return {
    id: index,
    category: "TKP",
    topic,
    prompt: `Di lingkungan kerja atau masyarakat, kamu menghadapi dinamika pada situasi ke-${index} yang membutuhkan respons cepat, terukur, dan berintegritas. Langkah yang paling tepat kamu lakukan adalah...`,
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
    meta: { provider: "local-builder" },
  };
}

export function build110Questions() {
  const twk = Array.from({ length: 30 }, (_, idx) => {
    const topic = TWK_TOPICS[Math.floor((idx * TWK_TOPICS.length) / 30)];
    return createTwkQuestion(idx + 1, topic);
  });

  const tiu = Array.from({ length: 35 }, (_, idx) => {
    const topic = TIU_TOPICS[Math.floor((idx * TIU_TOPICS.length) / 35)];
    return createTiuQuestion(idx + 31, topic);
  });

  const tkp = Array.from({ length: 45 }, (_, idx) => {
    const topic = TKP_TOPICS[Math.floor((idx * TKP_TOPICS.length) / 45)];
    return createTkpQuestion(idx + 66, topic);
  });

  return sortQuestionsBySummaryOrder([...twk, ...tiu, ...tkp]);
}

export const DEFAULT_110_QUESTIONS = build110Questions();
