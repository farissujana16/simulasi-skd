# Rangkuman Lengkap Materi & Rumus TIU SKD CPNS 2026

Dokumen ini memuat rangkuman rumus cepat, konsep dasar, dan contoh latihan soal Tes Intelegensia Umum (TIU) SKD CPNS 2026 yang mencakup Kemampuan Numerik, Verbal, dan Figural.

---

## 1. Aljabar & Operasi Hitung Cepat

### 1.1 Identitas Aljabar Dasar
* **Selisih Kuadrat:**
  $$a^2 - b^2 = (a + b)(a - b)$$
* **Kuadrat Jumlah & Selisih:**
  $$(a + b)^2 = a^2 + 2ab + b^2$$
  $$(a - b)^2 = a^2 - 2ab + b^2$$
* **Selisih & Jumlah Pangkat Tiga:**
  $$a^3 - b^3 = (a - b)(a^2 + ab + b^2)$$
  $$a^3 + b^3 = (a + b)(a^2 - ab + b^2)$$

### 1.2 Persamaan Operasi Hitung (Trik Bagi-Kali Dua Bagian)
* **Perkalian Dua Bagian ($A \times B$):** Pecah salah satu bilangan menjadi kelipatan puluhan/ratusan ($A \times (b_1 + b_2)$ atau $A \times (b_1 - b_2)$).
* **Pembagian Dua Bagian ($\frac{A}{B}$):** Ubah pembagi desimal/pecahan menjadi pecahan biasa sederhana (contoh: $\div 0,25 = \times 4$; $\div 0,125 = \times 8$; $\div 1,25 = \times \frac{4}{5}$).

### 1.3 Sifat Eksponen & Akar
* $a^m \times a^n = a^{m+n}$
* $\frac{a^m}{a^n} = a^{m-n}$
* $(a^m)^n = a^{m \times n}$
* $\sqrt{a \pm 2\sqrt{b}} = \sqrt{x} \pm \sqrt{y}$ dengan syarat $x + y = a$ dan $x \times y = b$ ($x > y$).

---

## 2. Aritmatika Sosial & Bunga Tabungan

### 2.1 Untung, Rugi, Harga Jual & Harga Beli
* **Harga Jual (HJ):**
  $$HJ = HB \times (100\% + \%U) \quad \text{atau} \quad HJ = HB \times (100\% - \%R)$$
* **Harga Beli (HB):**
  $$HB = \frac{100\%}{100\% + \%U} \times HJ \quad \text{atau} \quad HB = \frac{100\%}{100\% - \%R} \times HJ$$
* **Rasio Perbandingan Cepat:**
  $$\frac{HB}{HJ} = \frac{100}{100 \pm \%U/R}$$

### 2.2 Diskon Ganda (Diskon Bertingkat)
* **Diskon Total ($D_{\text{total}}$) dari diskon $d_1\%$ dan $d_2\%$:**
  $$D_{\text{total}} = (d_1 + d_2) - \left(\frac{d_1 \times d_2}{100}\right)\%$$
* **Harga Akhir setelah Diskon Ganda:**
  $$H_{\text{akhir}} = H_{\text{awal}} \times (100\% - d_1\%) \times (100\% - d_2\%)$$

### 2.3 Bunga Tabungan Tunggal
Diketahui modal awal = $M_0$, persentase bunga per tahun = $p\%$, lama menabung = $n$ tahun atau $b$ bulan:
* **Besar Bunga ($B$):**
  $$B = M_0 \times p\% \times n \quad \text{(satuan tahun)}$$
  $$B = M_0 \times p\% \times \frac{b}{12} \quad \text{(satuan bulan)}$$
* **Tabungan Akhir ($M_n$):**
  $$M_n = M_0 + B$$
* **Mencari Lama Menabung dalam Bulan ($b$):**
  $$b = \frac{B}{M_0 \times p\%} \times 12$$
* **Mencari Modal Awal ($M_0$):**
  $$M_0 = \frac{M_n}{1 + \left(p\% \times \frac{b}{12}\right)}$$

#### Contoh Soal Bunga Tabungan
Andi menabung di bank sebesar Rp4.000.000,00 dengan suku bunga tunggal 6% per tahun. Saat diambil, seluruh tabungannya menjadi Rp4.180.000,00. Lama Andi menabung adalah ...
* A. 6 bulan
* B. 8 bulan
* C. 9 bulan
* D. 10 bulan
* E. 12 bulan

