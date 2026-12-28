    const DICTIONARY = [];
    DICTIONARY.push(
      { cat: "Bahasa", ts: "package.json", go: "go.mod", note: "Deklarasi nama module, versi Go, dan dependensi." },
      { cat: "Bahasa", ts: "npm install pkg", go: "go get path/module", note: "Unduh dependensi dan perbarui go.mod + go.sum." },
      { cat: "Bahasa", ts: "export function Foo()", go: "func Foo() (huruf kapital)", note: "Visibilitas package ditentukan huruf awal identifier." },
      { cat: "Bahasa", ts: "private helper()", go: "func helper() (huruf kecil)", note: "Hanya bisa diakses file di package yang sama." },
      { cat: "Bahasa", ts: "undefined / null", go: "zero value / nil (pointer)", note: "Go tidak punya undefined; pakai *T untuk field opsional." },
      { cat: "Bahasa", ts: "interface Foo { ... }", go: "type Foo struct { ... }", note: "Struct ada saat runtime dan menyimpan layout memori." },
      { cat: "Bahasa", ts: "class X implements Y", go: "Implicit interface satisfaction", note: "Tidak ada keyword implements; cocok otomatis lewat method." },
      { cat: "Bahasa", ts: "const copy = obj (ref)", go: "copy := obj (value copy)", note: "Gunakan &obj dan *T jika ingin berbagi atau memutasi." },
      { cat: "Koleksi", ts: "T[] / Array", go: "[]T (slice)", note: "Simpan pointer array, len, dan cap." },
      { cat: "Koleksi", ts: "arr.push(x)", go: "arr = append(arr, x)", note: "Hasil append wajib di-assign kembali." },
      { cat: "Koleksi", ts: "Record<string, T> / Map", go: "map[string]T", note: "Inisialisasi dengan make() sebelum menulis." },
      { cat: "Koleksi", ts: "map.get(k) !== undefined", go: "v, ok := m[k]", note: "Cek ok agar tidak tertipu oleh zero value." },
      { cat: "Koleksi", ts: "for (const x of arr)", go: "for _, x := range arr", note: "Satu-satunya keyword loop di Go adalah for." },
      { cat: "Error", ts: "try / catch / throw", go: "val, err := fn(); if err != nil", note: "Error dikembalikan sebagai nilai eksplisit." },
      { cat: "Error", ts: "finally { close() }", go: "defer close()", note: "Dieksekusi LIFO tepat sebelum fungsi keluar." },
      { cat: "Error", ts: "err instanceof CustomErr", go: "errors.Is / errors.As", note: "Berfungsi menembus rantai wrap fmt.Errorf(%w)." },
      { cat: "Error", ts: "throw new Error(msg)", go: "errors.New(msg) / fmt.Errorf", note: "Tambahkan konteks lapisan saat meneruskan error." },
      { cat: "HTTP", ts: "express.Router()", go: "http.NewServeMux() (1.22+)", note: "Mendukung method prefix dan wildcard {id}." },
      { cat: "HTTP", ts: "req.params.id", go: "r.PathValue(\"id\")", note: "Membaca segmen wildcard dari route Go 1.22+." },
      { cat: "HTTP", ts: "req.query.page", go: "r.URL.Query().Get(\"page\")", note: "Membaca nilai query string pertama." },
      { cat: "HTTP", ts: "express.json({ limit })", go: "http.MaxBytesReader + json.Decoder", note: "Batasi byte dan aktifkan DisallowUnknownFields()." },
      { cat: "HTTP", ts: "z.object({...}).strict() / Zod", go: "DisallowUnknownFields() + Validate()", note: "Tolak field asing saat decode, lalu validasi aturan bisnis eksplisit." },
      { cat: "HTTP", ts: "res.status(200).json(data)", go: "w.Header().Set + WriteHeader + Encode", note: "Header wajib diatur sebelum WriteHeader." },
      { cat: "HTTP", ts: "app.use((req,res,next)=>...)", go: "func(http.Handler) http.Handler", note: "Rantai middleware model bawang yang dapat dikomposisi." },
      { cat: "HTTP", ts: "res.locals / req.user", go: "context.WithValue(ctx, key, val)", note: "Gunakan tipe key privat agar bebas tabrakan." },
      { cat: "Runtime", ts: "app.listen(port)", go: "&http.Server{...Timeouts}.ListenAndServe()", note: "Pasang ReadHeader/Read/Write/Idle timeout." },
      { cat: "Runtime", ts: "pino / winston JSON", go: "log/slog JSONHandler", note: "Logger terstruktur bawaan standard library Go." },
      { cat: "Testing", ts: "Jest + Supertest", go: "testing + net/http/httptest", note: "Table-driven test langsung di memori tanpa port." }
    );

    const ROADMAP = [];
    ROADMAP.push(
      {
        id: "phase-2",
        num: "P2",
        title: "Concurrency, Goroutines & Worker Pool",
        status: "Coming soon",
        summary: "Mengganti model async/await single-thread Node.js dengan goroutine, channel, errgroup, dan deteksi race condition di Go.",
        prereqs: ["modul-03", "modul-04", "modul-08", "modul-09"],
        topics: [
          { title: "Goroutine vs Promise / Event Loop", detail: "Perbedaan runtime M:N scheduler Go dengan event loop single-thread Node.js." },
          { title: "Channel, select & backpressure", detail: "Buffered vs unbuffered channel, fan-in/fan-out, dan mencegah goroutine leak." },
          { title: "sync.WaitGroup, Mutex & errgroup", detail: "Padanan Promise.all dan batas paralelisme aman untuk memanggil beberapa service sekaligus." },
          { title: "Race detector (go test -race)", detail: "Menangkap bug shared mutable state sebelum naik ke produksi." }
        ]
      },
      {
        id: "phase-3",
        num: "P3",
        title: "PostgreSQL (pgx), Migrasi & Integration Test",
        status: "Coming soon",
        summary: "Menghubungkan arsitektur Phase 1 ke database nyata menggunakan pgxpool, transaksi context-aware, sqlc, dan migrasi skema.",
        prereqs: ["modul-04", "modul-05", "modul-09", "modul-10"],
        topics: [
          { title: "pgxpool vs node-postgres / Prisma", detail: "Pengaturan pool koneksi, max lifetime, dan query context cancellation." },
          { title: "Transaksi aman & defer rollback", detail: "Menjalankan operasi multi-tabel dengan tx.Rollback(ctx) yang aman saat error." },
          { title: "Query type-safe dengan sqlc", detail: "Membandingkan generate kode dari SQL mentah vs ORM seperti Prisma/Drizzle." },
          { title: "Integration test database terisolasi", detail: "Menguji repository terhadap PostgreSQL asli menggunakan testcontainers." }
        ]
      },
      {
        id: "phase-4",
        num: "P4",
        title: "Observability, gRPC & Container Deploy",
        status: "Coming soon",
        summary: "Menyiapkan binary Go untuk produksi: OpenTelemetry tracing, Prometheus metrics, kontrak gRPC, dan Docker multi-stage minimal.",
        prereqs: ["modul-08", "modul-09", "modul-10"],
        topics: [
          { title: "OpenTelemetry traces & metrik HTTP", detail: "Merekam latensi p95, error rate, dan trace ID dari middleware slog." },
          { title: "gRPC & Protocol Buffers", detail: "Alternatif REST untuk komunikasi service-to-service bertipe ketat." },
          { title: "Multi-stage Docker & distroless", detail: "Membangun static binary kecil dengan CGO_ENABLED=0 tanpa runtime Node." },
          { title: "Profiling pprof di produksi", detail: "Mencari lonjakan CPU dan alokasi heap menggunakan perkakas bawaan Go." }
        ]
      }
    );
    const PROJECT_TREE = [
      {
        path: "go.mod",
        role: "Konfigurasi module & versi Go",
        ts: "package.json + tsconfig.json",
        desc: "Mendefinisikan import path root (misal example.com/taskapi) dan versi minimal Go seperti go 1.22."
      },
      {
        path: "cmd/api/main.go",
        role: "Entry point & wiring dependensi",
        ts: "src/main.ts / src/server.ts",
        desc: "Membaca env, membuat logger slog, merakit store ke service ke handler, memasang http.Server timeout, dan menangani SIGTERM."
      },
      {
        path: "internal/httpapi/routes.go",
        role: "Pendaftaran route & handler HTTP",
        ts: "src/http/routes.ts (express.Router)",
        desc: "Memetakan method + path Go 1.22+ ke fungsi handler, mengambil r.PathValue(\"id\"), dan memanggil service."
      },
      {
        path: "internal/httpapi/middleware.go",
        role: "Rantai middleware & context",
        ts: "src/http/middleware.ts (app.use)",
        desc: "Membungkus http.Handler untuk recover panic, request ID, structured logging, autentikasi, dan timeout context."
      },
      {
        path: "internal/task/service.go",
        role: "Aturan bisnis & interface consumer",
        ts: "src/task/task.service.ts",
        desc: "Mendefinisikan interface kecil TaskReader/TaskWriter, validasi domain, serta membungkus error memakai %w."
      },
      {
        path: "internal/task/memory_store.go",
        role: "Implementasi penyimpanan data",
        ts: "src/task/task.repository.ts",
        desc: "Menyimpan task di map[string]Task yang dilindungi mutex, otomatis memenuhi interface service tanpa keyword implements."
      }
    ];

    const loaded = safeLoadState();
    const state = {
      completed: new Set(loaded.state.completed),
      quizAnswers: { ...loaded.state.quizAnswers },
      codeMode: loaded.state.codeMode,
      storageAvailable: loaded.available,
      activeView: "modul-01",
      searchQuery: "",
      statusFilter: "all",
      sidebarCollapsed: window.innerWidth >= 760 && window.innerWidth < 1120,
      mobileOpen: false,
      lastFocusBeforeDrawer: null,
      lastFocusBeforeDialog: null,
      selectedLine: {},
      dictQuery: "",
      dictCat: "Semua",
      labs: {
        m1Path: "go.mod",
        m1Ident: "CreateTask",
        m2Mode: "value",
        m2Original: "Review PR",
        m2Current: "Review PR",
        m2PatchPreset: "omit",
        m3Items: ["Init repo", "Setup mux"],
        m3Cap: 2,
        m3Reallocs: 1,
        m3LastEvent: "Slice awal len=2, cap=2.",
        m3MapKey: "budi",
        m4Scenario: "not_found",
        m5Methods: { FindByID: true, List: true, Create: true, Delete: false },
        m6Method: "GET",
        m6Path: "/api/v1/tasks/42",
        m7Body: JSON.stringify({ title: "Tulis unit test handler", done: false }, null, 2),
        m7Result: null,
        m7Loading: false,
        m8Active: { recover: true, requestId: true, logger: true, auth: true, timeout: true },
        m8Scenario: "valid",
        m9ReqMs: 400,
        m9TimeoutMs: 1200,
        m9Status: null,
        m9Loading: false,
        m10Method: "GET",
        m10Path: "/api/v1/tasks",
        m10Body: JSON.stringify({ title: "Implement graceful shutdown" }, null, 2),
        m10Tasks: [
          { id: "tsk-101", title: "Baca modul net/http Go 1.22", done: true },
          { id: "tsk-102", title: "Pisahkan handler, service, dan store", done: false }
        ],
        m10NextId: 103,
        m10Response: null,
        m10Log: null,
        m10Loading: false,
        m10TestResults: null
      }
    };

    const appShell = document.getElementById("app-shell");
    const sidebar = document.getElementById("course-sidebar");
    const sidebarBackdrop = document.getElementById("sidebar-backdrop");
    const sidebarNav = document.getElementById("sidebar-nav");
    const mainEl = document.getElementById("main-content");
    const desktopCollapseBtn = document.getElementById("desktop-collapse-btn");
    const mobileMenuTrigger = document.getElementById("mobile-menu-trigger");
    const mobileCloseBtn = document.getElementById("mobile-close-btn");
    const mobileDictBtn = document.getElementById("mobile-dict-btn");
    const mobileProgressText = document.getElementById("mobile-progress-text");
    const moduleSearchInput = document.getElementById("module-search");
    const resetDialog = document.getElementById("reset-dialog");
    const openResetBtn = document.getElementById("open-reset-btn");
    const cancelResetBtn = document.getElementById("cancel-reset-btn");
    const confirmResetBtn = document.getElementById("confirm-reset-btn");
    const storageNotice = document.getElementById("storage-notice");

    if (!state.storageAvailable) {
      storageNotice.hidden = false;
    }

    function persistState() {
      const ok = safeSaveState({
        completed: Array.from(state.completed),
        quizAnswers: state.quizAnswers,
        codeMode: state.codeMode
      });
      if (!ok) {
        state.storageAvailable = false;
        storageNotice.hidden = false;
      }
    }

    function countCorrectQuizzes() {
      let count = 0;
      for (const mod of MODULES) {
        mod.quiz.forEach((q, idx) => {
          const key = `${mod.id}:${idx}`;
          if (state.quizAnswers[key] === q.correct) count += 1;
        });
      }
      return count;
    }

    function updateProgressUI() {
      const doneCount = state.completed.size;
      const totalMods = MODULES.length;
      const pct = Math.round((doneCount / totalMods) * 100);
      const quizCorrect = countCorrectQuizzes();
      const totalQuiz = totalMods * 2;
      document.getElementById("sidebar-progress-modules").textContent = `${doneCount}/${totalMods} modul`;
      document.getElementById("sidebar-progress-quiz").textContent = `${quizCorrect}/${totalQuiz} kuis`;
      document.getElementById("sidebar-progress-fill").style.width = `${pct}%`;
      mobileProgressText.textContent = `${doneCount}/${totalMods}`;
    }

    function syncSidebarMode() {
      if (window.innerWidth < 760) {
        appShell.classList.remove("sidebar-collapsed");
        desktopCollapseBtn.setAttribute("aria-expanded", "true");
        desktopCollapseBtn.setAttribute("aria-label", "Ciutkan sidebar kurikulum");
        return;
      }
      if (state.sidebarCollapsed) {
        appShell.classList.add("sidebar-collapsed");
        desktopCollapseBtn.setAttribute("aria-expanded", "false");
        desktopCollapseBtn.setAttribute("aria-label", "Perluas sidebar kurikulum");
      } else {
        appShell.classList.remove("sidebar-collapsed");
        desktopCollapseBtn.setAttribute("aria-expanded", "true");
        desktopCollapseBtn.setAttribute("aria-label", "Ciutkan sidebar kurikulum");
      }
    }

    function openMobileDrawer() {
      state.lastFocusBeforeDrawer = document.activeElement;
      state.mobileOpen = true;
      sidebar.classList.add("mobile-open");
      sidebarBackdrop.classList.add("open");
      mobileMenuTrigger.setAttribute("aria-expanded", "true");
      setTimeout(() => mobileCloseBtn.focus(), 40);
    }

    function closeMobileDrawer(restoreFocus = true) {
      if (!state.mobileOpen) return;
      state.mobileOpen = false;
      sidebar.classList.remove("mobile-open");
      sidebarBackdrop.classList.remove("open");
      mobileMenuTrigger.setAttribute("aria-expanded", "false");
      if (restoreFocus && state.lastFocusBeforeDrawer && typeof state.lastFocusBeforeDrawer.focus === "function") {
        state.lastFocusBeforeDrawer.focus();
      }
    }

    function trapDrawerTab(e) {
      if (!state.mobileOpen || e.key !== "Tab") return;
      const focusable = Array.from(sidebar.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])'))
        .filter((el) => el.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    function getFilteredModules() {
      const q = state.searchQuery.trim().toLowerCase();
      return MODULES.filter((m) => {
        const isDone = state.completed.has(m.id);
        if (state.statusFilter === "done" && !isDone) return false;
        if (state.statusFilter === "todo" && isDone) return false;
        if (!q) return true;
        const hay = `${m.num} ${m.title} ${m.tsPair} ${m.goPair} ${m.summary} ${m.searchTerms}`.toLowerCase();
        return hay.includes(q);
      });
    }

    function getFilteredRoadmap() {
      const q = state.searchQuery.trim().toLowerCase();
      if (state.statusFilter === "done") return [];
      if (!q) return ROADMAP;
      return ROADMAP.filter((r) => {
        const hay = `${r.title} ${r.summary} ${r.topics.map((t) => t.title).join(" ")}`.toLowerCase();
        return hay.includes(q);
      });
    }

    function renderSidebar() {
      const filteredMods = getFilteredModules();
      const filteredRoad = getFilteredRoadmap();
      const checkSvg = `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2.5 7.2L5.6 10.3L11.5 3.7"/></svg>`;

      let html = `
        <div class="nav-group">
          <p class="nav-group-label">Referensi</p>
          <ul class="nav-list">
            <li>
              <button type="button" class="nav-item-btn" data-nav="kamus" aria-label="Kamus pemetaan TypeScript ke Go" ${state.activeView === "kamus" ? 'aria-current="page"' : ""}>
                <span class="nav-num" aria-hidden="true">KM</span>
                <span class="nav-item-title">Kamus TS ke Go</span>
              </button>
            </li>
          </ul>
        </div>
      `;

      html += `<div class="nav-group"><p class="nav-group-label">Phase 1: REST API (${filteredMods.length}/${MODULES.length})</p>`;
      if (filteredMods.length === 0) {
        html += `
          <div class="nav-empty" role="status">
            <span>Tidak ada modul yang cocok dengan pencarian atau filter saat ini.</span>
            <button type="button" class="btn btn-compact" id="sidebar-reset-filters-btn">Reset filter</button>
          </div>
        `;
      } else {
        html += `<ul class="nav-list">`;
        for (const m of filteredMods) {
          const done = state.completed.has(m.id);
          const current = state.activeView === m.id;
          html += `
            <li>
              <button type="button" class="nav-item-btn" data-nav="${m.id}" aria-label="Modul ${m.num}: ${escapeHtml(m.title)}${done ? ", selesai" : ""}" ${current ? 'aria-current="page"' : ""}>
                <span class="nav-num">${m.num}</span>
                <span class="nav-item-title">${escapeHtml(m.title)}</span>
                ${done ? `<span class="nav-status" aria-hidden="true">${checkSvg}<span class="sr-only">Selesai</span></span>` : ""}
              </button>
            </li>
          `;
        }
        html += `</ul>`;
      }
      html += `</div>`;

      if (filteredRoad.length > 0) {
        html += `<div class="nav-group"><p class="nav-group-label">Roadmap lanjutan</p><ul class="nav-list">`;
        for (const r of filteredRoad) {
          const current = state.activeView === r.id;
          html += `
            <li>
              <button type="button" class="nav-item-btn" data-nav="${r.id}" aria-label="${escapeHtml(r.title)} (Coming soon)" ${current ? 'aria-current="page"' : ""}>
                <span class="nav-num">${r.num}</span>
                <span class="nav-item-title">${escapeHtml(r.title)}</span>
                <span class="nav-status-soon">Soon</span>
              </button>
            </li>
          `;
        }
        html += `</ul></div>`;
      }

      sidebarNav.innerHTML = html;

      sidebarNav.querySelectorAll("[data-nav]").forEach((btn) => {
        btn.addEventListener("click", () => {
          navigateTo(btn.getAttribute("data-nav"));
        });
      });

      const resetFilterBtn = document.getElementById("sidebar-reset-filters-btn");
      if (resetFilterBtn) {
        resetFilterBtn.addEventListener("click", () => {
          state.searchQuery = "";
          state.statusFilter = "all";
          moduleSearchInput.value = "";
          syncFilterButtons();
          renderSidebar();
          announce("Filter kurikulum direset.");
          moduleSearchInput.focus();
        });
      }

      updateProgressUI();
    }

    function syncFilterButtons() {
      document.querySelectorAll("[data-filter]").forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.getAttribute("data-filter") === state.statusFilter));
      });
    }

    function navigateTo(viewId, updateHash = true) {
      state.activeView = viewId;
      if (updateHash && window.location.hash !== `#${viewId}`) {
        history.replaceState(null, "", `#${viewId}`);
      }
      if (state.mobileOpen) {
        closeMobileDrawer(false);
      }
      renderSidebar();
      renderMain();
      window.scrollTo({ top: 0, behavior: "auto" });
      mainEl.focus({ preventScroll: true });
    }

    function buildCodeLines(code, lang, notes, moduleId) {
      const lines = code.split("\n");
      const active = state.selectedLine[moduleId];
      return lines.map((line, i) => {
        const lineNum = i + 1;
        const note = notes[lineNum];
        const tokenized = tokenizeLine(line, lang);
        if (note) {
          const isSelected = active && active.lang === lang && active.line === lineNum;
          return `
            <div class="code-line-row">
              <button type="button" class="code-line-btn" data-inspect-lang="${lang}" data-inspect-line="${lineNum}" aria-pressed="${isSelected ? "true" : "false"}" aria-label="Inspeksi baris ${lineNum} kode ${lang === "go" ? "Go" : "TypeScript"}">
                <span class="line-num" aria-hidden="true">${lineNum}</span>
                <span class="line-dot" aria-hidden="true"><span class="line-dot-mark"></span></span>
                <span class="line-code">${tokenized || " "}</span>
              </button>
            </div>
          `;
        }
        return `
          <div class="code-line-row code-line-static">
            <span class="line-num" aria-hidden="true">${lineNum}</span>
            <span class="line-dot" aria-hidden="true"></span>
            <span class="line-code">${tokenized || " "}</span>
          </div>
        `;
      }).join("");
    }

    function getDefaultSelection(mod) {
      if (state.selectedLine[mod.id]) return state.selectedLine[mod.id];
      const firstGo = Object.keys(mod.goNotes)[0];
      if (firstGo) {
        const sel = { lang: "go", line: Number(firstGo) };
        state.selectedLine[mod.id] = sel;
        return sel;
      }
      return null;
    }
