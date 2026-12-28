    function wireLab(mod) {
      const t = mod.lab.type;
      const L = state.labs;

      if (t === "m1_project") {
        const updateIdentOutput = () => {
          const out = document.getElementById("m1-ident-output");
          const raw = L.m1Ident.trim();
          if (!raw) {
            out.innerHTML = `<div class="lab-output lab-output-prose lab-state-err"><div class="status-label status-err">Input kosong</div><p style="margin:0;">Masukkan nama fungsi, struct, atau field Go untuk mengecek aturan ekspor.</p></div>`;
            return;
          }
          if (!new RegExp("^[A-Za-z_][A-Za-z0-9_]*$").test(raw)) {
            out.innerHTML = `<div class="lab-output lab-output-prose lab-state-err"><div class="status-label status-err">Identifier tidak valid</div><p style="margin:0;">Nama identifier Go hanya boleh memakai huruf, angka, atau underscore, dan tidak boleh diawali angka.</p></div>`;
            return;
          }
          const exported = new RegExp("^[A-Z]").test(raw);
          out.innerHTML = `
            <div class="lab-output lab-output-prose ${exported ? "lab-state-ok" : "lab-state-warn"}">
              <div class="status-label ${exported ? "status-ok" : "status-warn"}">${exported ? "Exported (Publik lintas package)" : "Unexported (Privat satu package)"}</div>
              <p style="margin:0;"><code>${escapeHtml(raw)}</code> ${exported ? "diawali huruf kapital sehingga dapat dipanggil dari <code>cmd/api</code> maupun package lain." : "diawali huruf kecil atau underscore sehingga hanya bisa diakses di dalam package tempat ia dideklarasikan."}</p>
            </div>
          `;
        };
        document.querySelectorAll("[data-m1-path]").forEach((btn) => {
          btn.addEventListener("click", () => {
            L.m1Path = btn.getAttribute("data-m1-path");
            renderMain();
          });
        });
        const input = document.getElementById("m1-ident-input");
        const checkBtn = document.getElementById("m1-check-btn");
        input.addEventListener("input", () => {
          L.m1Ident = input.value;
        });
        checkBtn.addEventListener("click", () => {
          L.m1Ident = input.value;
          updateIdentOutput();
          announce("Hasil pemeriksaan visibilitas identifier diperbarui.");
        });
        updateIdentOutput();
      }

      if (t === "m2_pointer") {
        const updateMem = () => {
          const out = document.getElementById("m2-mem-output");
          out.className = `lab-output lab-output-prose ${L.m2Mode === "pointer" ? "lab-state-ok" : "lab-state-warn"}`;
          out.innerHTML = `
            <div class="status-label ${L.m2Mode === "pointer" ? "status-ok" : "status-warn"}">${L.m2Mode === "pointer" ? "Pointer Receiver (*Task)" : "Value Receiver (Task)"}</div>
            <p style="margin:0;">Struct asli di pemanggil: <code>Task{Title: "${escapeHtml(L.m2Original)}"}</code><br>Salinan lokal di dalam fungsi: <code>Task{Title: "${escapeHtml(L.m2Current)}"}</code></p>
          `;
        };
        const updatePatch = () => {
          const out = document.getElementById("m2-patch-output");
          const map = {
            omit: {
              json: "{}",
              plain: '"" (tidak bisa dibedakan dari string kosong)',
              ptr: "nil (tidak diubah di database)"
            },
            empty: {
              json: '{"title": ""}',
              plain: '"" (ambigu dengan field yang tidak dikirim)',
              ptr: 'pointer -> "" (sengaja dikosongkan klien)'
            },
            filled: {
              json: '{"title": "Fix bug"}',
              plain: '"Fix bug"',
              ptr: 'pointer -> "Fix bug" (title diperbarui)'
            }
          };
          const row = map[L.m2PatchPreset];
          out.innerHTML = `
            <p style="margin:0 0 6px;">Payload klien: <code>${escapeHtml(row.json)}</code></p>
            <p style="margin:0 0 4px;">Jika field struct bertipe <code>string</code>: ${escapeHtml(row.plain)}</p>
            <p style="margin:0;color:var(--go-color);">Jika field struct bertipe <code>*string</code>: ${escapeHtml(row.ptr)}</p>
          `;
        };
        document.querySelectorAll("[data-m2-mode]").forEach((btn) => {
          btn.addEventListener("click", () => {
            L.m2Mode = btn.getAttribute("data-m2-mode");
            L.m2Original = "Review PR";
            L.m2Current = "Review PR";
            document.querySelectorAll("[data-m2-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
            updateMem();
          });
        });
        document.getElementById("m2-mutate-btn").addEventListener("click", () => {
          L.m2Current = "Rilis v1";
          if (L.m2Mode === "pointer") {
            L.m2Original = "Rilis v1";
          }
          updateMem();
        });
        document.getElementById("m2-reset-btn").addEventListener("click", () => {
          L.m2Original = "Review PR";
          L.m2Current = "Review PR";
          updateMem();
        });
        document.querySelectorAll("[data-m2-patch]").forEach((btn) => {
          btn.addEventListener("click", () => {
            L.m2PatchPreset = btn.getAttribute("data-m2-patch");
            document.querySelectorAll("[data-m2-patch]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
            updatePatch();
          });
        });
        updateMem();
        updatePatch();
      }

      if (t === "m3_slice_map") {
        const updateSlice = () => {
          const out = document.getElementById("m3-slice-output");
          const cells = [];
          for (let i = 0; i < L.m3Cap; i += 1) {
            if (i < L.m3Items.length) {
              cells.push(`<div class="slice-cell used">[${i}] ${escapeHtml(L.m3Items[i])}</div>`);
            } else {
              cells.push(`<div class="slice-cell spare">[${i}] kosong</div>`);
            }
          }
          out.innerHTML = `
            <p style="margin:0 0 6px;"><code>len = ${L.m3Items.length}</code> | <code>cap = ${L.m3Cap}</code> | Total alokasi backing array: <code>${L.m3Reallocs}</code></p>
            <p style="margin:0 0 8px;color:var(--text-secondary);">${escapeHtml(L.m3LastEvent)}</p>
            <div class="slice-cells">${cells.join("")}</div>
          `;
        };
        const updateMap = () => {
          const out = document.getElementById("m3-map-output");
          const scores = { budi: 0, siti: 90 };
          const exists = Object.prototype.hasOwnProperty.call(scores, L.m3MapKey);
          const val = exists ? scores[L.m3MapKey] : 0;
          out.textContent = "";
          const pre = document.createElement("pre");
          pre.className = "lab-pre";
          pre.textContent = `val := scores["${L.m3MapKey}"]       -> ${val}\nval, ok := scores["${L.m3MapKey}"]   -> val=${val}, ok=${exists}\nKesimpulan: ${exists ? "Key benar-benar tersimpan di map." : "Key tidak ada; Go mengembalikan zero value int (0)."}`;
          out.appendChild(pre);
        };
        document.getElementById("m3-append-btn").addEventListener("click", () => {
          const nextNum = L.m3Items.length + 1;
          let reallocMsg = "Slot kapasitas masih cukup, tidak ada realokasi array.";
          if (L.m3Items.length >= L.m3Cap) {
            const oldCap = L.m3Cap;
            L.m3Cap = oldCap === 0 ? 1 : oldCap * 2;
            L.m3Reallocs += 1;
            reallocMsg = `Kapasitas penuh (${oldCap}). Go mengalokasikan array baru cap=${L.m3Cap} dan menyalin elemen lama.`;
          }
          L.m3Items.push(`T${nextNum}`);
          L.m3LastEvent = reallocMsg;
          updateSlice();
        });
        document.getElementById("m3-reset-btn").addEventListener("click", () => {
          L.m3Items = ["Init repo", "Setup mux"];
          L.m3Cap = 2;
          L.m3Reallocs = 1;
          L.m3LastEvent = "Slice dikembalikan ke kondisi awal len=2, cap=2.";
          updateSlice();
        });
        const sel = document.getElementById("m3-map-select");
        sel.addEventListener("change", () => {
          L.m3MapKey = sel.value;
          updateMap();
        });
        updateSlice();
        updateMap();
      }

      if (t === "m4_error") {
        const updateErr = () => {
          const scenarios = {
            ok: {
              state: "lab-state-ok",
              label: "200 OK (tanpa error)",
              chain: "store.FindByID -> (Task, nil)\nservice.GetTask -> (Task, nil)\nhandler.GetTask -> writeJSON(200, task)",
              check: "if err != nil -> false",
              deferLog: "Urutan defer LIFO saat return: 1) unlock mutex, 2) release DB row."
            },
            not_found: {
              state: "lab-state-warn",
              label: "404 Not Found (errors.Is)",
              chain: 'store.FindByID -> ErrNotFound\nservice.GetTask -> fmt.Errorf("get task 99: %w", ErrNotFound)\nhandler.GetTask -> errors.Is(err, ErrNotFound) == true',
              check: "errors.Is(err, ErrNotFound) cocok menembus wrap %w",
              deferLog: "Urutan defer LIFO saat return: 1) unlock mutex, 2) release DB row."
            },
            validation: {
              state: "lab-state-err",
              label: "422 Unprocessable Entity (errors.As)",
              chain: 'service.GetTask -> &ValidationError{Field: "id", Message: "kosong"}\nhandler.GetTask -> errors.As(err, &valErr) == true',
              check: 'valErr.Field = "id", valErr.Message = "kosong"',
              deferLog: "Urutan defer LIFO saat return: 1) close request body."
            },
            duplicate: {
              state: "lab-state-err",
              label: "409 Conflict (errors.Is)",
              chain: 'store.Create -> ErrDuplicateEmail\nservice.Register -> fmt.Errorf("register: %w", ErrDuplicateEmail)\nhandler.Register -> errors.Is(err, ErrDuplicateEmail) == true',
              check: "Mapping status HTTP 409 berada di handler, bukan di repository.",
              deferLog: "Urutan defer LIFO saat return: 1) tx.Rollback(ctx), 2) release pool conn."
            },
            timeout: {
              state: "lab-state-err",
              label: "504 Gateway Timeout (errors.Is)",
              chain: 'store.FindByID -> context.DeadlineExceeded\nservice.GetTask -> fmt.Errorf("query db: %w", context.DeadlineExceeded)\nhandler.GetTask -> errors.Is(err, context.DeadlineExceeded) == true',
              check: "Klien atau server deadline habis, hentikan kerja lebih lanjut.",
              deferLog: "Urutan defer LIFO saat return: 1) cancel(), 2) release DB conn."
            }
          };
          const s = scenarios[L.m4Scenario];
          document.getElementById("m4-output").innerHTML = `<div class="lab-output ${s.state}"><div class="status-label">${escapeHtml(s.label)}</div><pre class="lab-pre">${escapeHtml(s.chain)}</pre><div style="margin-top:10px;color:var(--text-secondary);">Pemeriksaan: ${escapeHtml(s.check)}</div><div style="margin-top:4px;color:var(--accent);">${escapeHtml(s.deferLog)}</div></div>`;
        };
        const sel = document.getElementById("m4-scenario");
        sel.addEventListener("change", () => {
          L.m4Scenario = sel.value;
          updateErr();
        });
        updateErr();
      }

      if (t === "m5_interface") {
        const updateMatrix = () => {
          const m = L.m5Methods;
          const ifaces = [
            { name: "TaskReader", req: ["FindByID"], use: "Dipakai GetTaskHandler" },
            { name: "TaskLister", req: ["List"], use: "Dipakai ListTasksHandler" },
            { name: "TaskWriter", req: ["Create"], use: "Dipakai CreateTaskService" },
            { name: "TaskStore", req: ["FindByID", "List", "Create", "Delete"], use: "Interface penuh (jarang diperlukan)" }
          ];
          document.getElementById("m5-matrix-output").innerHTML = ifaces.map((ifc) => {
            const missing = ifc.req.filter((r) => !m[r]);
            const ok = missing.length === 0;
            return `
              <div class="matrix-row">
                <div>
                  <code style="color:${ok ? "var(--go-color)" : "var(--text-primary)"};">${ifc.name}</code>
                  <div style="font-size:0.78rem;color:var(--text-secondary);">${ifc.use}</div>
                </div>
                <div style="font-family:var(--font-mono);font-size:0.78rem;color:${ok ? "var(--go-color)" : "var(--error-color)"};text-align:right;">
                  ${ok ? "Terpenuhi otomatis" : `Kurang: ${missing.join(", ")}`}
                </div>
              </div>
            `;
          }).join("");
        };
        document.querySelectorAll("[data-m5-method]").forEach((cb) => {
          cb.addEventListener("change", () => {
            L.m5Methods[cb.getAttribute("data-m5-method")] = cb.checked;
            updateMatrix();
          });
        });
        updateMatrix();
      }

      if (t === "m6_router") {
        const routes = [
          { method: "GET", pattern: "/healthz", handler: "h.Health" },
          { method: "GET", pattern: "/api/v1/tasks", handler: "h.ListTasks" },
          { method: "POST", pattern: "/api/v1/tasks", handler: "h.CreateTask" },
          { method: "GET", pattern: "/api/v1/tasks/{id}", handler: "h.GetTask" },
          { method: "PATCH", pattern: "/api/v1/tasks/{id}", handler: "h.PatchTask" },
          { method: "DELETE", pattern: "/api/v1/tasks/{id}", handler: "h.DeleteTask" }
        ];
        const matchPattern = (pattern, path) => {
          const pParts = pattern.split("/");
          const rParts = path.split("/");
          if (pParts.length !== rParts.length) return null;
          const params = {};
          for (let i = 0; i < pParts.length; i += 1) {
            if (pParts[i].startsWith("{") && pParts[i].endsWith("}")) {
              const name = pParts[i].slice(1, -1);
              if (!rParts[i]) return null;
              params[name] = rParts[i];
            } else if (pParts[i] !== rParts[i]) {
              return null;
            }
          }
          return params;
        };
        const runMatch = () => {
          const out = document.getElementById("m6-output");
          const path = L.m6Path.trim();
          const method = L.m6Method;
          if (!path.startsWith("/")) {
            out.innerHTML = `<div class="lab-output lab-state-err"><div class="status-label status-err">Path tidak valid</div>Request path HTTP harus diawali tanda "/".</div>`;
            return;
          }
          const matchedPaths = routes.filter((rt) => matchPattern(rt.pattern, path) !== null);
          if (matchedPaths.length === 0) {
            out.innerHTML = `<div class="lab-output lab-state-err"><div class="status-label status-err">404 Not Found</div>Tidak ada pattern yang cocok untuk ${escapeHtml(path)}.</div>`;
            return;
          }
          const exact = matchedPaths.find((rt) => rt.method === method);
          if (!exact) {
            const allowed = matchedPaths.map((rt) => rt.method).join(", ");
            out.innerHTML = `<div class="lab-output lab-state-warn"><div class="status-label status-warn">405 Method Not Allowed</div><pre class="lab-pre">Path cocok, tetapi method ${escapeHtml(method)} tidak terdaftar.\nHeader otomatis Go 1.22+: Allow: ${escapeHtml(allowed)}</pre></div>`;
            return;
          }
          const params = matchPattern(exact.pattern, path);
          const paramText = Object.keys(params).length > 0
            ? Object.entries(params).map(([k, v]) => `r.PathValue("${k}") -> "${v}"`).join("\n")
            : "(tidak ada path parameter)";
          out.innerHTML = `<div class="lab-output lab-state-ok"><div class="status-label status-ok">Cocok: "${escapeHtml(exact.method)} ${escapeHtml(exact.pattern)}"</div><pre class="lab-pre">Handler dipanggil: ${escapeHtml(exact.handler)}\n${escapeHtml(paramText)}</pre></div>`;
        };
        document.querySelectorAll("[data-m6-preset]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const [m, p] = btn.getAttribute("data-m6-preset").split("|");
            L.m6Method = m;
            L.m6Path = p;
            document.getElementById("m6-method").value = m;
            document.getElementById("m6-path").value = p;
            runMatch();
          });
        });
        document.getElementById("m6-method").addEventListener("change", (e) => {
          L.m6Method = e.target.value;
        });
        document.getElementById("m6-path").addEventListener("input", (e) => {
          L.m6Path = e.target.value;
        });
        document.getElementById("m6-test-btn").addEventListener("click", runMatch);
        runMatch();
      }

      if (t === "m7_json") {
        const renderOut = () => {
          const out = document.getElementById("m7-output");
          if (L.m7Loading) {
            out.innerHTML = `<div class="lab-output lab-state-warn">Menjalankan MaxBytesReader dan json.NewDecoder...</div>`;
            return;
          }
          if (!L.m7Result) {
            out.innerHTML = `<div class="lab-output lab-output-prose">Belum ada hasil decode. Klik "Decode & validasi" untuk menguji payload di atas.</div>`;
            return;
          }
          const r = L.m7Result;
          const cls = r.status >= 400 ? "lab-state-err" : "lab-state-ok";
          out.innerHTML = `<div class="lab-output ${cls}"><div class="status-label ${r.status >= 400 ? "status-err" : "status-ok"}">HTTP ${r.status}</div><pre class="lab-pre">${escapeHtml(JSON.stringify(r.body, null, 2))}</pre></div>`;
        };
        const runDecode = () => {
          L.m7Body = document.getElementById("m7-body").value;
          L.m7Loading = true;
          renderOut();
          setTimeout(() => {
            L.m7Loading = false;
            const byteLen = new Blob([L.m7Body]).size;
            if (byteLen > 1048576 || L.m7Body.includes("__OVERSIZED_SIMULATION__")) {
              L.m7Result = { status: 413, body: { error: "payload_too_large", message: "Body melebihi batas http.MaxBytesReader (1 MB)." } };
            } else {
              const sim = simulateTaskRequest("POST", "/api/v1/tasks", L.m7Body, [], 201);
              L.m7Result = { status: sim.status, body: sim.body };
            }
            renderOut();
            announce(`Hasil validasi JSON: HTTP ${L.m7Result.status}`);
          }, 180);
        };
        document.querySelectorAll("[data-m7-preset]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const p = btn.getAttribute("data-m7-preset");
            if (p === "valid") L.m7Body = JSON.stringify({ title: "Tulis unit test handler", done: false }, null, 2);
            if (p === "unknown") L.m7Body = JSON.stringify({ titel: "Salah ketik nama field" }, null, 2);
            if (p === "empty_title") L.m7Body = JSON.stringify({ title: "  " }, null, 2);
            if (p === "broken") L.m7Body = '{"title": "kurung tidak tertutup"';
            if (p === "too_large") L.m7Body = '{"marker":"__OVERSIZED_SIMULATION__","note":"Simulasi body > 1048576 byte"}';
            document.getElementById("m7-body").value = L.m7Body;
            runDecode();
          });
        });
        document.getElementById("m7-run-btn").addEventListener("click", runDecode);
        renderOut();
      }

      if (t === "m8_middleware") {
        const runTrace = () => {
          const active = L.m8Active;
          const sc = L.m8Scenario;
          const steps = [];
          const inbound = [];
          if (active.recover) inbound.push({ key: "recover", text: "IN  Recoverer -> pasang defer recover()" });
          if (active.requestId) inbound.push({ key: "requestId", text: 'IN  RequestID -> ctx = WithValue("req-9a2f")' });
          if (active.logger) inbound.push({ key: "logger", text: "IN  Logger -> catat waktu mulai" });
          if (active.auth) {
            if (sc === "bad_token") {
              steps.push(...inbound.map((s) => ({ cls: "in", text: s.text })));
              steps.push({ cls: "err", text: "STOP AuthJWT -> 401 Unauthorized (handler tidak dipanggil)" });
              if (active.logger) steps.push({ cls: "out", text: "OUT Logger -> slog status=401 request_id=req-9a2f" });
              return steps;
            }
            inbound.push({ key: "auth", text: 'IN  AuthJWT -> token valid, ctx user="usr-42"' });
          }
          if (active.timeout) inbound.push({ key: "timeout", text: "IN  Timeout -> context.WithTimeout(2000ms)" });
          steps.push(...inbound.map((s) => ({ cls: "in", text: s.text })));

          if (sc === "panic") {
            steps.push({ cls: "err", text: "HANDLER -> panic: nil pointer dereference" });
            if (active.recover) {
              steps.push({ cls: "out", text: "OUT Recoverer -> tangkap panic, balas 500 JSON tanpa mematikan proses" });
            } else {
              steps.push({ cls: "err", text: "CRASH -> Recoverer mati! Goroutine crash tanpa respons terstruktur." });
            }
            return steps;
          }
          if (sc === "slow") {
            if (active.timeout) {
              steps.push({ cls: "err", text: "HANDLER -> ctx.Done() terpicu di 2000ms (context.DeadlineExceeded)" });
              steps.push({ cls: "out", text: "OUT Timeout -> defer cancel(), balas 504 Gateway Timeout" });
            } else {
              steps.push({ cls: "handler", text: "HANDLER -> menunggu 3500ms penuh karena Timeout mati" });
              steps.push({ cls: "out", text: "OUT -> 200 OK (berisiko menumpuk koneksi)" });
            }
            if (active.logger) steps.push({ cls: "out", text: "OUT Logger -> catat durasi dan status" });
            return steps;
          }
          steps.push({ cls: "handler", text: "HANDLER -> GetTask() membaca r.Context() dan mengembalikan 200 OK" });
          if (active.timeout) steps.push({ cls: "out", text: "OUT Timeout -> defer cancel()" });
          if (active.logger) steps.push({ cls: "out", text: `OUT Logger -> slog status=200${active.requestId ? " request_id=req-9a2f" : ""}` });
          return steps;
        };
        const renderTrace = () => {
          const steps = runTrace();
          document.getElementById("m8-output").innerHTML = `
            <ul class="trace-list">
              ${steps.map((s) => `<li class="trace-step ${s.cls}"><span>${escapeHtml(s.text)}</span></li>`).join("")}
            </ul>
          `;
        };
        document.querySelectorAll("[data-m8-mw]").forEach((cb) => {
          cb.addEventListener("change", () => {
            L.m8Active[cb.getAttribute("data-m8-mw")] = cb.checked;
            renderTrace();
          });
        });
        document.getElementById("m8-scenario").addEventListener("change", (e) => {
          L.m8Scenario = e.target.value;
          renderTrace();
        });
        document.getElementById("m8-run-btn").addEventListener("click", renderTrace);
        renderTrace();
      }

      if (t === "m9_shutdown") {
        const renderOut = () => {
          const out = document.getElementById("m9-output");
          if (L.m9Loading) {
            out.innerHTML = `<div class="lab-output lab-state-warn">SIGTERM diterima. Menunggu request aktif selesai (maks ${L.m9TimeoutMs} ms)...</div>`;
            return;
          }
          if (!L.m9Status) {
            out.innerHTML = `<div class="lab-output lab-output-prose">Atur durasi request dan batas ShutdownTimeout, lalu klik "Kirim SIGTERM".</div>`;
            return;
          }
          const ok = L.m9Status.ok;
          out.innerHTML = `<div class="lab-output ${ok ? "lab-state-ok" : "lab-state-err"}"><div class="status-label ${ok ? "status-ok" : "status-err"}">${escapeHtml(L.m9Status.title)}</div><pre class="lab-pre">${escapeHtml(L.m9Status.log)}</pre></div>`;
        };
        document.getElementById("m9-req-ms").addEventListener("input", (e) => {
          L.m9ReqMs = Number(e.target.value);
          document.getElementById("m9-req-val").textContent = `${L.m9ReqMs} ms`;
        });
        document.getElementById("m9-timeout-ms").addEventListener("input", (e) => {
          L.m9TimeoutMs = Number(e.target.value);
          document.getElementById("m9-timeout-val").textContent = `${L.m9TimeoutMs} ms`;
        });
        document.getElementById("m9-sigterm-btn").addEventListener("click", () => {
          L.m9Loading = true;
          renderOut();
          setTimeout(() => {
            L.m9Loading = false;
            if (L.m9ReqMs <= L.m9TimeoutMs) {
              L.m9Status = {
                ok: true,
                title: "Graceful shutdown berhasil (exit 0)",
                log: `1. SIGTERM diterima -> berhenti terima koneksi baru.\n2. ListenAndServe() return http.ErrServerClosed (diabaikan sebagai normal).\n3. Request in-flight selesai pada ${L.m9ReqMs} ms (200 OK).\n4. srv.Shutdown() return nil. Proses keluar rapi.`
              };
            } else {
              L.m9Status = {
                ok: false,
                title: "Shutdown melewati batas waktu (context deadline exceeded)",
                log: `1. SIGTERM diterima -> batas tunggu ${L.m9TimeoutMs} ms dimulai.\n2. Request in-flight butuh ${L.m9ReqMs} ms.\n3. Deadline habis di ${L.m9TimeoutMs} ms -> srv.Shutdown() return context.DeadlineExceeded.\n4. Naikkan ShutdownTimeout atau perbaiki query lambat.`
              };
            }
            renderOut();
            announce(L.m9Status.title);
          }, 220);
        });
        renderOut();
      }

      if (t === "m10_capstone") {
        const renderStore = () => {
          const el = document.getElementById("m10-store-state");
          if (L.m10Tasks.length === 0) {
            el.innerHTML = `<div class="lab-output lab-output-prose lab-state-warn"><div class="status-label status-warn">Store kosong</div>Tidak ada task tersimpan. Request <code>GET /api/v1/tasks</code> akan mengembalikan array JSON kosong <code>[]</code>, bukan <code>null</code>.</div>`;
            return;
          }
          el.innerHTML = `<div class="lab-output" aria-label="Isi MemoryTaskStore saat ini"><pre class="lab-pre">MemoryTaskStore (${L.m10Tasks.length} item):\n${escapeHtml(JSON.stringify(L.m10Tasks, null, 2))}</pre></div>`;
        };
        const renderResp = () => {
          const el = document.getElementById("m10-response-output");
          if (L.m10Loading) {
            el.innerHTML = `<div class="lab-output lab-state-warn">Mengirim ${escapeHtml(L.m10Method)} ${escapeHtml(L.m10Path)}...</div>`;
            return;
          }
          if (!L.m10Response) {
            el.innerHTML = `<div class="lab-output lab-output-prose">Belum ada request dikirim. Pilih preset atau tekan "Kirim Request".</div>`;
            return;
          }
          const r = L.m10Response;
          const ok = r.status < 400;
          el.innerHTML = `<div class="lab-output ${ok ? "lab-state-ok" : "lab-state-err"}"><div class="status-label ${ok ? "status-ok" : "status-err"}">HTTP ${r.status}</div><pre class="lab-pre">Headers: ${escapeHtml(JSON.stringify(r.headers))}\n\nBody:\n${r.body === null ? "(kosong)" : escapeHtml(JSON.stringify(r.body, null, 2))}</pre><div style="margin-top:10px;color:var(--accent);font-family:var(--font-mono);font-size:0.8rem;">slog JSON: ${escapeHtml(JSON.stringify(r.log))}</div></div>`;
        };
        const renderTests = () => {
          const el = document.getElementById("m10-test-output");
          if (!L.m10TestResults) {
            el.innerHTML = "";
            return;
          }
          el.innerHTML = `<div class="lab-output lab-state-ok"><div class="status-label status-ok">go test -v ./internal/httpapi</div><pre class="lab-pre">${escapeHtml(L.m10TestResults)}</pre></div>`;
        };
        const sendReq = () => {
          L.m10Method = document.getElementById("m10-method").value;
          L.m10Path = document.getElementById("m10-path").value;
          L.m10Body = document.getElementById("m10-body").value;
          L.m10Loading = true;
          renderResp();
          setTimeout(() => {
            L.m10Loading = false;
            const res = simulateTaskRequest(L.m10Method, L.m10Path, L.m10Body, L.m10Tasks, L.m10NextId);
            L.m10NextId = res.nextId;
            L.m10Response = res;
            renderStore();
            renderResp();
            announce(`Respons Task API: HTTP ${res.status}`);
          }, 150);
        };
        document.querySelectorAll("[data-m10-preset]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const p = btn.getAttribute("data-m10-preset");
            if (p === "list") {
              L.m10Method = "GET";
              L.m10Path = "/api/v1/tasks";
            } else if (p === "create") {
              L.m10Method = "POST";
              L.m10Path = "/api/v1/tasks";
              L.m10Body = JSON.stringify({ title: "Tulis httptest table-driven" }, null, 2);
            } else if (p === "patch") {
              L.m10Method = "PATCH";
              L.m10Path = "/api/v1/tasks/tsk-102";
              L.m10Body = JSON.stringify({ done: true }, null, 2);
            } else if (p === "delete") {
              L.m10Method = "DELETE";
              L.m10Path = "/api/v1/tasks/tsk-101";
            } else if (p === "missing") {
              L.m10Method = "GET";
              L.m10Path = "/api/v1/tasks/unknown";
            }
            document.getElementById("m10-method").value = L.m10Method;
            document.getElementById("m10-path").value = L.m10Path;
            document.getElementById("m10-body").value = L.m10Body;
            sendReq();
          });
        });
        document.getElementById("m10-send-btn").addEventListener("click", sendReq);
        document.getElementById("m10-clear-btn").addEventListener("click", () => {
          L.m10Tasks = [];
          renderStore();
          announce("MemoryTaskStore dikosongkan.");
        });
        document.getElementById("m10-seed-btn").addEventListener("click", () => {
          L.m10Tasks = [
            { id: "tsk-101", title: "Baca modul net/http Go 1.22", done: true },
            { id: "tsk-102", title: "Pisahkan handler, service, dan store", done: false }
          ];
          L.m10NextId = 103;
          renderStore();
          announce("Data awal Task API dikembalikan.");
        });
        document.getElementById("m10-test-btn").addEventListener("click", () => {
          const cases = [
            { name: "GET_empty_returns_array", run: () => simulateTaskRequest("GET", "/api/v1/tasks", "", [], 1), want: 200, extra: (r) => Array.isArray(r.body) },
            { name: "POST_valid_creates_task", run: () => simulateTaskRequest("POST", "/api/v1/tasks", '{"title":"Belajar Go"}', [], 1), want: 201 },
            { name: "POST_empty_title_422", run: () => simulateTaskRequest("POST", "/api/v1/tasks", '{"title":""}', [], 1), want: 422 },
            { name: "POST_unknown_field_400", run: () => simulateTaskRequest("POST", "/api/v1/tasks", '{"titel":"Typo"}', [], 1), want: 400 },
            { name: "GET_missing_id_404", run: () => simulateTaskRequest("GET", "/api/v1/tasks/999", "", [], 1), want: 404 },
            { name: "DELETE_existing_204", run: () => simulateTaskRequest("DELETE", "/api/v1/tasks/t1", "", [{ id: "t1", title: "Ada", done: false }], 2), want: 204 }
          ];
          const lines = ["=== RUN   TestTaskAPI"];
          let allOk = true;
          for (const tc of cases) {
            const res = tc.run();
            const ok = res.status === tc.want && (tc.extra ? tc.extra(res) : true);
            if (!ok) allOk = false;
            lines.push(`=== RUN   TestTaskAPI/${tc.name}`);
            lines.push(`    --- ${ok ? "PASS" : "FAIL"}: TestTaskAPI/${tc.name} (got ${res.status}, want ${tc.want})`);
          }
          lines.push(`--- ${allOk ? "PASS" : "FAIL"}: TestTaskAPI`);
          L.m10TestResults = lines.join("\n");
          renderTests();
          announce(allOk ? "Semua 6 kasus TestTaskAPI lulus." : "Ada kasus TestTaskAPI gagal.");
        });
        renderStore();
        renderResp();
        renderTests();
      }
    }