**Pembahasan:**
* Bunga ($B$) $= 4.180.000 - 4.000.000 = \text{Rp}180.000$
* $b = \frac{180.000}{4.000.000 \times 6\%} \times 12 = \frac{180.000}{240.000} \times 12 = \frac{3}{4} \times 12 = 9\text{ bulan}$ (**C**).

---

## 3. Barisan, Deret, Pola Bilangan & Pola Matriks Angka

### 3.1 Barisan & Deret Aritmatika
* **Suku ke-$n$ ($U_n$):**
  $$U_n = a + (n - 1)b$$
* **Beda antar Suku Tidak Berurutan ($U_p$ dan $U_q$):**
  $$b = \frac{U_p - U_q}{p - q}$$
* **Jumlah $n$ Suku Pertama ($S_n$):**
  $$S_n = \frac{n}{2}(a + U_n) = \frac{n}{2}(2a + (n - 1)b)$$
* **Suku Tengah ($U_t$):**
  $$U_t = \frac{a + U_n}{2} \quad \text{dan} \quad S_n = n \times U_t$$

### 3.2 Barisan & Deret Geometri
* **Suku ke-$n$ ($U_n$):**
  $$U_n = a \times r^{n-1}$$
* **Jumlah $n$ Suku Pertama ($S_n$):**
  $$S_n = \frac{a(r^n - 1)}{r - 1} \quad (r > 1) \qquad \text{atau} \qquad S_n = \frac{a(1 - r^n)}{1 - r} \quad (r < 1)$$
* **Deret Geometri Tak Hingga ($S_\infty$, syarat $-1 < r < 1$):**
  $$S_\infty = \frac{a}{1 - r}$$

### 3.3 Pola Bilangan dalam Tabel (Suku Tidak Berurutan)
* **Rumus Cepat Selisih Proporsional:**
  Jika pola membentuk fungsi linear $U_n = a + (n - 1)b$, cek rasio $\frac{\Delta \text{Nilai}}{\Delta \text{Suku}}$:
  $$b = \frac{U_2 - U_1}{n_2 - n_1} = \frac{U_3 - U_2}{n_3 - n_2}$$
  Jika nilai $b$ konstan, maka suku target ($U_{\text{target}}$) dapat langsung dihitung dari suku terdekat ($U_k$):
  $$U_{\text{target}} = U_k + (n_{\text{target}} - n_k) \times b$$

#### Soal 1 – Pola Bilangan

Diketahui pola bilangan berikut:

| Suku ke- | Nilai |
|---|---:|
| 1 | 3 |
| 4 | 15 |
| 10 | 39 |
| 13 | ... |

Tentukan nilai pada suku ke-13!
* A. 47
* B. 49
* C. 51
* D. 53
* E. 55

**Pembahasan:**
* Cek selisih antar suku pada tabel:
  * Dari suku ke-1 ke suku ke-4 ($\Delta n = 3$): $\Delta \text{Nilai} = 15 - 3 = 12 \Rightarrow b = \frac{12}{3} = 4$.
  * Dari suku ke-4 ke suku ke-10 ($\Delta n = 6$): $\Delta \text{Nilai} = 39 - 15 = 24 \Rightarrow b = \frac{24}{6} = 4$.
* Karena beda setiap kenaikan 1 suku konstan ($b = 4$), maka dari suku ke-10 ke suku ke-13 ($\Delta n = 3$):
  $$U_{13} = U_{10} + (13 - 10) \times 4 = 39 + 12 = 51$$
* Jadi, nilai pada suku ke-13 adalah **51** (**C**).

---

### 3.4 Pola Matriks Angka 3 × 3 (Kombinasi Operasi Baris & Kolom)
* **Prinsip Penyelesaian Matriks Angka:**
  Uji hubungan operasi aritmatika antar elemen pada **baris** ($A, B, C$) atau **kolom** ($A, D, G$) yang sudah lengkap terlebih dahulu:
  1. **Kombinasi Linear (Penjumlahan/Pengurangan Berbobot):**
     $$C = k_1 A + k_2 B \pm c$$
  2. **Perkalian/Pembagian Antar Elemen:**
     $$C = (A \times B) \pm c \quad \text{atau} \quad C = \frac{A + B}{k}$$
  3. **Pola Kuadrat/Akar:**
     $$C = A^2 \pm B \quad \text{atau} \quad C = \sqrt{A} + B$$

