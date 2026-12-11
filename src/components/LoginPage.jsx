import { useState } from "react";
import { Eye, EyeOff, ArrowRight, AlertCircle, Sparkles } from "lucide-react";

export default function LoginPage({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const expectedUsername = import.meta.env.VITE_LOGIN_USERNAME;
  const expectedPassword = import.meta.env.VITE_LOGIN_PASSWORD;

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!expectedUsername || !expectedPassword) {
      setErrorMsg(
        "Variabel VITE_LOGIN_USERNAME dan VITE_LOGIN_PASSWORD belum terbaca di .env.",
      );
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      if (
        username.trim() === expectedUsername &&
        password === expectedPassword
      ) {
        onLoginSuccess({ username: expectedUsername });
      } else {
        setErrorMsg("Kombinasi username dan password belum cocok.");
        setIsSubmitting(false);
      }
    }, 220);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f7f4ee] text-stone-900 flex items-center justify-center px-5 py-10 selection:bg-amber-200 selection:text-stone-900">
      {/* Ambient light blobs */}
      <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-amber-300/35 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-28 h-[28rem] w-[28rem] rounded-full bg-teal-300/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-rose-200/35 blur-3xl" />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Sisi Kiri: Headline Editorial & Suasana Ruang */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-stone-900/5 px-3.5 py-1.5 text-xs tracking-wide text-stone-700">
            <Sparkles className="w-3.5 h-3.5 text-teal-700" />
            <span>SKD Personal Lab</span>
            <span className="text-stone-400">/</span>
            <span className="font-mono text-[11px] text-stone-500">
              TWK · TIU · TKP
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight leading-[1.08] text-stone-900">
            Masuk ke ruang{" "}
            <span className="italic font-serif font-normal text-teal-800 underline decoration-amber-400/80 decoration-4 underline-offset-4">
              latihanmu
            </span>
            , atur ritmemu sendiri.
          </h1>

          <p className="text-base sm:text-[17px] text-stone-600 max-w-md leading-relaxed">
            Tanpa distraksi. Soal diracik dari aturan dan contoh di file{" "}
            <span className="font-mono text-sm bg-white/80 px-1.5 py-0.5 rounded border border-stone-200/80 text-stone-800">
              .md
            </span>{" "}
            milikmu, lalu diuji dengan waktu berjalan dan rekap skor instan.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-stone-500">
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              Sumber soal dinamis (AI + `.md`)
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
              Timer & peta nomor interaktif
            </span>
          </div>
        </div>

        {/* Sisi Kanan: Form Mengambang Bergaya Kertas/Glass */}
        <div className="lg:col-span-6">
          <div className="rounded-[2rem] bg-white/80 backdrop-blur-xl border border-white shadow-[0_20px_60px_-15px_rgba(28,25,23,0.12)] p-7 sm:p-10">
            <div className="mb-8 flex items-baseline justify-between">
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-stone-400">
                  Autentikasi Lokal
                </p>
                <h2 className="text-2xl font-bold text-stone-900 mt-1">
                  Buka Sesi
                </h2>
              </div>
              <span className="font-mono text-xs text-stone-400">.env</span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="group">
                <label
                  htmlFor="username"
                  className="block text-xs font-medium uppercase tracking-wider text-stone-500 group-focus-within:text-teal-700 transition-colors"
                >
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Ketik username..."
                  className="mt-1.5 w-full bg-transparent border-b-2 border-stone-200 py-2.5 text-base text-stone-900 placeholder:text-stone-300 focus:outline-none focus:border-teal-700 transition-colors"
                  required
                />
              </div>

              <div className="group">
                <label
                  htmlFor="password"
                  className="block text-xs font-medium uppercase tracking-wider text-stone-500 group-focus-within:text-teal-700 transition-colors"
                >
                  Password
                </label>
                <div className="mt-1.5 flex items-center border-b-2 border-stone-200 group-focus-within:border-teal-700 transition-colors">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Ketik password..."
                    className="w-full bg-transparent py-2.5 pr-3 text-base text-stone-900 placeholder:text-stone-300 focus:outline-none"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? "Sembunyikan password"
                        : "Tampilkan password"
                    }
                    title={
                      showPassword
                        ? "Sembunyikan password"
                        : "Tampilkan password"
                    }
                    className="p-2 text-stone-400 hover:text-stone-800 transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div className="rounded-2xl bg-rose-500/10 border border-rose-500/20 px-4 py-3 text-sm text-rose-800 flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-700" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group/btn w-full rounded-full bg-stone-900 hover:bg-teal-800 disabled:opacity-60 text-[#f7f4ee] font-medium py-3.5 px-6 text-sm tracking-wide transition-all duration-200 hover:shadow-lg hover:shadow-stone-900/15 active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>
                    {isSubmitting ? "Menyiapkan ruang..." : "Masuk & Mulai"}
                  </span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
