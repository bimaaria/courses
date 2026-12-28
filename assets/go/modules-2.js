    MODULES.push(
      {
        id: "modul-06",
        num: "06",
        title: "Routing Modern net/http Go 1.22+",
        tsPair: "express.Router() / req.params.id",
        goPair: "http.ServeMux / r.PathValue(\"id\")",
        summary: "Membangun routing REST API lengkap menggunakan standard library net/http sejak Go 1.22 tanpa ketergantungan framework eksternal.",
        searchTerms: "routing router net/http ServeMux PathValue method 404 405 express params",
        prose: [
          "Sebelum Go 1.22, banyak developer langsung memasang `chi`, `gin`, atau `echo` karena `http.ServeMux` bawaan tidak mendukung HTTP method matching dan path parameter. Sejak Go 1.22, `net/http` sudah mendukung pola seperti `\"GET /api/v1/tasks/{id}\"` secara native.",
          "Keuntungan besar lainnya adalah penanganan `405 Method Not Allowed` otomatis. Jika route terdaftar untuk `GET /api/v1/tasks/{id}` lalu klien mengirim `PUT /api/v1/tasks/123`, `ServeMux` otomatis membalas `405` lengkap dengan header `Allow`.",
          "Setiap handler di Go punya signature standar `func(w http.ResponseWriter, r *http.Request)`, mirip `(req, res)` di Express tetapi urutan parameternya terbalik (response writer dulu, baru request). Membaca path param cukup dengan `r.PathValue(\"id\")`."
        ],
        mappings: [
          { ts: "const router = express.Router()", go: "mux := http.NewServeMux()", note: "Tidak butuh framework untuk REST routing dasar sejak Go 1.22." },
          { ts: "router.get('/tasks/:id', handler)", go: "mux.HandleFunc(\"GET /tasks/{id}\", h)", note: "HTTP method ditulis langsung di depan pattern." },
          { ts: "req.params.id", go: "r.PathValue(\"id\")", note: "Mengembalikan string kosong jika wildcard tidak ada di pattern." },
          { ts: "req.query.status", go: "r.URL.Query().Get(\"status\")", note: "Mengambil query parameter pertama." },
          { ts: "res.status(200).json(data)", go: "writeJSON(w, http.StatusOK, data)", note: "Biasanya dibungkus helper 6 baris memakai json.NewEncoder(w)." }
        ],
        goFile: "internal/httpapi/routes.go",
        goCode: `package httpapi

import "net/http"

func NewRouter(h *TaskHandler) *http.ServeMux {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", h.Health)
	mux.HandleFunc("GET /api/v1/tasks", h.ListTasks)
	mux.HandleFunc("POST /api/v1/tasks", h.CreateTask)
	mux.HandleFunc("GET /api/v1/tasks/{id}", h.GetTask)
	mux.HandleFunc("PATCH /api/v1/tasks/{id}", h.PatchTask)
	mux.HandleFunc("DELETE /api/v1/tasks/{id}", h.DeleteTask)
	return mux
}

func (h *TaskHandler) GetTask(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	task, err := h.svc.Get(r.Context(), id)
	if err != nil {
		writeError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, task)
}`,
        goNotes: {
          6: "http.NewServeMux() sejak Go 1.22 mendukung pencocokan method HTTP, wildcard path, dan respons 405 otomatis.",
          10: "Wildcard {id} cocok dengan satu segmen path dan hanya aktif untuk method GET.",
          17: "r.PathValue(\"id\") menggantikan req.params.id di Express.",
          18: "Selalu teruskan r.Context() ke service agar pembatalan request dari klien ikut menghentikan kerja di bawahnya.",
          21: "Selalu tulis return setelah mengirim error response; Go tidak menghentikan fungsi secara otomatis."
        },
        tsFile: "src/http/routes.ts",
        tsCode: `import { Router, Request, Response, NextFunction } from "express";

export function createRouter(svc: TaskService): Router {
  const router = Router();
  router.get("/healthz", (_req, res) => res.json({ status: "ok" }));
  router.get("/api/v1/tasks", listTasks(svc));
  router.post("/api/v1/tasks", createTask(svc));
  router.get("/api/v1/tasks/:id", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = await svc.get(req.params.id);
      res.status(200).json(task);
    } catch (err) {
      next(err);
    }
  });
  return router;
}`,
        tsNotes: {
          8: "Express memakai sintaks :id dan meneruskan error async ke next(err).",
          11: "Di Express, res.json() otomatis mengatur Content-Type application/json dan menulis body."
        },
        lab: { type: "m6_router" },
        quiz: [
          {
            question: "Route `GET /api/v1/tasks/{id}` sudah didaftarkan di `http.ServeMux` Go 1.22+, dan belum ada route `PUT` pada path tersebut. Apa status HTTP jika klien mengirim `PUT /api/v1/tasks/42`?",
            options: [
              "404 Not Found",
              "405 Method Not Allowed beserta header Allow",
              "200 OK dengan body kosong"
            ],
            correct: 1,
            explanation: "Go 1.22+ ServeMux mengenali bahwa path cocok tetapi method berbeda, sehingga membalas 405 Method Not Allowed secara otomatis."
          },
          {
            question: "Mengapa baris `return` tepat setelah `writeError(w, err)` sangat penting di handler Go?",
            options: [
              "Supaya koneksi TCP segera diputus.",
              "Supaya eksekusi tidak lanjut ke `writeJSON(w, 200, task)` yang mengirim data ganda atau error log.",
              "Wajib oleh compiler agar fungsi lolos kompilasi."
            ],
            correct: 1,
            explanation: "Menulis ke `ResponseWriter` tidak menghentikan eksekusi fungsi. Tanpa `return`, handler akan tetap menjalankan baris berikutnya."
          }
        ]
      },
      {
        id: "modul-07",
        num: "07",
        title: "JSON Decoding, Validasi & Error Envelope",
        tsPair: "express.json() + Zod / class-validator",
        goPair: "MaxBytesReader + DisallowUnknownFields",
        summary: "Membaca body JSON dengan batas ukuran eksplisit, menolak field tak dikenal, dan mengembalikan format error konsisten seperti API produksi.",
        searchTerms: "json decode encode validation zod express.json MaxBytesReader DisallowUnknownFields 400 413 422",
        prose: [
          "Di Express, `app.use(express.json({ limit: '1mb' }))` langsung mem-parse body ke `req.body`, lalu biasanya divalidasi dengan Zod atau Joi. Di Go, kamu membaca `r.Body` secara eksplisit di helper decode agar kontrol ukuran payload, field asing, dan pesan error berada di satu tempat yang aman.",
          "Ada tiga perlindungan standar di helper `decodeJSON`: pertama, bungkus `r.Body` dengan `http.MaxBytesReader(w, r.Body, 1<<20)` (batas 1 MB) agar payload raksasa tidak menguras memori. Kedua, aktifkan `dec.DisallowUnknownFields()` supaya salah ketik nama field dari klien langsung ketahuan (mirip `.strict()` di Zod). Ketiga, pastikan tidak ada JSON kedua yang menempel di belakang body dengan mengecek `dec.Decode(&struct{}{})` mengembalikan `io.EOF`.",
          "Setelah decode sintaks JSON berhasil, pisahkan validasi aturan bisnis (misal `title` tidak boleh kosong atau terlalu panjang) ke method `Validate()`. Kegagalan parsing JSON menghasilkan `400 Bad Request`, body terlalu besar `413 Payload Too Large`, dan validasi domain menghasilkan `422 Unprocessable Entity` dengan format JSON envelope konsisten."
        ],
        mappings: [
          { ts: "express.json({ limit: '1mb' })", go: "http.MaxBytesReader(w, r.Body, 1<<20)", note: "Membatasi ukuran body yang dibaca sebelum di-parse." },
          { ts: "z.object({...}).strict()", go: "dec.DisallowUnknownFields()", note: "Menolak key JSON yang tidak ada di struct target." },
          { ts: "schema.safeParse(req.body)", go: "if err := in.Validate(); err != nil", note: "Validasi eksplisit tanpa magic, pesan error langsung bisa disesuaikan." },
          { ts: "res.set('Content-Type', 'application/json')", go: "w.Header().Set(\"Content-Type\", \"application/json\")", note: "Header wajib disetel sebelum memanggil w.WriteHeader(status)." }
        ],
        goFile: "internal/httpapi/json.go",
        goCode: `package httpapi

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"
)

func decodeJSON(w http.ResponseWriter, r *http.Request, dst any) error {
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()

	if err := dec.Decode(dst); err != nil {
		return err
	}
	if err := dec.Decode(&struct{}{}); !errors.Is(err, io.EOF) {
		return errors.New("body hanya boleh berisi satu objek JSON")
	}
	return nil
}

func writeJSON(w http.ResponseWriter, status int, data any) error {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	return json.NewEncoder(w).Encode(data)
}`,
        goNotes: {
          11: "1<<20 adalah 1.048.576 byte (1 MB). Lebih aman dibanding membaca seluruh r.Body tanpa batas.",
          13: "Menolak properti asing seperti {\"titel\":\"x\"} sehingga typo klien langsung mendapat error 400.",
          18: "Decode kedua memastikan tidak ada data JSON susulan setelah objek pertama selesai dibaca.",
          25: "Header Content-Type harus ditetapkan sebelum w.WriteHeader agar browser dan klien HTTP membacanya dengan benar."
        },
        tsFile: "src/http/validation.ts",
        tsCode: `import { z } from "zod";
import { Request, Response } from "express";

const createTaskSchema = z.object({
  title: z.string().trim().min(3).max(80),
  done: z.boolean().optional(),
}).strict();

export function createTask(req: Request, res: Response) {
  const parsed = createTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(422).json({
      error: "validation_failed",
      details: parsed.error.flatten().fieldErrors,
    });
  }
  return res.status(201).json(parsed.data);
}`,
        tsNotes: {
          7: ".strict() di Zod berfungsi sama seperti dec.DisallowUnknownFields() di encoding/json.",
          10: "Middleware express.json() sebelumnya sudah melakukan parsing ukuran dan sintaks JSON."
        },
        lab: { type: "m7_json" },
        quiz: [
          {
            question: "Apa yang terjadi jika kamu memanggil `w.WriteHeader(http.StatusCreated)` lebih dulu baru kemudian memanggil `w.Header().Set(\"Content-Type\", \"application/json\")`?",
            options: [
              "Header tetap terkirim normal karena di-buffer hingga fungsi selesai.",
              "Header `Content-Type` yang baru disetel diabaikan karena header HTTP sudah dikirim saat `WriteHeader` dipanggil.",
              "Compiler Go menolak urutan tersebut."
            ],
            correct: 1,
            explanation: "Selalu atur semua header respons sebelum memanggil `w.WriteHeader` atau menulis ke `w`."
          },
          {
            question: "Mengapa `http.MaxBytesReader` perlu dipasang sebelum `json.NewDecoder(r.Body)`?",
            options: [
              "Supaya parsing JSON menjadi lebih cepat 10 kali lipat.",
              "Supaya server tidak kehabisan memori jika klien mengirim payload JSON berukuran raksasa.",
              "Supaya `DisallowUnknownFields()` bisa bekerja."
            ],
            correct: 1,
            explanation: "Tanpa batas ukuran body, satu request berbahaya bisa mengirim ratusan megabyte data dan menghabiskan RAM server."
          }
        ]
      },
      {
        id: "modul-08",
        num: "08",
        title: "Middleware Chain & context.Context",
        tsPair: "app.use((req, res, next) => ...) / req.user",
        goPair: "func(http.Handler) http.Handler / context",
        summary: "Menulis middleware composable untuk panic recovery, request ID, logging, autentikasi, dan pembatalan timeout lewat context.Context.",
        searchTerms: "middleware chain context.Context WithTimeout requestID recover auth slog express next",
        prose: [
          "Di Express, middleware memiliki tiga argumen `(req, res, next)` dan kamu menempelkan data lintas layer langsung ke objek `req`, misalnya `req.userId = ...`. Di Go, pola standar middleware adalah fungsi pembungkus: `func(next http.Handler) http.Handler`. Karena setiap middleware menerima dan mengembalikan `http.Handler`, kamu bisa merangkainya layaknya lapisan bawang (onion model).",
          "Karena struct `http.Request` tidak boleh ditambah properti baru saat runtime, Go menggunakan `context.Context` untuk membawa nilai request-scoped seperti `requestID` atau `userID`, sekaligus sinyal pembatalan (`cancel`) dan batas waktu (`timeout`). Saat menambahkan value ke context, selalu buat tipe key privat (`type ctxKey string`) agar tidak bertabrakan dengan package lain.",
          "Middleware `recover` selalu dipasang paling luar agar panic tak terduga di handler mana pun tidak mematikan proses server, melainkan tercatat di log terstruktur `log/slog` dan membalas `500 Internal Server Error`."
        ],
        mappings: [
          { ts: "app.use(mw)", go: "handler = mw(handler)", note: "Middleware paling luar dijalankan paling awal saat masuk dan terakhir saat keluar." },
          { ts: "req.requestId = id", go: "ctx := context.WithValue(r.Context(), reqIDKey, id)", note: "Immutabel: menghasilkan salinan context baru untuk r.WithContext(ctx)." },
          { ts: "AbortController / timeout middleware", go: "context.WithTimeout(r.Context(), 2*time.Second)", note: "Harus selalu diikuti defer cancel() agar timer tidak bocor." },
          { ts: "try/catch error handler Express", go: "defer func() { if rec := recover(); rec != nil }", note: "Mencegah panic di satu goroutine meruntuhkan seluruh server HTTP." }
        ],
        goFile: "internal/httpapi/middleware.go",
        goCode: `package httpapi

import (
	"context"
	"net/http"
	"time"
)

type ctxKey string

const requestIDKey ctxKey = "request_id"

func withRequestID(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		id := r.Header.Get("X-Request-ID")
		if id == "" {
			id = generateID()
		}
		w.Header().Set("X-Request-ID", id)
		ctx := context.WithValue(r.Context(), requestIDKey, id)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

func withTimeout(d time.Duration, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), d)
		defer cancel()
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}`,
        goNotes: {
          9: "Memakai custom type ctxKey mencegah tabrakan key jika package pihak ketiga juga menyimpan \"request_id\".",
          14: "http.HandlerFunc mengadaptasi fungsi biasa menjadi tipe yang memenuhi interface http.Handler.",
          20: "r.WithContext(ctx) membuat shallow copy Request dengan context baru tanpa memutasi request asli.",
          27: "context.WithTimeout selalu mengembalikan fungsi cancel yang wajib dipanggil via defer."
        },
        tsFile: "src/http/middleware.ts",
        tsCode: `import { Request, Response, NextFunction } from "express";
import crypto from "node:crypto";

export function requestId(req: Request, res: Response, next: NextFunction) {
  const id = req.header("x-request-id") ?? crypto.randomUUID();
  res.setHeader("X-Request-ID", id);
  res.locals.requestId = id;
  next();
}

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction) {
  console.error({ requestId: res.locals.requestId, err: err.message });
  res.status(500).json({ error: "internal_error" });
}`,
        tsNotes: {
          7: "Di Express, metadata per request umumnya ditaruh di res.locals atau augmentasi tipe Request.",
          8: "Memanggil next() meneruskan eksekusi ke middleware atau handler berikutnya."
        },
        lab: { type: "m8_middleware" },
        quiz: [
          {
            question: "Mengapa key untuk `context.WithValue` sebaiknya bertipe custom privat (`type ctxKey string`), bukan string mentah `\"user\"`?",
            options: [
              "Compiler Go melarang string biasa pada `WithValue`.",
              "Agar tidak bertabrakan dengan package lain yang kebetulan juga memakai key string `\"user\"`.",
              "Supaya data di context otomatis terenkripsi."
            ],
            correct: 1,
            explanation: "Di Go, `ctxKey(\"user\") != \"user\"`. Tipe unexported menjamin hanya package tersebut yang bisa menulis dan membaca key itu."
          },
          {
            question: "Jika sebuah middleware `Recoverer` dipasang paling dalam (setelah `Logger` dan `Auth`), apa risikonya?",
            options: [
              "Panic yang terjadi di dalam `Logger` atau `Auth` tidak akan tertangkap oleh `Recoverer`.",
              "Tidak ada risiko, urutan middleware di Go tidak berpengaruh.",
              "Request ID menjadi tidak bisa dibaca handler."
            ],
            correct: 0,
            explanation: "Middleware bekerja seperti lapisan bawang. `Recoverer` harus berada paling luar supaya membungkus seluruh rantai middleware dan handler di dalamnya."
          }
        ]
      },
      {
        id: "modul-09",
        num: "09",
        title: "Layered Architecture, http.Server & Graceful Shutdown",
        tsPair: "app.listen(3000) / process.on('SIGTERM')",
        goPair: "http.Server timeouts / signal.NotifyContext",
        summary: "Mengganti http.ListenAndServe polos dengan konfigurasi timeout ketat, pemisahan layer bersih, dan penghentian server tanpa memutus request aktif.",
        searchTerms: "architecture http.Server graceful shutdown SIGTERM timeout ReadHeaderTimeout WriteTimeout IdleTimeout slog",
        prose: [
          "Pemula Go sering langsung menjalankan `http.ListenAndServe(\":8080\", mux)`. Masalahnya, fungsi pintas itu tidak memasang timeout sama sekali, sehingga koneksi lambat (slowloris) bisa menahan goroutine tanpa batas. Di produksi, selalu buat struct `http.Server` lengkap dengan `ReadHeaderTimeout`, `ReadTimeout`, `WriteTimeout`, dan `IdleTimeout`.",
          "Saat container Kubernetes atau Docker melakukan deploy ulang, sistem mengirim sinyal `SIGTERM`. Dengan `signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)`, server berhenti menerima koneksi baru dan memanggil `srv.Shutdown(shutdownCtx)` agar request yang sedang berjalan selesai dulu sebelum proses keluar dengan status 0.",
          "Arsitektur Phase 1 yang rapi tidak perlu banyak folder. Cukup pisahkan tanggung jawab menjadi tiga lapisan searah: `handler` (urusan HTTP/JSON), `service` (aturan bisnis), dan `store` (penyimpanan data), lalu rakit semuanya di `cmd/api/main.go` bersama logger JSON `log/slog`."
        ],
        mappings: [
          { ts: "app.listen(3000)", go: "srv := &http.Server{Addr: ..., ReadHeaderTimeout: ...}", note: "ListenAndServe default tidak punya proteksi timeout." },
          { ts: "process.on('SIGTERM', () => server.close())", go: "signal.NotifyContext + srv.Shutdown(ctx)", note: "Memberi tenggang waktu untuk menuntaskan request aktif." },
          { ts: "pino / winston JSON logger", go: "slog.New(slog.NewJSONHandler(os.Stdout, nil))", note: "Logger terstruktur sudah menjadi standard library sejak Go 1.21." },
          { ts: "process.env.PORT || 3000", go: "os.Getenv(\"PORT\") dengan fallback helper", note: "Validasi semua config saat startup sebelum membuka port." }
        ],
        goFile: "cmd/api/main.go",
        goCode: `package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
)

func main() {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	srv := &http.Server{
		Addr:              ":8080",
		Handler:           buildHandler(logger),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      15 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	go func() {
		logger.Info("server started", "addr", srv.Addr)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			logger.Error("server failed", "err", err)
			os.Exit(1)
		}
	}()

	<-ctx.Done()
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		logger.Error("shutdown failed", "err", err)
	}
}`,
        goNotes: {
          15: "log/slog bawaan Go mencetak log JSON siap di-index oleh tool monitoring.",
          19: "ReadHeaderTimeout mencegah serangan koneksi lambat yang menggantung saat mengirim header HTTP.",
          25: "signal.NotifyContext menangkap SIGINT (Ctrl+C) dan SIGTERM (deploy container) ke dalam satu context.",
          30: "http.ErrServerClosed adalah error normal saat Shutdown dipanggil, jadi jangan dianggap crash.",
          37: "Tenggang waktu 10 detik memberi kesempatan request in-flight selesai dengan rapi."
        },
        tsFile: "src/main.ts",
        tsCode: `import { createApp } from "./app";

const port = Number(process.env.PORT ?? 8080);
const server = createApp().listen(port, () => {
  console.log(JSON.stringify({ msg: "server started", port }));
});

function shutdown() {
  const timer = setTimeout(() => process.exit(1), 10_000);
  server.close(() => {
    clearTimeout(timer);
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);`,
        tsNotes: {
          4: "server.close() di Node menghentikan koneksi baru dan menunggu callback setelah koneksi aktif selesai.",
          9: "Di Node, kamu biasanya menulis timer manual untuk memaksa exit jika request menggantung terlalu lama."
        },
        lab: { type: "m9_shutdown" },
        quiz: [
          {
            question: "Saat `srv.Shutdown(shutdownCtx)` dipanggil, error apa yang dikembalikan oleh `srv.ListenAndServe()` yang sedang berjalan di goroutine?",
            options: [
              "`nil`",
              "`http.ErrServerClosed` (yang normal dan tidak perlu diperlakukan sebagai fatal crash)",
              "`context.Canceled`"
            ],
            correct: 1,
            explanation: "Selalu saring dengan `!errors.Is(err, http.ErrServerClosed)` supaya proses graceful shutdown tidak mencetak log error palsu."
          },
          {
            question: "Mengapa kita perlu memasang `ReadHeaderTimeout` di struct `http.Server`?",
            options: [
              "Supaya JSON response otomatis terkompresi.",
              "Agar klien yang mengirim header sangat lambat tidak menahan koneksi dan memori server tanpa batas.",
              "Karena Go menolak menjalankan server tanpa timeout sejak versi 1.22."
            ],
            correct: 1,
            explanation: "`http.ListenAndServe` default tidak memiliki timeout header maupun body, sehingga rentan terhadap koneksi lambat."
          }
        ]
      },
      {
        id: "modul-10",
        num: "10",
        title: "Capstone: Task REST API & httptest",
        tsPair: "Express + Jest / Supertest",
        goPair: "net/http + testing + httptest",
        summary: "Menggabungkan seluruh pola Phase 1 menjadi Task REST API lengkap yang diuji lewat table-driven tests memakai net/http/httptest.",
        searchTerms: "capstone rest api httptest table-driven test crud tasks post get patch delete slog",
        prose: [
          "Di proyek Express, kamu biasanya menguji endpoint dengan Jest dan Supertest. Di Go, library standar `testing` dan `net/http/httptest` sudah cukup untuk menguji seluruh handler HTTP tanpa membuka port jaringan sungguhan. `httptest.NewRequest` membangun request, dan `httptest.NewRecorder` menangkap status code, header, dan body JSON.",
          "Gaya test paling idiomatis di Go adalah table-driven test: semua skenario (payload valid, JSON rusak, title kosong, ID tidak ditemukan) ditaruh dalam satu slice struct `tests`, lalu dijalankan dalam loop memakai `t.Run(tc.name, ...)`. Menambah kasus uji baru cukup menambah satu baris struct.",
          "Pada lab capstone di bawah ini, coba langsung seluruh operasi CRUD Task REST API yang meniru perilaku kode Go Phase 1: mulai dari batas validasi, header `X-Request-ID`, log JSON `slog`, sampai menjalankan simulasi suite `go test ./...` terhadap handler in-memory."
        ],
        mappings: [
          { ts: "supertest(app).post('/tasks')", go: "httptest.NewRequest + httptest.NewRecorder", note: "Menguji router dan middleware langsung di memori tanpa binding port." },
          { ts: "test.each([...])('case', ...)", go: "for _, tc := range tests { t.Run(tc.name, ...) }", note: "Table-driven tests membuat cakupan edge case mudah dibaca." },
          { ts: "expect(res.status).toBe(201)", go: "if rec.Code != tc.wantStatus { t.Fatalf(...) }", note: "Assertion eksplisit dengan pesan kegagalan yang jelas." }
        ],
        goFile: "internal/httpapi/handler_test.go",
        goCode: `package httpapi

import (
	"bytes"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestCreateTask(t *testing.T) {
	tests := []struct {
		name       string
		body       string
		wantStatus int
	}{
		{"valid payload", ` + "`{\"title\":\"Belajar Go\"}`" + `, http.StatusCreated},
		{"empty title", ` + "`{\"title\":\"\"}`" + `, http.StatusUnprocessableEntity},
		{"unknown field", ` + "`{\"titel\":\"Salah\"}`" + `, http.StatusBadRequest},
	}

	router := newTestRouter()
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			req := httptest.NewRequest("POST", "/api/v1/tasks", bytes.NewBufferString(tc.body))
			rec := httptest.NewRecorder()
			router.ServeHTTP(rec, req)
			if rec.Code != tc.wantStatus {
				t.Fatalf("status = %d, ingin %d", rec.Code, tc.wantStatus)
			}
		})
	}
}`,
        goNotes: {
          11: "Semua kasus uji disimpan sebagai slice struct lokal di dalam fungsi test.",
          21: "Router produksi dapat langsung diuji memakai MemoryStore tanpa mock HTTP server.",
          24: "httptest.NewRequest dan NewRecorder tidak menyentuh port TCP sehingga test berjalan sangat cepat.",
          27: "t.Fatalf menghentikan sub-test saat ini jika status HTTP tidak sesuai harapan."
        },
        tsFile: "src/http/handler.test.ts",
        tsCode: `import request from "supertest";
import { createApp } from "../app";

describe("POST /api/v1/tasks", () => {
  const cases = [
    { name: "valid payload", body: { title: "Belajar Go" }, want: 201 },
    { name: "empty title", body: { title: "" }, want: 422 },
    { name: "unknown field", body: { titel: "Salah" }, want: 400 },
  ];

  test.each(cases)("$name", async ({ body, want }) => {
    const res = await request(createApp())
      .post("/api/v1/tasks")
      .send(body);
    expect(res.status).toBe(want);
  });
});`,
        tsNotes: {
          1: "Supertest di Node membuka server sementara secara internal untuk mengirim HTTP request nyata.",
          11: "test.each di Jest/Vitest adalah padanan terdekat dari table-driven test di Go."
        },
        lab: { type: "m10_capstone" },
        quiz: [
          {
            question: "Apa keuntungan utama menguji handler dengan `httptest.NewRecorder()` dibanding menyalakan `http.ListenAndServe` saat unit test?",
            options: [
              "Tidak ada konflik port TCP dan setiap test berjalan langsung di memori.",
              "Recorder otomatis membuat database PostgreSQL sementara.",
              "Recorder melewati semua middleware sehingga kode lebih pendek."
            ],
            correct: 0,
            explanation: "`httptest.NewRecorder()` memenuhi interface `http.ResponseWriter`, sehingga router dan seluruh middleware bisa diuji secara paralel tanpa membuka port jaringan."
          },
          {
            question: "Saat seluruh task dihapus lalu klien memanggil `GET /api/v1/tasks`, bentuk JSON apa yang lebih idiomatis dikembalikan Go?",
            options: [
              "`null` (dari slice nil)",
              "`[]` (array JSON kosong dari slice yang diinisialisasi `make([]Task, 0)`)",
              "`404 Not Found`"
            ],
            correct: 1,
            explanation: "Di Go, `var tasks []Task` (nil) di-marshal menjadi `null`, yang sering mematahkan klien frontend TS/JS saat memanggil `.map()`. Selalu inisialisasi slice respons dengan `make([]Task, 0)`."
          }
        ]
      }
    );