#### Soal 2 – Pola Matriks (TIU CPNS)

Perhatikan susunan angka dalam 9 persegi berikut:

| 1 | 4 | 9 |
|---:|---:|---:|
| 4 | 9 | 21 |
| 7 | 11 | X |

Tentukan nilai **X** berdasarkan pola angka tersebut!

**Petunjuk:** Pola perhitungan dapat dilakukan secara horizontal (menyamping), vertikal (menurun), maupun dengan kombinasi operasi matematika lainnya.
* A. 25
* B. 27
* C. 29
* D. 31
* E. 33

**Pembahasan:**
* Perhatikan pola vertikal (menurun) dan hubungan antar kolom:
  * **Kolom 1 ($A$):** $1 \xrightarrow{+3} 4 \xrightarrow{+3} 7$ (beda tetap $+3$).
  * **Kolom 2 ($B$):** $4 \xrightarrow{+5} 9 \xrightarrow{+2} 11$.
  * **Kolom 3 ($C$):** Perhatikan hubungan **Kolom 3 = Kolom 1 + 2 × Kolom 2 − (indeks baris − 1)**:
    * **Baris 1:** $1 + 2(4) - 0 = 1 + 8 = 9$
    * **Baris 2:** $4 + 2(9) - 1 = 4 + 18 - 1 = 21$
    * **Baris 3:** $7 + 2(11) - 2 = 7 + 22 - 2 = 27$
  * *(Cara pandang vertikal ekuivalen)*: Pada Kolom 3, kenaikan dari Baris 1 ke Baris 2 adalah $+12$ ($21 - 9 = 12$). Karena kenaikan vertikal pada Kolom 2 berkurang dari $+5$ menjadi $+2$, maka kenaikan pada Kolom 3 turun setengahnya menjadi $+6$, sehingga $X = 21 + 6 = 27$.
* Jadi, nilai **X** adalah **27** (**B**).

---

## 4. Perbandingan, Kecepatan & Pekerjaan

### 4.1 Perbandingan Senilai & Berbalik Nilai
* **Senilai (searah, misal: barang vs harga):**
  $$\frac{a_1}{a_2} = \frac{b_1}{b_2}$$
* **Berbalik Nilai (berlawanan, misal: pekerja vs waktu):**
  $$\frac{a_1}{a_2} = \frac{b_2}{b_1}$$
* **Proyek Terhenti di Tengah Jalan (Tambahan Pekerja):**
  $$\text{Tambahan Pekerja} = \frac{\text{Pekerja Awal} \times \text{Hari Terhenti}}{\text{Sisa Hari Normal}}$$

### 4.2 Gabungan Waktu Kerja ($t_{\text{gabungan}}$)
* **Dua Subjek Bekerja Bersama:**
  $$t_{\text{gabungan}} = \frac{t_1 \times t_2}{t_1 + t_2}$$
* **Tiga Subjek atau Lebih:**
  $$\frac{1}{t_{\text{gabungan}}} = \frac{1}{t_1} + \frac{1}{t_2} + \frac{1}{t_3}$$

### 4.3 Jarak, Kecepatan & Waktu (JKW)
* **Segitiga JKW:** $J = K \times W$, $\quad K = \frac{J}{W}$, $\quad W = \frac{J}{K}$
* **Kecepatan Rata-rata (Jarak Pergi = Pulang):**
  $$K_{\text{rata-rata}} = \frac{2 \times K_1 \times K_2}{K_1 + K_2}$$
* **Waktu Berpapasan (Berangkat Bersamaan):**
  $$W_{\text{papasan}} = \frac{J_{\text{total}}}{K_1 + K_2}$$
* **Waktu Berpapasan (Selisih Waktu Berangkat $\Delta t$):**
  $$W_{\text{papasan}} = \frac{J_{\text{total}} - (K_1 \times \Delta t)}{K_1 + K_2} \quad \text{(dihitung sejak orang ke-2 berangkat)}$$
* **Waktu Menyusul:**
  $$W_{\text{menyusul}} = \frac{\text{Selisih Jarak Awal}}{K_{\text{pengejar}} - K_{\text{dikejar}}}$$

