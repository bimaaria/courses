    const STORAGE_KEY = "go_ts_express_course_v1";

    const GO_KEYWORDS = new Set([
      "package", "import", "func", "return", "type", "struct", "interface",
      "var", "const", "if", "else", "for", "range", "switch", "case", "default",
      "defer", "go", "chan", "select", "map", "make", "new", "nil", "true", "false",
      "break", "continue", "err"
    ]);
    const TS_KEYWORDS = new Set([
      "import", "export", "from", "function", "return", "type", "interface",
      "class", "implements", "const", "let", "var", "if", "else", "for", "of",
      "in", "switch", "case", "default", "try", "catch", "finally", "throw",
      "new", "async", "await", "null", "undefined", "true", "false", "extends", "typeof"
    ]);
    const GO_TYPES = new Set([
      "string", "int", "int64", "float64", "bool", "error", "byte", "any",
      "Task", "TaskStore", "TaskReader", "TaskWriter", "TaskService", "TaskHandler",
      "MemoryTaskStore", "ValidationError", "AppError", "CreateTaskInput", "PatchTaskInput",
      "Server", "Handler", "HandlerFunc", "ServeMux", "ResponseWriter", "Request",
      "Context", "Logger", "Duration", "Decoder"
    ]);
    const TS_TYPES = new Set([
      "string", "number", "boolean", "void", "Promise", "Partial", "Record",
      "Request", "Response", "NextFunction", "Router", "Express", "Error",
      "Task", "TaskRepository", "TaskService", "CreateTaskDto", "PatchTaskDto", "AppError"
    ]);

    function escapeHtml(value) {
      return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    }

    function tokenizeLine(line, lang) {
      const kwSet = lang === "go" ? GO_KEYWORDS : TS_KEYWORDS;
      const typeSet = lang === "go" ? GO_TYPES : TS_TYPES;
      let i = 0;
      let out = "";
      while (i < line.length) {
        const ch = line[i];
        if (ch === '"' || ch === "'" || ch === "`") {
          const quote = ch;
          let j = i + 1;
          while (j < line.length) {
            if (line[j] === "\\" && quote !== "`") {
              j += 2;
              continue;
            }
            if (line[j] === quote) {
              j += 1;
              break;
            }
            j += 1;
          }
          out += `<span class="tok-str">${escapeHtml(line.slice(i, j))}</span>`;
          i = j;
          continue;
        }
        if (/[0-9]/.test(ch)) {
          let j = i + 1;
          while (j < line.length && /[0-9._]/.test(line[j])) j += 1;
          out += `<span class="tok-num">${escapeHtml(line.slice(i, j))}</span>`;
          i = j;
          continue;
        }
        if (/[A-Za-z_]/.test(ch)) {
          let j = i + 1;
          while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j += 1;
          const word = line.slice(i, j);
          if (kwSet.has(word) && !(word === "err" && lang === "go")) {
            out += `<span class="tok-kw">${escapeHtml(word)}</span>`;
          } else if (typeSet.has(word)) {
            out += `<span class="tok-type">${escapeHtml(word)}</span>`;
          } else if (line[j] === "(") {
            out += `<span class="tok-fn">${escapeHtml(word)}</span>`;
          } else {
            out += escapeHtml(word);
          }
          i = j;
          continue;
        }
        if (":={}[],.;()<>!&|*+-/?".includes(ch)) {
          out += `<span class="tok-op">${escapeHtml(ch)}</span>`;
          i += 1;
          continue;
        }
        out += escapeHtml(ch);
        i += 1;
      }
      return out;
    }

    function announce(message) {
      const el = document.getElementById("live-announcer");
      if (!el) return;
      el.textContent = "";
      requestAnimationFrame(() => {
        el.textContent = message;
      });
    }

    function safeLoadState() {
      const fallback = { completed: [], quizAnswers: {}, codeMode: "split" };
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return { state: fallback, available: true };
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") return { state: fallback, available: true };
        return {
          state: {
            completed: Array.isArray(parsed.completed) ? parsed.completed : [],
            quizAnswers: parsed.quizAnswers && typeof parsed.quizAnswers === "object" ? parsed.quizAnswers : {},
            codeMode: parsed.codeMode === "go" || parsed.codeMode === "ts" ? parsed.codeMode : "split"
          },
          available: true
        };
      } catch (e) {
        return { state: fallback, available: false };
      }
    }

    function safeSaveState(nextState) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
        return true;
      } catch (e) {
        return false;
      }
    }

    async function copyToClipboard(text, label) {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
        } else {
          const area = document.createElement("textarea");
          area.value = text;
          area.style.position = "fixed";
          area.style.opacity = "0";
          document.body.appendChild(area);
          area.focus();
          area.select();
          document.execCommand("copy");
          document.body.removeChild(area);
        }
        announce(`Kode ${label} disalin ke clipboard.`);
        return true;
      } catch (e) {
        announce(`Gagal menyalin kode ${label}.`);
        return false;
      }
    }
