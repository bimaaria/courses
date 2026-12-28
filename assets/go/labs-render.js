    function renderLabMarkup(mod) {
      const t = mod.lab.type;
      const L = state.labs;

      if (t === "m1_project") {
        const currentNode = PROJECT_TREE.find((n) => n.path === L.m1Path) || PROJECT_TREE[0];
        return `
          <div class="lab-panel">
            <p class="lab-intro">Pilih file pada struktur REST API Go untuk melihat padanannya di Express, lalu uji aturan ekspor identifier berdasarkan huruf pertama.</p>
            <div class="lab-grid-2">
              <ul class="tree-list" role="group" aria-label="Struktur folder proyek Go">
                ${PROJECT_TREE.map((n) => `
                  <li>
                    <button type="button" class="tree-btn" data-m1-path="${escapeHtml(n.path)}" aria-pressed="${n.path === currentNode.path ? "true" : "false"}">
                      <span>${escapeHtml(n.path)}</span>
                      <span class="section-kicker">${escapeHtml(n.role.split(" ")[0])}</span>
                    </button>
                  </li>
                `).join("")}
              </ul>
              <div class="lab-output lab-output-prose lab-state-ok" id="m1-tree-detail">
                <div class="status-label status-ok">${escapeHtml(currentNode.path)}</div>
                <p style="margin:0 0 8px;"><strong>Peran:</strong> ${escapeHtml(currentNode.role)}</p>
                <p style="margin:0 0 8px;"><strong>Padanan TS/Express:</strong> <code>${escapeHtml(currentNode.ts)}</code></p>
                <p style="margin:0;color:var(--text-secondary);">${escapeHtml(currentNode.desc)}</p>
              </div>
            </div>
            <div class="lab-controls">
              <div class="lab-field">
                <label class="field-label" for="m1-ident-input">Uji visibilitas identifier Go (misal: CreateTask, parseToken, userID)</label>
                <input type="text" id="m1-ident-input" class="text-input" value="${escapeHtml(L.m1Ident)}" placeholder="Contoh: NewService">
              </div>
              <button type="button" class="btn btn-primary" id="m1-check-btn">Cek akses package</button>
            </div>
            <div id="m1-ident-output"></div>
          </div>
        `;
      }

      if (t === "m2_pointer") {
        return `
          <div class="lab-panel">
            <p class="lab-intro">Bandingkan efek value copy vs pointer <code>*Task</code> saat memodifikasi struct, lalu uji cara Go membaca JSON <code>PATCH</code> dengan field <code>string</code> biasa vs <code>*string</code>.</p>
            <div class="lab-controls">
              <div class="tablist" role="group" aria-label="Pilih mode pengiriman struct">
                <button type="button" class="filter-btn" data-m2-mode="value" aria-pressed="${L.m2Mode === "value"}">Kirim nilai (Task)</button>
                <button type="button" class="filter-btn" data-m2-mode="pointer" aria-pressed="${L.m2Mode === "pointer"}">Kirim pointer (*Task)</button>
              </div>
              <button type="button" class="btn btn-primary" id="m2-mutate-btn">Jalankan Rename("Rilis v1")</button>
              <button type="button" class="btn" id="m2-reset-btn">Reset struct</button>
            </div>
            <div class="lab-output lab-output-prose ${L.m2Mode === "pointer" ? "lab-state-ok" : "lab-state-warn"}" id="m2-mem-output"></div>
            <div>
              <p class="field-label">Uji payload JSON PATCH ke struct Go</p>
              <div class="preset-row">
                <button type="button" class="filter-btn" data-m2-patch="omit" aria-pressed="${L.m2PatchPreset === "omit"}">{}</button>
                <button type="button" class="filter-btn" data-m2-patch="empty" aria-pressed="${L.m2PatchPreset === "empty"}">{"title": ""}</button>
                <button type="button" class="filter-btn" data-m2-patch="filled" aria-pressed="${L.m2PatchPreset === "filled"}">{"title": "Fix bug"}</button>
              </div>
            </div>
            <div class="lab-output lab-output-prose" id="m2-patch-output"></div>
          </div>
        `;
      }

      if (t === "m3_slice_map") {
        return `
          <div class="lab-panel">
            <p class="lab-intro">Tambahkan elemen ke slice untuk melihat kapan Go mengalokasikan ulang backing array, lalu uji perbedaan lookup map satu nilai vs dua nilai (<code>val, ok</code>).</p>
            <div class="lab-controls">
              <button type="button" class="btn btn-primary" id="m3-append-btn">append() item baru</button>
              <button type="button" class="btn" id="m3-reset-btn">Reset slice</button>
            </div>
            <div class="lab-output lab-output-prose" id="m3-slice-output"></div>
            <div class="lab-controls">
              <div class="lab-field">
                <label class="field-label" for="m3-map-select">Pilih key pada <code>scores := map[string]int{"budi": 0, "siti": 90}</code></label>
                <select id="m3-map-select" class="select-input">
                  <option value="budi" ${L.m3MapKey === "budi" ? "selected" : ""}>"budi" (ada, nilainya 0)</option>
                  <option value="siti" ${L.m3MapKey === "siti" ? "selected" : ""}>"siti" (ada, nilainya 90)</option>
                  <option value="andi" ${L.m3MapKey === "andi" ? "selected" : ""}>"andi" (tidak ada di map)</option>
                </select>
              </div>
            </div>
            <div class="lab-output" id="m3-map-output"></div>
          </div>
        `;
      }

      if (t === "m4_error") {
        return `
          <div class="lab-panel">
            <p class="lab-intro">Pilih skenario kegagalan di layer <code>store</code> untuk melacak bagaimana error dibungkus dengan <code>%w</code>, dicek dengan <code>errors.Is</code> atau <code>errors.As</code>, dan urutan eksekusi <code>defer</code> saat return.</p>
            <div class="lab-controls">
              <div class="lab-field">
                <label class="field-label" for="m4-scenario">Skenario error dari store</label>
                <select id="m4-scenario" class="select-input">
                  <option value="ok" ${L.m4Scenario === "ok" ? "selected" : ""}>nil (sukses)</option>
                  <option value="not_found" ${L.m4Scenario === "not_found" ? "selected" : ""}>ErrNotFound (sentinel error)</option>
                  <option value="validation" ${L.m4Scenario === "validation" ? "selected" : ""}>ValidationError (struct error)</option>
                  <option value="duplicate" ${L.m4Scenario === "duplicate" ? "selected" : ""}>ErrDuplicateEmail (unique constraint)</option>
                  <option value="timeout" ${L.m4Scenario === "timeout" ? "selected" : ""}>context.DeadlineExceeded</option>
                </select>
              </div>
            </div>
            <div id="m4-output"></div>
          </div>
        `;
      }

      if (t === "m5_interface") {
        const methods = [
          { key: "FindByID", sig: "FindByID(ctx, id) (Task, error)" },
          { key: "List", sig: "List(ctx) ([]Task, error)" },
          { key: "Create", sig: "Create(ctx, task) error" },
          { key: "Delete", sig: "Delete(ctx, id) error" }
        ];
        return `
          <div class="lab-panel">
            <p class="lab-intro">Aktifkan atau matikan method pada struct <code>MemoryTaskStore</code> untuk melihat interface consumer mana yang otomatis terpenuhi tanpa keyword <code>implements</code>.</p>
            <div class="check-grid" role="group" aria-label="Method pada MemoryTaskStore">
              ${methods.map((m) => `
                <label class="check-item">
                  <input type="checkbox" data-m5-method="${m.key}" ${L.m5Methods[m.key] ? "checked" : ""}>
                  <span><code>${m.sig}</code></span>
                </label>
              `).join("")}
            </div>
            <div class="lab-output lab-output-prose" id="m5-matrix-output"></div>
          </div>
        `;
      }

      if (t === "m6_router") {
        return `
          <div class="lab-panel">
            <p class="lab-intro">Uji pencocokan route <code>http.ServeMux</code> Go 1.22+. Coba kombinasi method dan path yang cocok, salah method (405), atau tidak ada (404).</p>
            <div class="preset-row">
              <button type="button" class="btn btn-compact" data-m6-preset="GET|/api/v1/tasks/42">GET /tasks/42</button>
              <button type="button" class="btn btn-compact" data-m6-preset="PUT|/api/v1/tasks/42">PUT /tasks/42 (405)</button>
              <button type="button" class="btn btn-compact" data-m6-preset="POST|/api/v1/tasks">POST /tasks</button>
              <button type="button" class="btn btn-compact" data-m6-preset="GET|/api/v1/tasks/42/comments">Path tak terdaftar (404)</button>
            </div>
            <div class="lab-controls">
              <div class="lab-field lab-field-narrow">
                <label class="field-label" for="m6-method">Method</label>
                <select id="m6-method" class="select-input">
                  ${["GET", "POST", "PATCH", "PUT", "DELETE"].map((m) => `<option value="${m}" ${L.m6Method === m ? "selected" : ""}>${m}</option>`).join("")}
                </select>
              </div>
              <div class="lab-field">
                <label class="field-label" for="m6-path">Request path</label>
                <input type="text" id="m6-path" class="text-input" value="${escapeHtml(L.m6Path)}" placeholder="/api/v1/tasks/42">
              </div>
              <button type="button" class="btn btn-primary" id="m6-test-btn">Uji Route</button>
            </div>
            <div id="m6-output"></div>
          </div>
        `;
      }

      if (t === "m7_json") {
        return `
          <div class="lab-panel">
            <p class="lab-intro">Sunting payload JSON di bawah atau pilih salah satu preset untuk melihat hasil <code>MaxBytesReader</code>, <code>DisallowUnknownFields</code>, dan validasi domain <code>CreateTaskInput</code>.</p>
            <div class="preset-row">
              <button type="button" class="btn btn-compact" data-m7-preset="valid">Payload valid</button>
              <button type="button" class="btn btn-compact" data-m7-preset="unknown">Field tak dikenal</button>
              <button type="button" class="btn btn-compact" data-m7-preset="empty_title">Title kosong</button>
              <button type="button" class="btn btn-compact" data-m7-preset="broken">JSON rusak</button>
              <button type="button" class="btn btn-compact" data-m7-preset="too_large">Body &gt; 1 MB</button>
            </div>
            <div>
              <label class="field-label" for="m7-body">Body JSON (POST /api/v1/tasks)</label>
              <textarea id="m7-body" class="code-textarea">${escapeHtml(L.m7Body)}</textarea>
            </div>
            <div class="lab-controls">
              <button type="button" class="btn btn-primary" id="m7-run-btn">${L.m7Loading ? "Memproses decode..." : "Decode & validasi"}</button>
            </div>
            <div id="m7-output"></div>
          </div>
        `;
      }

      if (t === "m8_middleware") {
        const mws = [
          { key: "recover", label: "Recoverer (tangkap panic)" },
          { key: "requestId", label: "RequestID (context value)" },
          { key: "logger", label: "Logger (slog JSON)" },
          { key: "auth", label: "AuthJWT (cek Bearer token)" },
          { key: "timeout", label: "Timeout (WithTimeout 2s)" }
        ];
        return `
          <div class="lab-panel">
            <p class="lab-intro">Nyalakan atau matikan middleware dalam urutan luar ke dalam, lalu jalankan skenario untuk melihat urutan eksekusi model bawang (inbound dan outbound).</p>
            <div class="check-grid" role="group" aria-label="Pilih middleware aktif">
              ${mws.map((m) => `
                <label class="check-item">
                  <input type="checkbox" data-m8-mw="${m.key}" ${L.m8Active[m.key] ? "checked" : ""}>
                  <span>${m.label}</span>
                </label>
              `).join("")}
            </div>
            <div class="lab-controls">
              <div class="lab-field">
                <label class="field-label" for="m8-scenario">Skenario request</label>
                <select id="m8-scenario" class="select-input">
                  <option value="valid" ${L.m8Scenario === "valid" ? "selected" : ""}>Request valid (200 OK)</option>
                  <option value="bad_token" ${L.m8Scenario === "bad_token" ? "selected" : ""}>Token JWT tidak valid (401)</option>
                  <option value="panic" ${L.m8Scenario === "panic" ? "selected" : ""}>Panic di dalam handler</option>
                  <option value="slow" ${L.m8Scenario === "slow" ? "selected" : ""}>Handler lambat 3500ms (&gt; timeout 2000ms)</option>
                </select>
              </div>
              <button type="button" class="btn btn-primary" id="m8-run-btn">Jalankan Trace</button>
            </div>
            <div id="m8-output"></div>
          </div>
        `;
      }

      if (t === "m9_shutdown") {
        return `
          <div class="lab-panel">
            <p class="lab-intro">Simulasikan sinyal <code>SIGTERM</code> saat masih ada request yang sedang diproses. Bandingkan durasi request dengan batas <code>ShutdownTimeout</code>.</p>
            <div class="lab-grid-2">
              <div class="range-wrap">
                <label class="field-label" for="m9-req-ms">Durasi request in-flight: <strong id="m9-req-val">${L.m9ReqMs} ms</strong></label>
                <input type="range" id="m9-req-ms" min="100" max="3000" step="100" value="${L.m9ReqMs}">
              </div>
              <div class="range-wrap">
                <label class="field-label" for="m9-timeout-ms">Batas ShutdownTimeout: <strong id="m9-timeout-val">${L.m9TimeoutMs} ms</strong></label>
                <input type="range" id="m9-timeout-ms" min="200" max="3000" step="100" value="${L.m9TimeoutMs}">
              </div>
            </div>
            <div class="lab-controls">
              <button type="button" class="btn btn-primary" id="m9-sigterm-btn">${L.m9Loading ? "Menguras koneksi..." : "Kirim SIGTERM"}</button>
            </div>
            <div id="m9-output"></div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr><th>Properti http.Server</th><th>Nilai contoh</th><th>Risiko jika dibiarkan 0</th></tr>
                </thead>
                <tbody>
                  <tr><td class="col-go">ReadHeaderTimeout</td><td>5 * time.Second</td><td>Rentan koneksi lambat menahan goroutine saat kirim header.</td></tr>
                  <tr><td class="col-go">ReadTimeout</td><td>10 * time.Second</td><td>Klien bisa mengirim body request sangat pelan tanpa putus.</td></tr>
                  <tr><td class="col-go">WriteTimeout</td><td>15 * time.Second</td><td>Respons ke klien lambat menggantung tanpa batas.</td></tr>
                  <tr><td class="col-go">IdleTimeout</td><td>60 * time.Second</td><td>Koneksi keep-alive menganggur menumpuk file descriptor.</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        `;
      }

      if (t === "m10_capstone") {
        return `
          <div class="lab-panel">
            <p class="lab-intro">Workbench REST API in-memory ini meniru handler Go Phase 1: validasi <code>DisallowUnknownFields</code>, header <code>X-Request-ID</code>, respons slice kosong <code>[]</code> (bukan <code>null</code>), structured log <code>slog</code>, dan suite <code>go test ./...</code>.</p>
            <div class="preset-row">
              <button type="button" class="btn btn-compact" data-m10-preset="list">GET /tasks</button>
              <button type="button" class="btn btn-compact" data-m10-preset="create">POST /tasks (valid)</button>
              <button type="button" class="btn btn-compact" data-m10-preset="patch">PATCH /tasks/tsk-102</button>
              <button type="button" class="btn btn-compact" data-m10-preset="delete">DELETE /tasks/tsk-101</button>
              <button type="button" class="btn btn-compact" data-m10-preset="missing">GET /tasks/unknown (404)</button>
            </div>
            <div class="lab-controls">
              <div class="lab-field lab-field-narrow">
                <label class="field-label" for="m10-method">Method</label>
                <select id="m10-method" class="select-input">
                  ${["GET", "POST", "PATCH", "DELETE"].map((m) => `<option value="${m}" ${L.m10Method === m ? "selected" : ""}>${m}</option>`).join("")}
                </select>
              </div>
              <div class="lab-field">
                <label class="field-label" for="m10-path">Path</label>
                <input type="text" id="m10-path" class="text-input" value="${escapeHtml(L.m10Path)}">
              </div>
            </div>
            <div>
              <label class="field-label" for="m10-body">Request JSON body (dipakai untuk POST / PATCH)</label>
              <textarea id="m10-body" class="code-textarea" style="min-height:110px;">${escapeHtml(L.m10Body)}</textarea>
            </div>
            <div class="lab-controls">
              <button type="button" class="btn btn-primary" id="m10-send-btn">Kirim Request</button>
              <button type="button" class="btn" id="m10-test-btn">Jalankan go test ./...</button>
              <button type="button" class="btn" id="m10-clear-btn">Kosongkan store</button>
              <button type="button" class="btn" id="m10-seed-btn">Isi ulang data awal</button>
            </div>
            <div id="m10-store-state"></div>
            <div id="m10-response-output"></div>
            <div id="m10-test-output"></div>
          </div>
        `;
      }

      return "";
    }

    function simulateTaskRequest(method, path, rawBody, tasksRef, nextIdVal) {
      const reqId = `req-${Math.random().toString(36).slice(2, 8)}`;
      const cleanPath = (path || "").trim();
      const baseHeaders = { "Content-Type": "application/json; charset=utf-8", "X-Request-ID": reqId };

      if (!cleanPath.startsWith("/")) {
        return {
          status: 400,
          headers: baseHeaders,
          body: { error: "invalid_path", message: "Path harus diawali tanda /" },
          log: { level: "WARN", msg: "request rejected", method, path: cleanPath, status: 400, request_id: reqId },
          nextId: nextIdVal
        };
      }

      if (cleanPath === "/api/v1/tasks") {
        if (method === "GET") {
          return {
            status: 200,
            headers: baseHeaders,
            body: tasksRef.slice(),
            log: { level: "INFO", msg: "http request", method, path: cleanPath, status: 200, count: tasksRef.length, request_id: reqId },
            nextId: nextIdVal
          };
        }
        if (method === "POST") {
          let parsed;
          try {
            parsed = JSON.parse(rawBody);
          } catch (e) {
            return {
              status: 400,
              headers: baseHeaders,
              body: { error: "invalid_json", message: "Sintaks JSON tidak valid." },
              log: { level: "WARN", msg: "decode failed", method, path: cleanPath, status: 400, request_id: reqId },
              nextId: nextIdVal
            };
          }
          if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            return {
              status: 400,
              headers: baseHeaders,
              body: { error: "invalid_json", message: "Body harus berupa objek JSON tunggal." },
              log: { level: "WARN", msg: "decode failed", method, path: cleanPath, status: 400, request_id: reqId },
              nextId: nextIdVal
            };
          }
          const unknownKeys = Object.keys(parsed).filter((k) => k !== "title" && k !== "done");
          if (unknownKeys.length > 0) {
            return {
              status: 400,
              headers: baseHeaders,
              body: { error: "unknown_field", message: `Field tidak dikenal: ${unknownKeys.join(", ")}` },
              log: { level: "WARN", msg: "unknown field", method, path: cleanPath, status: 400, request_id: reqId },
              nextId: nextIdVal
            };
          }
          const title = typeof parsed.title === "string" ? parsed.title.trim() : "";
          if (title.length < 3) {
            return {
              status: 422,
              headers: baseHeaders,
              body: { error: "validation_failed", details: { title: "minimal 3 karakter" } },
              log: { level: "WARN", msg: "validation failed", method, path: cleanPath, status: 422, request_id: reqId },
              nextId: nextIdVal
            };
          }
          const created = { id: `tsk-${nextIdVal}`, title, done: Boolean(parsed.done) };
          tasksRef.push(created);
          return {
            status: 201,
            headers: baseHeaders,
            body: created,
            log: { level: "INFO", msg: "task created", method, path: cleanPath, status: 201, id: created.id, request_id: reqId },
            nextId: nextIdVal + 1
          };
        }
        return {
          status: 405,
          headers: { ...baseHeaders, Allow: "GET, POST" },
          body: { error: "method_not_allowed", message: `Method ${method} tidak didukung untuk ${cleanPath}` },
          log: { level: "WARN", msg: "method not allowed", method, path: cleanPath, status: 405, request_id: reqId },
          nextId: nextIdVal
        };
      }

      const mId = cleanPath.match(new RegExp("^/api/v1/tasks/([^/]+)$"));
      if (mId) {
        const id = mId[1];
        const idx = tasksRef.findIndex((t) => t.id === id);
        if (method === "GET") {
          if (idx === -1) {
            return {
              status: 404,
              headers: baseHeaders,
              body: { error: "not_found", message: `task ${id} tidak ditemukan` },
              log: { level: "WARN", msg: "not found", method, path: cleanPath, status: 404, request_id: reqId },
              nextId: nextIdVal
            };
          }
          return {
            status: 200,
            headers: baseHeaders,
            body: tasksRef[idx],
            log: { level: "INFO", msg: "http request", method, path: cleanPath, status: 200, request_id: reqId },
            nextId: nextIdVal
          };
        }
        if (method === "PATCH") {
          if (idx === -1) {
            return {
              status: 404,
              headers: baseHeaders,
              body: { error: "not_found", message: `task ${id} tidak ditemukan` },
              log: { level: "WARN", msg: "not found", method, path: cleanPath, status: 404, request_id: reqId },
              nextId: nextIdVal
            };
          }
          let parsed;
          try {
            parsed = JSON.parse(rawBody);
          } catch (e) {
            return {
              status: 400,
              headers: baseHeaders,
              body: { error: "invalid_json", message: "Sintaks JSON tidak valid." },
              log: { level: "WARN", msg: "decode failed", method, path: cleanPath, status: 400, request_id: reqId },
              nextId: nextIdVal
            };
          }
          const unknownKeys = Object.keys(parsed || {}).filter((k) => k !== "title" && k !== "done");
          if (unknownKeys.length > 0) {
            return {
              status: 400,
              headers: baseHeaders,
              body: { error: "unknown_field", message: `Field tidak dikenal: ${unknownKeys.join(", ")}` },
              log: { level: "WARN", msg: "unknown field", method, path: cleanPath, status: 400, request_id: reqId },
              nextId: nextIdVal
            };
          }
          if (Object.prototype.hasOwnProperty.call(parsed, "title")) {
            if (typeof parsed.title !== "string" || parsed.title.trim().length < 3) {
              return {
                status: 422,
                headers: baseHeaders,
                body: { error: "validation_failed", details: { title: "minimal 3 karakter" } },
                log: { level: "WARN", msg: "validation failed", method, path: cleanPath, status: 422, request_id: reqId },
                nextId: nextIdVal
              };
            }
            tasksRef[idx] = { ...tasksRef[idx], title: parsed.title.trim() };
          }
          if (Object.prototype.hasOwnProperty.call(parsed, "done")) {
            tasksRef[idx] = { ...tasksRef[idx], done: Boolean(parsed.done) };
          }
          return {
            status: 200,
            headers: baseHeaders,
            body: tasksRef[idx],
            log: { level: "INFO", msg: "task updated", method, path: cleanPath, status: 200, id, request_id: reqId },
            nextId: nextIdVal
          };
        }
        if (method === "DELETE") {
          if (idx === -1) {
            return {
              status: 404,
              headers: baseHeaders,
              body: { error: "not_found", message: `task ${id} tidak ditemukan` },
              log: { level: "WARN", msg: "not found", method, path: cleanPath, status: 404, request_id: reqId },
              nextId: nextIdVal
            };
          }
          tasksRef.splice(idx, 1);
          return {
            status: 204,
            headers: { "X-Request-ID": reqId },
            body: null,
            log: { level: "INFO", msg: "task deleted", method, path: cleanPath, status: 204, id, request_id: reqId },
            nextId: nextIdVal
          };
        }
        return {
          status: 405,
          headers: { ...baseHeaders, Allow: "GET, PATCH, DELETE" },
          body: { error: "method_not_allowed", message: `Method ${method} tidak didukung untuk ${cleanPath}` },
          log: { level: "WARN", msg: "method not allowed", method, path: cleanPath, status: 405, request_id: reqId },
          nextId: nextIdVal
        };
      }

      return {
        status: 404,
        headers: baseHeaders,
        body: { error: "route_not_found", message: `Route ${cleanPath} tidak ditemukan.` },
        log: { level: "WARN", msg: "route not found", method, path: cleanPath, status: 404, request_id: reqId },
        nextId: nextIdVal
      };
    }