---

## 5. Statistika & Peluang Dasar

* **Rata-rata Gabungan ($\bar{x}_{\text{gab}}$):**
  $$\bar{x}_{\text{gab}} = \frac{n_1 \cdot \bar{x}_1 + n_2 \cdot \bar{x}_2}{n_1 + n_2}$$
* **Permutasi (Memperhatikan Urutan, misal: Ketua-Sekretaris-Bendahara):**
  $$P(n, r) = \frac{n!}{(n - r)!}$$
* **Kombinasi (Tidak Memperhatikan Urutan, misal: Tim, Jabat Tangan):**
  $$C(n, r) = \frac{n!}{r!(n - r)!}$$
* **Peluang Kejadian $A$:**
  $$P(A) = \frac{n(A)}{n(S)}$$

---

## 6. Penalaran Logis (Silogisme Deduktif & Penalaran Induktif)

### 6.1 Silogisme Deduktif
1. **Modus Ponens:**
   * Premis 1: $p \Rightarrow q$
   * Premis 2: $p$
   * Kesimpulan: $\therefore q$
2. **Modus Tollens:**
   * Premis 1: $p \Rightarrow q$
   * Premis 2: $\sim q$
   * Kesimpulan: $\therefore \sim p$
3. **Silogisme Rantai (Hipotetik):**
   * Premis 1: $p \Rightarrow q$
   * Premis 2: $q \Rightarrow r$
   * Kesimpulan: $\therefore p \Rightarrow r$
4. **Silogisme Disjungtif:**
   * Premis 1: $p \lor q$
   * Premis 2: $\sim p$
   * Kesimpulan: $\therefore q$
5. **Ekuivalensi & Kontraposisi Implikasi:**
   $$p \Rightarrow q \equiv \sim p \lor q \equiv \sim q \Rightarrow \sim p$$
6. **Negasi (Ingkaran) Implikasi:**
   $$\sim(p \Rightarrow q) \equiv p \land \sim q$$
7. **Aturan Kuantor (Semua vs Sebagian/Ada):**
   * *Semua* + *Semua* $\Rightarrow$ *Semua*
   * *Semua* + *Sebagian/Ada* $\Rightarrow$ *Sebagian/Ada*
   * *Sebagian* + *Sebagian* $\Rightarrow$ *Tidak dapat ditarik kesimpulan pasti*
   * Negasi dari *Semua $A$ adalah $B$* adalah *Ada/Sebagian $A$ bukan $B$*.

### 6.2 Penalaran Induktif
1. **Generalisasi Probabilistik:**
   * Menarik simpulan umum berdasarkan sampel data/fakta khusus yang konsisten.
   * **Aturan Validitas SKD:** Pilih simpulan yang bersifat **probabilistik / hati-hati** (menggunakan kata *cenderung, berpotensi, sebagian besar, kemungkinan*), dan **hindari** kata mutlak (*pasti, selalu, 100% semua*) kecuali dinyatakan eksplisit pada premis.
2. **Analogi Induktif:**
   * Jika objek $X$ dan $Y$ memiliki kesamaan pada atribut $A, B, C$, dan $X$ memiliki atribut $D$, maka $Y$ **kemungkinan besar** juga memiliki atribut $D$.

---

## 7. Penalaran Figural (Matriks 3 × 3)

* **Pola Baris & Kolom:** Periksa perubahan elemen secara horizontal (kiri ke kanan) dan vertikal (atas ke bawah) meliputi rotasi ($45^\circ, 90^\circ, 180^\circ$), pencerminan, penambahan/pengurangan elemen, serta operasi himpunan (irisan/gabungan bangun).

---

## 8. Skema Aturan & Bobot Nilai Tes SKD CPNS 2026

Berdasarkan KepmenPANRB Nomor 674 Tahun 2026, tes SKD CPNS 2026 terdiri dari **110 soal pilihan ganda** dengan durasi **100 menit** (130 menit bagi pelamar disabilitas sensorik netra) melalui sistem CAT BKN, dengan skor maksimal **550 poin**.

### 8.1 Rincian Jumlah Soal & Bobot Nilai
* **TWK (Tes Wawasan Kebangsaan):** **30 soal** | Nilai maksimal **150**
  * Benar: **5** | Salah atau kosong: **0**
  * *Passing grade* umum: **≥ 65**
