    function renderModuleView(mod) {
      const idx = MODULES.findIndex((m) => m.id === mod.id);
      const prev = idx > 0 ? MODULES[idx - 1] : null;
      const next = idx < MODULES.length - 1 ? MODULES[idx + 1] : null;
      const isDone = state.completed.has(mod.id);
      const sel = getDefaultSelection(mod);
      const inspectorText = sel
        ? (sel.lang === "go" ? mod.goNotes[sel.line] : mod.tsNotes[sel.line])
        : "";

      const html = `
        <article>
          <header class="module-header">
            <div class="module-header-main">
              <div class="module-index" aria-hidden="true">${mod.num}</div>
              <div class="module-title-block">
                <p class="module-pair">
                  <span class="tag-ts">TS/Express: ${escapeHtml(mod.tsPair)}</span>
                  <span aria-hidden="true">→</span>
                  <span class="tag-go">Go: ${escapeHtml(mod.goPair)}</span>
                </p>
                <h1>${escapeHtml(mod.title)}</h1>
                <p class="module-summary">${escapeHtml(mod.summary)}</p>
              </div>
            </div>
            <div class="module-header-actions">
              <button type="button" class="btn ${isDone ? "btn-done" : "btn-primary"}" id="toggle-complete-btn" aria-pressed="${isDone ? "true" : "false"}">
                ${isDone ? "Selesai dipelajari" : "Tandai selesai"}
              </button>
            </div>
          </header>

          <section class="lesson-section" aria-labelledby="sec-mental">
            <div class="section-head">
              <h2 id="sec-mental">Peta mental: TS/Express ke Go</h2>
              <span class="section-kicker">Bagian A</span>
            </div>
            <div class="prose">
              ${mod.prose.map((p) => `<p>${formatInlineCode(p)}</p>`).join("")}
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Di TypeScript / Express</th>
                    <th>Di Go</th>
                    <th>Catatan praktis</th>
                  </tr>
                </thead>
                <tbody>
                  ${mod.mappings.map((row) => `
                    <tr>
                      <td class="col-ts">${escapeHtml(row.ts)}</td>
                      <td class="col-go">${escapeHtml(row.go)}</td>
                      <td>${escapeHtml(row.note)}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </section>

          <section class="lesson-section" aria-labelledby="sec-workbench">
            <div class="section-head">
              <h2 id="sec-workbench">Perbandingan kode & inspeksi baris</h2>
              <span class="section-kicker">Bagian B</span>
            </div>
            <div class="workbench-toolbar">
              <div class="tablist" role="tablist" aria-label="Mode tampilan kode">
                <button type="button" role="tab" class="tab-btn" data-code-mode="split" aria-selected="${state.codeMode === "split"}" tabindex="${state.codeMode === "split" ? "0" : "-1"}">Berdampingan</button>
                <button type="button" role="tab" class="tab-btn" data-code-mode="go" aria-selected="${state.codeMode === "go"}" tabindex="${state.codeMode === "go" ? "0" : "-1"}">Fokus Go</button>
                <button type="button" role="tab" class="tab-btn" data-code-mode="ts" aria-selected="${state.codeMode === "ts"}" tabindex="${state.codeMode === "ts" ? "0" : "-1"}">Fokus TS/Express</button>
              </div>
              <div class="copy-group">
                <button type="button" class="btn btn-compact" id="copy-go-btn">Salin Go</button>
                <button type="button" class="btn btn-compact" id="copy-ts-btn">Salin TS</button>
              </div>
            </div>
            <div class="code-grid ${state.codeMode === "go" ? "mode-go" : state.codeMode === "ts" ? "mode-ts" : ""}" id="code-grid">
              <div class="code-pane pane-go">
                <div class="code-pane-head">
                  <span class="pane-lang-go">GO</span>
                  <span class="pane-file">${escapeHtml(mod.goFile)}</span>
                </div>
                <div class="code-scroll">${buildCodeLines(mod.goCode, "go", mod.goNotes, mod.id)}</div>
              </div>
              <div class="code-pane pane-ts">
                <div class="code-pane-head">
                  <span class="pane-lang-ts">TS / EXPRESS</span>
                  <span class="pane-file">${escapeHtml(mod.tsFile)}</span>
                </div>
                <div class="code-scroll">${buildCodeLines(mod.tsCode, "ts", mod.tsNotes, mod.id)}</div>
              </div>
            </div>
            <p class="inspector-hint">Pilih baris bertitik kuning untuk melihat penjelasan tanpa mengotori kode dengan komentar.</p>
            <div class="inspector-panel" id="line-inspector" aria-live="polite">
              <div class="inspector-meta">${sel ? `${sel.lang === "go" ? "GO" : "TS / EXPRESS"} · Baris ${sel.line}` : "Inspektor baris"}</div>
              <p class="inspector-body">${escapeHtml(inspectorText || "Klik salah satu baris bertitik kuning di atas.")}</p>
            </div>
          </section>

          <section class="lesson-section" aria-labelledby="sec-lab">
            <div class="section-head">
              <h2 id="sec-lab">Lab interaktif</h2>
              <span class="section-kicker">Bagian C</span>
            </div>
            ${renderLabMarkup(mod)}
          </section>

          <section class="lesson-section" aria-labelledby="sec-quiz">
            <div class="section-head">
              <h2 id="sec-quiz">Checkpoint pemahaman</h2>
              <span class="section-kicker">Bagian D</span>
            </div>
            <div class="quiz-stack">
              ${mod.quiz.map((q, qIdx) => {
                const key = `${mod.id}:${qIdx}`;
                const chosen = state.quizAnswers[key];
                const answered = typeof chosen === "number";
                const isRight = chosen === q.correct;
                const letters = ["A", "B", "C", "D"];
                return `
                  <div class="quiz-block">
                    <fieldset class="quiz-fieldset">
                      <legend class="quiz-legend">${qIdx + 1}. ${formatInlineCode(q.question)}</legend>
                      <div class="quiz-options">
                        ${q.options.map((opt, oIdx) => {
                          let cls = "";
                          if (answered && oIdx === chosen) {
                            cls = oIdx === q.correct ? "selected-correct" : "selected-wrong";
                          }
                          return `
                            <button type="button" class="quiz-option-btn ${cls}" data-quiz-idx="${qIdx}" data-opt-idx="${oIdx}" aria-pressed="${chosen === oIdx ? "true" : "false"}">
                              <span class="quiz-key">${letters[oIdx]}</span>
                              <span>${formatInlineCode(opt)}</span>
                            </button>
                          `;
                        }).join("")}
                      </div>
                    </fieldset>
                    ${answered ? `
                      <div class="quiz-explanation ${isRight ? "lab-state-ok" : "lab-state-err"}" style="border-left:3px solid ${isRight ? "var(--go-color)" : "var(--error-color)"};">
                        <div class="status-label ${isRight ? "status-ok" : "status-err"}">${isRight ? "Benar" : "Belum tepat"}</div>
                        <p style="margin:0;">${formatInlineCode(q.explanation)}</p>
                      </div>
                    ` : ""}
                  </div>
                `;
              }).join("")}
            </div>
          </section>

          <nav class="lesson-pager" aria-label="Navigasi antar modul">
            ${prev ? `
              <button type="button" class="btn pager-btn" data-go-mod="${prev.id}">
                <span class="pager-dir">Sebelumnya</span>
                <span class="pager-title">${prev.num}. ${escapeHtml(prev.title)}</span>
              </button>
            ` : `<span></span>`}
            ${next ? `
              <button type="button" class="btn pager-btn next" data-go-mod="${next.id}">
                <span class="pager-dir">Berikutnya</span>
                <span class="pager-title">${next.num}. ${escapeHtml(next.title)}</span>
              </button>
            ` : `
              <button type="button" class="btn pager-btn next" data-go-mod="kamus">
                <span class="pager-dir">Referensi cepat</span>
                <span class="pager-title">Buka Kamus TS ke Go</span>
              </button>
            `}
          </nav>
        </article>
      `;

      mainEl.innerHTML = html;

      document.getElementById("toggle-complete-btn").addEventListener("click", () => {
        if (state.completed.has(mod.id)) {
          state.completed.delete(mod.id);
          announce(`Modul ${mod.num} ditandai belum selesai.`);
        } else {
          state.completed.add(mod.id);
          announce(`Modul ${mod.num} ditandai selesai.`);
        }
        persistState();
        renderSidebar();
        renderMain();
      });

      const modeTabs = Array.from(document.querySelectorAll("[data-code-mode]"));
      const applyCodeMode = (mode) => {
        state.codeMode = mode;
        persistState();
        const grid = document.getElementById("code-grid");
        grid.classList.toggle("mode-go", mode === "go");
        grid.classList.toggle("mode-ts", mode === "ts");
        modeTabs.forEach((b) => {
          const active = b.getAttribute("data-code-mode") === mode;
          b.setAttribute("aria-selected", String(active));
          b.setAttribute("tabindex", active ? "0" : "-1");
        });
      };
      modeTabs.forEach((tab, tabIdx) => {
        tab.addEventListener("click", () => applyCodeMode(tab.getAttribute("data-code-mode")));
        tab.addEventListener("keydown", (e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          const dir = e.key === "ArrowRight" ? 1 : -1;
          const nextTab = modeTabs[(tabIdx + dir + modeTabs.length) % modeTabs.length];
          nextTab.focus();
          applyCodeMode(nextTab.getAttribute("data-code-mode"));
        });
      });

      document.getElementById("copy-go-btn").addEventListener("click", () => copyToClipboard(mod.goCode, "Go"));
      document.getElementById("copy-ts-btn").addEventListener("click", () => copyToClipboard(mod.tsCode, "TypeScript"));

      document.querySelectorAll("[data-inspect-line]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const lang = btn.getAttribute("data-inspect-lang");
          const line = Number(btn.getAttribute("data-inspect-line"));
          state.selectedLine[mod.id] = { lang, line };
          document.querySelectorAll("[data-inspect-line]").forEach((b) => {
            const match = b.getAttribute("data-inspect-lang") === lang && Number(b.getAttribute("data-inspect-line")) === line;
            b.setAttribute("aria-pressed", String(match));
          });
          const text = lang === "go" ? mod.goNotes[line] : mod.tsNotes[line];
          document.getElementById("line-inspector").innerHTML = `
            <div class="inspector-meta">${lang === "go" ? "GO" : "TS / EXPRESS"} · Baris ${line}</div>
            <p class="inspector-body">${escapeHtml(text)}</p>
          `;
        });
      });

      document.querySelectorAll("[data-quiz-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const qIdx = Number(btn.getAttribute("data-quiz-idx"));
          const oIdx = Number(btn.getAttribute("data-opt-idx"));
          state.quizAnswers[`${mod.id}:${qIdx}`] = oIdx;
          persistState();
          updateProgressUI();
          const isRight = oIdx === mod.quiz[qIdx].correct;
          announce(isRight ? "Jawaban benar." : "Jawaban belum tepat, silakan baca penjelasan.");
          renderMain();
        });
      });

      document.querySelectorAll("[data-go-mod]").forEach((btn) => {
        btn.addEventListener("click", () => navigateTo(btn.getAttribute("data-go-mod")));
      });

      wireLab(mod);
    }

    function renderDictionaryView() {
      const cats = ["Semua", "Bahasa", "Koleksi", "Error", "HTTP", "Runtime", "Testing"];
      const renderRows = () => {
        const q = state.dictQuery.trim().toLowerCase();
        const rows = DICTIONARY.filter((r) => {
          if (state.dictCat !== "Semua" && r.cat !== state.dictCat) return false;
          if (!q) return true;
          return `${r.cat} ${r.ts} ${r.go} ${r.note}`.toLowerCase().includes(q);
        });
        const area = document.getElementById("dict-table-area");
        if (rows.length === 0) {
          area.innerHTML = `
            <div class="lab-output lab-output-prose lab-state-warn" style="margin-top:16px;">
              <div class="status-label status-warn">Tidak ada padanan ditemukan</div>
              <p style="margin:0 0 12px;">Kata kunci "${escapeHtml(state.dictQuery)}" tidak cocok di kategori ${escapeHtml(state.dictCat)}.</p>
              <button type="button" class="btn btn-compact" id="dict-reset-btn">Reset pencarian kamus</button>
            </div>
          `;
          document.getElementById("dict-reset-btn").addEventListener("click", () => {
            state.dictQuery = "";
            state.dictCat = "Semua";
            document.getElementById("dict-search").value = "";
            document.getElementById("dict-cat").value = "Semua";
            renderRows();
          });
          return;
        }
        area.innerHTML = `
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Kategori</th>
                  <th>Di TypeScript / Express</th>
                  <th>Di Go</th>
                  <th>Catatan</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map((r) => `
                  <tr>
                    <td>${escapeHtml(r.cat)}</td>
                    <td class="col-ts">${escapeHtml(r.ts)}</td>
                    <td class="col-go">${escapeHtml(r.go)}</td>
                    <td>${escapeHtml(r.note)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        `;
      };

      mainEl.innerHTML = `
        <article>
          <header class="module-header">
            <div class="module-header-main">
              <div class="module-index" aria-hidden="true">KM</div>
              <div class="module-title-block">
                <p class="module-pair">
                  <span class="tag-ts">Referensi Cepat</span>
                  <span aria-hidden="true">→</span>
                  <span class="tag-go">${DICTIONARY.length} pemetaan aktif</span>
                </p>
                <h1>Kamus TypeScript & Express ke Go</h1>
                <p class="module-summary">Tabel pencarian cepat untuk menerjemahkan idiom backend Node.js ke padanan standar Go saat menulis REST API.</p>
              </div>
            </div>
            <div class="module-header-actions">
              <button type="button" class="btn btn-primary" id="dict-back-mod1">Buka Modul 01</button>
            </div>
          </header>

          <section class="lesson-section" aria-label="Pencarian kamus TS ke Go">
            <div class="dict-controls">
              <div class="lab-field">
                <label class="field-label" for="dict-search">Cari istilah TS, Express, atau Go</label>
                <input type="search" id="dict-search" class="text-input" value="${escapeHtml(state.dictQuery)}" placeholder="Misal: zod, middleware, append, defer">
              </div>
              <div class="lab-field lab-field-narrow">
                <label class="field-label" for="dict-cat">Kategori</label>
                <select id="dict-cat" class="select-input">
                  ${cats.map((c) => `<option value="${c}" ${state.dictCat === c ? "selected" : ""}>${c}</option>`).join("")}
                </select>
              </div>
            </div>
            <div id="dict-table-area"></div>
          </section>
        </article>
      `;

      document.getElementById("dict-back-mod1").addEventListener("click", () => navigateTo("modul-01"));
      document.getElementById("dict-search").addEventListener("input", (e) => {
        state.dictQuery = e.target.value;
        renderRows();
      });
      document.getElementById("dict-cat").addEventListener("change", (e) => {
        state.dictCat = e.target.value;
        renderRows();
      });
      renderRows();
    }

    function renderRoadmapView(road) {
      mainEl.innerHTML = `
        <article>
          <header class="module-header">
            <div class="module-header-main">
              <div class="module-index" aria-hidden="true">${road.num}</div>
              <div class="module-title-block">
                <p class="module-pair">
                  <span class="tag-go">Status: ${escapeHtml(road.status)}</span>
                </p>
                <h1>${escapeHtml(road.title)}</h1>
                <p class="module-summary">${escapeHtml(road.summary)}</p>
              </div>
            </div>
            <div class="module-header-actions">
              <button type="button" class="btn btn-primary" id="road-back-btn">Kembali ke Phase 1</button>
            </div>
          </header>

          <section class="lesson-section" aria-labelledby="sec-road-topics">
            <h2 id="sec-road-topics">Rencana silabus</h2>
            <p class="prose" style="color:var(--text-secondary);margin-top:8px;">Materi interaktif untuk phase ini belum ditulis (Coming soon). Prasyarat penuh tersedia di modul Phase 1 di bawah ini.</p>
            <ul class="roadmap-list">
              ${road.topics.map((tp) => `
                <li class="roadmap-item">
                  <strong>${escapeHtml(tp.title)}</strong>
                  <span>${escapeHtml(tp.detail)}</span>
                </li>
              `).join("")}
            </ul>
          </section>

          <section class="lesson-section" aria-labelledby="sec-road-prereq">
            <h2 id="sec-road-prereq">Prasyarat di Phase 1</h2>
            <div class="prereq-row">
              ${road.prereqs.map((pid) => {
                const m = MODULES.find((x) => x.id === pid);
                if (!m) return "";
                return `<button type="button" class="btn" data-go-prereq="${m.id}">${m.num}. ${escapeHtml(m.title)}</button>`;
              }).join("")}
            </div>
          </section>
        </article>
      `;

      document.getElementById("road-back-btn").addEventListener("click", () => navigateTo("modul-01"));
      document.querySelectorAll("[data-go-prereq]").forEach((btn) => {
        btn.addEventListener("click", () => navigateTo(btn.getAttribute("data-go-prereq")));
      });
    }

    function formatInlineCode(text) {
      const parts = String(text).split("`");
      return parts.map((part, i) => (i % 2 === 1 ? `<code>${escapeHtml(part)}</code>` : escapeHtml(part))).join("");
    }

    function renderMain() {
      if (state.activeView === "kamus") {
        renderDictionaryView();
        return;
      }
      const road = ROADMAP.find((r) => r.id === state.activeView);
      if (road) {
        renderRoadmapView(road);
        return;
      }
      const mod = MODULES.find((m) => m.id === state.activeView) || MODULES[0];
      state.activeView = mod.id;
      renderModuleView(mod);
    }

    desktopCollapseBtn.addEventListener("click", () => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      syncSidebarMode();
    });

    mobileMenuTrigger.addEventListener("click", openMobileDrawer);
    mobileCloseBtn.addEventListener("click", () => closeMobileDrawer(true));
    sidebarBackdrop.addEventListener("click", () => closeMobileDrawer(true));
    mobileDictBtn.addEventListener("click", () => navigateTo("kamus"));

    document.getElementById("brand-link").addEventListener("click", (e) => {
      e.preventDefault();
      navigateTo("modul-01");
    });

    moduleSearchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderSidebar();
      const count = getFilteredModules().length;
      announce(`${count} modul cocok dengan filter.`);
    });

    document.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.statusFilter = btn.getAttribute("data-filter");
        syncFilterButtons();
        renderSidebar();
        announce(`Filter status diubah ke ${btn.textContent}.`);
      });
    });

    openResetBtn.addEventListener("click", () => {
      state.lastFocusBeforeDialog = document.activeElement;
      if (typeof resetDialog.showModal === "function") {
        resetDialog.showModal();
      } else {
        resetDialog.setAttribute("open", "open");
      }
    });

    cancelResetBtn.addEventListener("click", () => {
      if (typeof resetDialog.close === "function") {
        resetDialog.close();
      } else {
        resetDialog.removeAttribute("open");
      }
    });

    confirmResetBtn.addEventListener("click", () => {
      state.completed.clear();
      state.quizAnswers = {};
      persistState();
      if (typeof resetDialog.close === "function") {
        resetDialog.close();
      } else {
        resetDialog.removeAttribute("open");
      }
      renderSidebar();
      renderMain();
      announce("Seluruh progres belajar telah direset.");
    });

    resetDialog.addEventListener("close", () => {
      if (state.lastFocusBeforeDialog && typeof state.lastFocusBeforeDialog.focus === "function") {
        state.lastFocusBeforeDialog.focus();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.mobileOpen) {
        closeMobileDrawer(true);
        return;
      }
      trapDrawerTab(e);
      if (e.altKey && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        const idx = MODULES.findIndex((m) => m.id === state.activeView);
        if (idx === -1) return;
        e.preventDefault();
        const nextIdx = e.key === "ArrowRight" ? Math.min(MODULES.length - 1, idx + 1) : Math.max(0, idx - 1);
        if (nextIdx !== idx) {
          navigateTo(MODULES[nextIdx].id);
        }
      }
    });

    let lastWidthBucket = window.innerWidth < 760 ? "mobile" : (window.innerWidth < 1120 ? "tablet" : "desktop");
    window.addEventListener("resize", () => {
      const nextBucket = window.innerWidth < 760 ? "mobile" : (window.innerWidth < 1120 ? "tablet" : "desktop");
      if (nextBucket !== lastWidthBucket) {
        if (nextBucket === "tablet") {
          state.sidebarCollapsed = true;
        } else if (nextBucket === "desktop") {
          state.sidebarCollapsed = false;
        }
        lastWidthBucket = nextBucket;
      }
      syncSidebarMode();
      if (window.innerWidth >= 760 && state.mobileOpen) {
        closeMobileDrawer(false);
      }
    });

    function initFromHash() {
      const h = window.location.hash.replace("#", "");
      if (h === "kamus" || MODULES.some((m) => m.id === h) || ROADMAP.some((r) => r.id === h)) {
        state.activeView = h;
      }
    }

    initFromHash();
    syncSidebarMode();
    syncFilterButtons();
    renderSidebar();
    renderMain();