* **TIU (Tes Intelegensia Umum):** **35 soal** | Nilai maksimal **175**
  * Benar: **5** | Salah atau kosong: **0**
  * *Passing grade* umum: **≥ 80**
* **TKP (Tes Karakteristik Pribadi):** **45 soal** | Nilai maksimal **225**
  * Setiap pilihan bernilai **1–5** | Kosong: **0**
  * *Passing grade* umum: **≥ 166**

### 8.2 Ketentuan Tambahan
* **Nilai ambang batas khusus:** Formasi *cumlaude* atau diaspora memakai nilai kumulatif minimal **311** (dengan TIU minimal **85**), sedangkan penyandang disabilitas atau putra/putri wilayah tertentu seperti Papua memakai nilai kumulatif minimal **286** (dengan TIU minimal **60**).
* **SKB:** Peserta yang lolos ambang batas dan masuk peringkat sesuai kuota instansi melanjutkan ke Seleksi Kompetensi Bidang (SKB) yang penyusunan dan integrasi soalnya mengacu pada ketentuan instansi dan sistem CAT BKN.

---

## 9. Kisi-Kisi Lengkap TWK & TKP CPNS 2026

### 9.1 Kisi-Kisi TWK (30 Soal)
TWK bertujuan menilai penguasaan pengetahuan dan kemampuan mengimplementasikan nilai-nilai kebangsaan. Terdapat **5 materi utama**:

* **Nasionalisme.** Menguji kemampuan mewujudkan kepentingan nasional melalui cita-cita dan tujuan yang sama dengan tetap mempertahankan identitas nasional.
* **Integritas.** Mengukur kemampuan menjunjung tinggi kejujuran, ketangguhan, komitmen, dan konsistensi sebagai satu kesatuan sikap untuk mencapai tujuan nasional (termasuk nilai antikorupsi).
* **Bela Negara.** Menilai kemampuan berperan aktif dalam mempertahankan eksistensi bangsa dan negara serta menumbuhkan jiwa patriotisme.
* **Empat Konsensus Kebangsaan.** Sebelumnya dikenal sebagai "Pilar Negara". Menguji pemahaman dan pengamalan terhadap Pancasila, UUD 1945, NKRI, dan Bhinneka Tunggal Ika dalam kehidupan berbangsa.
* **Bahasa Indonesia.** Sebelumnya dikenal sebagai "Bahasa Negara". Menguji kemampuan menggunakan bahasa Indonesia sebagai bahasa persatuan yang baik dan benar dalam konteks komunikasi resmi maupun pemahaman bacaan.

### 9.2 Kisi-Kisi TKP (45 Soal)
TKP bertujuan menilai penguasaan pengetahuan dan kemampuan mengimplementasikan perilaku kerja melalui studi kasus atau skenario situasi sehari-hari. Terdapat **6 aspek utama**:

* **Pelayanan Publik.** Mengukur kemampuan menampilkan perilaku keramahtamahan dalam bekerja yang efektif agar bisa memenuhi kebutuhan dan kepuasan orang lain sesuai tugas dan wewenang.
* **Jejaring Kerja.** Menilai kemampuan membangun dan membina hubungan, bekerja sama, berbagi informasi, dan berkolaborasi dengan orang lain secara efektif.
* **Sosial Budaya.** Mengukur kemampuan beradaptasi dan bekerja secara efektif dalam masyarakat majemuk yang terdiri atas beragam agama, suku, budaya, dan latar belakang.
* **Adaptasi terhadap Perkembangan TIK.** Pembaruan dari aspek "Teknologi Informasi dan Komunikasi". Menguji kemampuan memanfaatkan serta menyesuaikan diri dengan perkembangan teknologi informasi secara efektif untuk meningkatkan kinerja (termasuk etika penggunaan teknologi baru).
* **Profesionalisme.** Menilai kemampuan melaksanakan tugas dan fungsi sesuai dengan tuntutan jabatan dengan penuh tanggung jawab dan disiplin.
* **Anti Radikalisme.** Mengukur pengetahuan terhadap anti radikalisme, kecenderungan bersikap, dan bertindak saat menanggapi stimulus dengan beberapa alternatif situasi yang mengarah pada paham radikal.
