    const MODULES = [
      {
        id: "modul-01",
        num: "01",
        title: "Project Layout, go.mod & Visibility",
        tsPair: "package.json / export / src/",
        goPair: "go.mod / huruf kapital / internal/",
        summary: "Mengganti kebiasaan import file relatif dan export eksplisit di Node.js dengan sistem module berbasis package dan aturan huruf kapital di Go.",
        searchTerms: "project layout go.mod module package internal cmd export import visibility kapital",
        prose: [
          "Di TypeScript dan Express, satu file adalah satu module. Kamu menulis `export function createTask()` dan mengimpor path file seperti `../services/task.service`. Di Go, unit kompilasinya adalah folder (package), bukan file tunggal. Semua file `.go` dalam satu folder berbagi nama `package` yang sama dan bisa langsung saling memanggil tanpa statement `import`.",
          "Aturan visibilitas di Go juga tidak memakai kata kunci `export` atau `private`. Jika nama fungsi, struct, atau field diawali huruf kapital (`CreateTask`, `ID`), simbol itu diekspor dan bisa diakses package lain. Jika huruf kecil (`createTask`, `store`), simbol itu hanya terlihat di dalam package tersebut.",
          "Untuk struktur REST API, Go punya direktori khusus bernama `internal/`. Compiler Go menolak import ke package di dalam `internal/` dari module eksternal. Ini membuat batas lapisan `handler`, `service`, dan `store` terjaga di level compiler, bukan sekadar kesepakatan tim."
        ],
        mappings: [
          { ts: "package.json + tsconfig.json", go: "go.mod + go.sum", note: "Satu file go.mod mendeklarasikan nama module dan versi Go minimal." },
          { ts: "export const / export class", go: "Huruf awal kapital (CreateTask)", note: "Tidak ada keyword export, public, atau private." },
          { ts: "import { x } from '../utils'", go: "import \"example.com/app/internal/store\"", note: "Import selalu menunjuk path package, bukan satu file." },
          { ts: "src/index.ts", go: "cmd/api/main.go", note: "Konvensi Go menempatkan entry point binary di bawah folder cmd/." },
          { ts: "node_modules/ (per proyek)", go: "Module cache global GOMODCACHE", note: "Dependensi terunduh sekali per versi dan di-hash di go.sum." }
        ],
        goFile: "internal/task/service.go",
        goCode: `package task

import "errors"

var ErrEmptyTitle = errors.New("title wajib diisi")

type Service struct {
	prefix string
}

func NewService(prefix string) *Service {
	return &Service{prefix: prefix}
}

func (s *Service) FormatTitle(raw string) (string, error) {
	if s.isBlank(raw) {
		return "", ErrEmptyTitle
	}
	return s.prefix + ": " + raw, nil
}

func (s *Service) isBlank(val string) bool {
	return len(val) == 0
}`,
        goNotes: {
          1: "Semua file dalam folder internal/task harus memakai nama package yang sama: task.",
          5: "ErrEmptyTitle diawali huruf besar sehingga handler di package lain dapat mengeceknya dengan errors.Is.",
          8: "Field prefix huruf kecil, artinya hanya method di dalam package task yang boleh membaca atau mengubahnya.",
          11: "Konvensi constructor di Go adalah fungsi New atau NewNamaTipe karena Go tidak memiliki keyword class atau constructor.",
          15: "FormatTitle diekspor (huruf besar) dan mengembalikan dua nilai: string hasil dan error.",
          22: "isBlank diawali huruf kecil sehingga menjadi helper privat di package task saja."
        },
        tsFile: "src/task/service.ts",
        tsCode: `export class EmptyTitleError extends Error {
  constructor() {
    super("title wajib diisi");
  }
}

export class TaskService {
  private readonly prefix: string;

  constructor(prefix: string) {
    this.prefix = prefix;
  }

  public formatTitle(raw: string): string {
    if (this.isBlank(raw)) {
      throw new EmptyTitleError();
    }
    return this.prefix + ": " + raw;
  }

  private isBlank(val: string): boolean {
    return val.length === 0;
  }
}`,
        tsNotes: {
          1: "Di TS, error khusus umumnya dibuat sebagai subclass Error yang nanti ditangkap dengan instanceof.",
          8: "Visibilitas di TS dikendalikan oleh modifier private, protected, dan public di level class.",
          14: "Method hanya mengembalikan satu nilai string dan melempar exception saat validasi gagal.",
          21: "Helper privat disembunyikan lewat modifier private, bukan huruf kapital."
        },
        lab: { type: "m1_project" },
        quiz: [
          {
            question: "Kamu menulis `func parseToken(raw string) bool` di package `internal/auth`. Apa yang terjadi jika `cmd/api/main.go` mencoba memanggil `auth.parseToken(\"abc\")`?",
            options: [
              "Berhasil jika ditambahkan `export` di depan `func`.",
              "Gagal compile karena `parseToken` diawali huruf kecil sehingga tidak diekspor dari package `auth`.",
              "Berhasil pada runtime tetapi menghasilkan warning linter."
            ],
            correct: 1,
            explanation: "Go tidak memiliki keyword export. Identifier berawalan huruf kecil hanya terlihat di dalam package tempat ia didefinisikan."
          },
          {
            question: "Apa peran utama folder `internal/` pada proyek REST API Go?",
            options: [
              "Menyimpan file konfigurasi environment dan kredensial produksi.",
              "Memastikan compiler melarang module eksternal mengimpor package di dalamnya.",
              "Menandai file yang akan dijalankan otomatis sebelum `main()`."
            ],
            correct: 1,
            explanation: "Aturan compiler Go memblokir import ke package di bawah `internal/` dari luar parent module-nya, sehingga kontrak internal API tetap terlindungi."
          }
        ]
      },
      {
        id: "modul-02",
        num: "02",
        title: "Structs, Zero Values & Pointers",
        tsPair: "interface / undefined / object ref",
        goPair: "struct / zero value / *T",
        summary: "Memahami mengapa Go tidak punya undefined, bagaimana struct disalin berdasarkan nilai, dan kapan pointer benar-benar diperlukan pada payload JSON PATCH.",
        searchTerms: "struct pointer zero value nil undefined patch json omitempty value copy reference",
        prose: [
          "Di TypeScript, semua objek dikirim berdasarkan referensi. Saat kamu menulis `const copy = user; copy.name = 'Budi'`, variabel `user.name` ikut berubah. Di Go, struct bersifat value type. Mengirim `user` ke fungsi akan menyalin seluruh struct. Jika fungsi memang perlu mengubah struct asli (atau struct sangat besar), kamu mengirim pointer `*User` memakai `&user`.",
          "Go tidak mengenal `undefined`. Setiap tipe punya zero value yang langsung aman dipakai: `string` mulai dari `\"\"`, `int` dari `0`, `bool` dari `false`, dan pointer/slice/map/error dari `nil`. Itu sebabnya saat menerima JSON `PATCH`, field `Title string` tidak bisa membedakan apakah klien tidak mengirim `title` atau sengaja mengirim `\"title\": \"\"`.",
          "Solusi idiomatisnya adalah memakai pointer pada DTO patch: `Title *string`. Jika `nil`, artinya field tidak dikirim oleh klien. Jika non-nil, `*input.Title` adalah nilai barunya (meski string kosong)."
        ],
        mappings: [
          { ts: "interface User { id: string; name?: string }", go: "type User struct { ID string; Name *string }", note: "Struct ada saat runtime dan menyimpan layout memori langsung." },
          { ts: "const a = obj (referensi objek)", go: "a := obj (salinan nilai)", note: "Gunakan &obj dan *T saat butuh berbagi atau memutasi data asli." },
          { ts: "obj.title === undefined", go: "input.Title == nil", note: "Hanya pointer yang bisa membedakan tidak dikirim vs zero value." },
          { ts: "JSON field camelCase manual", go: "Struct tag `json:\"created_at,omitempty\"`", note: "Tag dibaca oleh package encoding/json saat marshal/unmarshal." }
        ],
        goFile: "internal/task/dto.go",
        goCode: `package task

type Task struct {
	ID    string ` + "`json:\"id\"`" + `
	Title string ` + "`json:\"title\"`" + `
	Done  bool   ` + "`json:\"done\"`" + `
}

type PatchTaskInput struct {
	Title *string ` + "`json:\"title\"`" + `
	Done  *bool   ` + "`json:\"done\"`" + `
}

func ApplyPatch(t *Task, in PatchTaskInput) {
	if in.Title != nil {
		t.Title = *in.Title
	}
	if in.Done != nil {
		t.Done = *in.Done
	}
}`,
        goNotes: {
          4: "Struct tag `json:\"id\"` memetakan field ID yang diekspor ke kunci JSON huruf kecil.",
          10: "Tipe *string memungkinkan Go membedakan key yang absen (nil) dari string kosong (\"\").",
          14: "Parameter t bertipe *Task agar mutasi field langsung mengenai struct milik pemanggil.",
          16: "Operator * melakukan dereference untuk mengambil nilai string dari alamat memori pointer."
        },
        tsFile: "src/task/dto.ts",
        tsCode: `export interface Task {
  id: string;
  title: string;
  done: boolean;
}

export interface PatchTaskInput {
  title?: string;
  done?: boolean;
}

export function applyPatch(t: Task, inData: PatchTaskInput): void {
  if (inData.title !== undefined) {
    t.title = inData.title;
  }
  if (inData.done !== undefined) {
    t.done = inData.done;
  }
}`,
        tsNotes: {
          1: "Interface TypeScript hilang saat compile ke JavaScript, tidak memiliki tag serialisasi bawaan.",
          8: "Tanda tanya ? di TS otomatis mengizinkan nilai undefined untuk menandakan field absen.",
          12: "Parameter t di JS/TS selalu berupa referensi ke objek asli tanpa sintaks pointer."
        },
        lab: { type: "m2_pointer" },
        quiz: [
          {
            question: "Jika kamu mendefinisikan `type PatchInput struct { Title string }` lalu klien mengirim JSON `{}`, apa isi `input.Title`?",
            options: [
              "`undefined`",
              "`\"\"` (string kosong, sehingga tidak bisa dibedakan dari `{\"title\":\"\"}`)",
              "`nil`"
            ],
            correct: 1,
            explanation: "Zero value tipe `string` di Go selalu `\"\"`. Untuk membedakan absen vs string kosong pada PATCH, gunakan `*string`."
          },
          {
            question: "Apa yang terjadi saat method memiliki value receiver `func (t Task) MarkDone()` lalu mengubah `t.Done = true`?",
            options: [
              "Struct asli di pemanggil ikut berubah menjadi `true`.",
              "Compiler menolak mutasi field pada value receiver.",
              "Hanya salinan lokal `t` yang berubah; struct asli di pemanggil tetap `false`."
            ],
            correct: 2,
            explanation: "Value receiver menerima salinan struct. Gunakan pointer receiver `func (t *Task) MarkDone()` agar perubahan tersimpan pada struct asli."
          }
        ]
      },
      {
        id: "modul-03",
        num: "03",
        title: "Slices, Maps & Loops",
        tsPair: "Array / Record / Map / .map .filter",
        goPair: "slice (len, cap) / map[K]V / for range",
        summary: "Menguasai struktur koleksi harian Go, cara kerja backing array pada slice, pengecekan key map dua nilai, dan mengapa Go cukup dengan satu keyword loop.",
        searchTerms: "slice map len cap append range loop array record make ok",
        prose: [
          "Di JS/TS kamu punya `Array`, `Object`/`Record`, dan `Map`, ditambah method chain seperti `.map()`, `.filter()`, dan `.reduce()`. Di Go, koleksi dinamis utamanya adalah slice (`[]Task`) dan hash map (`map[string]Task`). Go sengaja memilih loop `for ... range` yang eksplisit dibanding banyak helper rantai agar alokasi memori mudah terlihat.",
          "Sebuah slice menyimpan tiga hal kecil: pointer ke backing array, panjang (`len`), dan kapasitas (`cap`). Saat `append` melebihi `cap`, Go mengalokasikan backing array baru dengan kapasitas lebih besar lalu menyalin elemennya. Untuk endpoint list yang jumlah itemnya sudah diketahui (misal hasil query DB 50 baris), `make([]Task, 0, len(rows))` mencegah realokasi berulang.",
          "Saat membaca map dengan `t := m[id]`, jika `id` tidak ada, Go tidak melempar error dan tidak mengembalikan `undefined`: ia mengembalikan zero value `Task{}`. Selalu gunakan bentuk dua nilai `t, ok := m[id]` untuk memastikan key benar-benar ada."
        ],
        mappings: [
          { ts: "const items: Task[] = []", go: "items := make([]Task, 0, 10)", note: "Pre-alokasi kapasitas 10 mengurangi realokasi slice saat append." },
          { ts: "items.push(task)", go: "items = append(items, task)", note: "Wajib menampung hasil kembalian append ke variabel slice." },
          { ts: "const item = map.get(id)", go: "item, ok := m[id]", note: "ok bernilai false jika key belum pernah disimpan." },
          { ts: "for (const [k, v] of map)", go: "for k, v := range m", note: "Urutan iterasi map di Go sengaja diacak setiap eksekusi." },
          { ts: "items.filter(...).map(...)", go: "for _, item := range items { if ... }", note: "Loop eksplisit menjaga alokasi memori tetap satu kali." }
        ],
        goFile: "internal/task/memory_store.go",
        goCode: `package task

type MemoryStore struct {
	items map[string]Task
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{items: make(map[string]Task)}
}

func (s *MemoryStore) ListActive(limit int) []Task {
	out := make([]Task, 0, limit)
	for _, item := range s.items {
		if !item.Done {
			out = append(out, item)
		}
		if limit > 0 && len(out) >= limit {
			break
		}
	}
	return out
}

func (s *MemoryStore) FindByID(id string) (Task, bool) {
	item, ok := s.items[id]
	return item, ok
}`,
        goNotes: {
          8: "Map nil tidak boleh ditulis (menyebabkan panic). Inisialisasi dengan make(map[string]Task) di constructor.",
          12: "make([]Task, 0, limit) membuat slice kosong (len 0) dengan backing array siap menampung hingga limit elemen.",
          13: "Underscore _ membuang key map karena hanya value item yang dipakai.",
          15: "append dapat memindahkan backing array saat penuh, sehingga hasilnya wajib di-assign ulang ke out.",
          25: "Pola comma-ok membedakan data yang memang kosong dengan key yang tidak ada di map."
        },
        tsFile: "src/task/memory-store.ts",
        tsCode: `export class MemoryStore {
  private items = new Map<string, Task>();

  listActive(limit: number): Task[] {
    const out: Task[] = [];
    for (const item of this.items.values()) {
      if (!item.done) {
        out.push(item);
      }
      if (limit > 0 && out.length >= limit) {
        break;
      }
    }
    return out;
  }

  findById(id: string): Task | undefined {
    return this.items.get(id);
  }
}`,
        tsNotes: {
          2: "Map di JavaScript mempertahankan urutan insert, berbeda dari map di Go yang iterasinya acak.",
          17: "Di TypeScript, ketiadaan key ditandai union return type Task | undefined."
        },
        lab: { type: "m3_slice_map" },
        quiz: [
          {
            question: "Apa yang terjadi jika kamu menulis `var counts map[string]int` lalu langsung menjalankan `counts[\"api\"] = 1`?",
            options: [
              "Go otomatis menginisialisasi map lalu menyimpan nilai 1.",
              "Runtime panic karena menulis ke nil map.",
              "Baris tersebut diabaikan secara diam-diam."
            ],
            correct: 1,
            explanation: "Zero value map adalah `nil`. Membaca dari nil map aman (mengembalikan zero value), tetapi menulis ke nil map selalu panic. Inisialisasi dengan `make(map[string]int)`."
          },
          {
            question: "Jika `scores := map[string]int{\"budi\": 0}`, mengapa pengecekan `if scores[\"andi\"] == 0` rawan bug?",
            options: [
              "Karena nilai 0 dianggap error oleh compiler.",
              "Karena key `\"andi\"` tidak ada dan juga mengembalikan `0`, sama seperti `\"budi\"`.",
              "Karena key map harus bertipe integer."
            ],
            correct: 1,
            explanation: "Gunakan pola `val, ok := scores[name]`. Untuk `\"budi\"`, `ok` bernilai `true`; untuk `\"andi\"`, `ok` bernilai `false`."
          }
        ]
      },
      {
        id: "modul-04",
        num: "04",
        title: "Error Handling, Wrapping & defer",
        tsPair: "try / catch / throw / finally",
        goPair: "if err != nil / %w / errors.Is / defer",
        summary: "Mengubah refleks throw exception ke error sebagai nilai biasa yang dibungkus lintas layer dan dibersihkan secara pasti dengan defer.",
        searchTerms: "error wrapping fmt.Errorf errors.Is errors.As defer try catch finally throw",
        prose: [
          "Di Express, error sering dilempar dengan `throw` dari repository atau service, melompat ke middleware `app.use((err, req, res, next) => ...)`. Di Go, error adalah return value biasa bertipe interface `error`. Fungsi yang bisa gagal mengembalikan `(result, error)`, dan pemanggil wajib langsung menanganinya dengan `if err != nil`.",
          "Supaya konteks kegagalan tidak hilang saat error naik dari `store` ke `service` lalu `handler`, bungkus error memakai `fmt.Errorf(\"find task %s: %w\", id, err)`. Kata kerja `%w` mempertahankan rantai error asli agar handler tetap bisa memeriksa akar masalah dengan `errors.Is(err, ErrNotFound)` atau mengambil detail struct error lewat `errors.As`.",
          "Untuk tugas pembersihan seperti menutup koneksi DB, `resp.Body.Close()`, atau membuka kunci mutex (pengganti `finally`), Go menyediakan keyword `defer`. Semua perintah `defer` dieksekusi tepat sebelum fungsi selesai, dalam urutan LIFO (yang terakhir didaftarkan jalan paling dulu)."
        ],
        mappings: [
          { ts: "throw new NotFoundError()", go: "return Task{}, ErrNotFound", note: "Error menjadi nilai yang eksplisit di signature fungsi." },
          { ts: "try { ... } catch (err) { ... }", go: "val, err := fn(); if err != nil { ... }", note: "Alur gagal terlihat lurus tanpa lompatan stack tersembunyi." },
          { ts: "err instanceof ValidationError", go: "errors.As(err, &valErr)", note: "Berfungsi meski error sudah dibungkus beberapa kali dengan %w." },
          { ts: "finally { file.close() }", go: "defer file.Close()", note: "Ditaruh tepat setelah resource berhasil dibuka dan dicek err-nya." }
        ],
        goFile: "internal/task/service_err.go",
        goCode: `package task

import (
	"errors"
	"fmt"
)

var ErrNotFound = errors.New("task tidak ditemukan")

type ValidationError struct {
	Field   string
	Message string
}

func (e *ValidationError) Error() string {
	return fmt.Sprintf("%s: %s", e.Field, e.Message)
}

func (s *Service) GetTask(id string) (Task, error) {
	if id == "" {
		return Task{}, &ValidationError{Field: "id", Message: "kosong"}
	}
	t, err := s.store.FindByID(id)
	if err != nil {
		return Task{}, fmt.Errorf("get task %s: %w", id, err)
	}
	return t, nil
}`,
        goNotes: {
          8: "Sentinel error dipakai untuk kegagalan yang dicocokkan dengan identitas, misalnya ErrNotFound.",
          15: "Tipe apa pun yang punya method Error() string otomatis memenuhi interface error bawaan Go.",
          21: "Error validasi dikirim sebagai struct agar handler dapat membaca nama field dan pesan terstruktur.",
          25: "Verb %w membungkus error asli supaya errors.Is dan errors.As di layer handler tetap mengenali akar error."
        },
        tsFile: "src/task/service-err.ts",
        tsCode: `export class NotFoundError extends Error {
  constructor() {
    super("task tidak ditemukan");
  }
}

export class ValidationError extends Error {
  constructor(public field: string, message: string) {
    super(message);
  }
}

export async function getTask(id: string): Promise<Task> {
  if (!id) {
    throw new ValidationError("id", "kosong");
  }
  const task = await store.findById(id);
  if (!task) {
    throw new NotFoundError();
  }
  return task;
}`,
        tsNotes: {
          1: "Di TS, tipe error biasanya memanfaatkan pewarisan class dari Error.",
          13: "Signature Promise<Task> tidak memberi tahu pemanggil error apa saja yang bisa dilempar.",
          15: "throw memutus eksekusi dan melompat ke catch terdekat atau Express error middleware."
        },
        lab: { type: "m4_error" },
        quiz: [
          {
            question: "Apa perbedaan utama `fmt.Errorf(\"load: %w\", err)` dibanding `fmt.Errorf(\"load: %v\", err)`?",
            options: [
              "`%w` hanya mencetak pesan pendek tanpa stack trace.",
              "`%w` menyimpan error asli di dalam rantai wrap agar `errors.Is` dan `errors.As` tetap bisa mengenalinya.",
              "`%v` lebih lambat karena menggunakan reflection pada setiap string."
            ],
            correct: 1,
            explanation: "Verb `%v` hanya mengubah error menjadi teks sehingga identitas error asli hilang. Gunakan `%w` saat caller perlu memeriksa tipe atau sentinel error."
          },
          {
            question: "Jika di dalam satu fungsi kamu menulis `defer fmt.Print(\"A\")`, lalu `defer fmt.Print(\"B\")`, lalu `defer fmt.Print(\"C\")`, apa urutan output saat fungsi return?",
            options: [
              "A, B, C",
              "C, B, A (LIFO)",
              "Acak tergantung scheduler Go"
            ],
            correct: 1,
            explanation: "Go menumpuk panggilan `defer` seperti stack (Last-In, First-Out). Ini berguna agar resource yang dibuka paling akhir ditutup paling awal."
          }
        ]
      },
      {
        id: "modul-05",
        num: "05",
        title: "Implicit Interfaces & Dependency Injection",
        tsPair: "class implements Repo / DI Container",
        goPair: "implicit interface / constructor wiring",
        summary: "Menerapkan dependency injection ringan tanpa decorator atau container, dengan interface kecil yang diletakkan di sisi consumer.",
        searchTerms: "interface implicit dependency injection mock test constructor composition",
        prose: [
          "TypeScript memakai structural typing untuk type checking, tetapi pada OOP backend (seperti NestJS atau class Express), developer terbiasa menulis `class PgTaskRepo implements TaskRepository`. Di Go, interface selalu bersifat implisit: tidak ada keyword `implements`. Selama suatu struct punya semua method dengan signature yang cocok, struct itu otomatis memenuhi interface.",
          "Prinsip terbaik di Go adalah: definisikan interface kecil di sisi consumer (misal `TaskService`), bukan di package implementasi (`postgres`). Jika `TaskService` hanya butuh `FindByID` dan `Create`, cukup tulis interface dua method di package `task`. Ini membuat mock unit test sangat pendek.",
          "Untuk merakit dependensi (wiring), Go umumnya tidak memakai reflection DI container. Cukup rakit eksplisit di `cmd/api/main.go`: buat `store`, masukkan ke `NewService(store)`, lalu masukkan `service` ke `NewHandler(service)`. Alur dependensi terbaca jelas dalam satu file."
        ],
        mappings: [
          { ts: "class PgRepo implements TaskRepo", go: "Cukup buat method yang signature-nya sama", note: "Tidak ada keyword implements; dicek oleh compiler saat dipakai." },
          { ts: "interface Repository besar (10+ method)", go: "Interface kecil 1 sampai 3 method di consumer", note: "Accept interfaces, return concrete structs." },
          { ts: "Reflective DI container / @Injectable()", go: "Manual wiring di cmd/api/main.go", note: "Transparan, cepat di-compile, dan langsung gagal jika ada wiring kurang." }
        ],
        goFile: "internal/task/deps.go",
        goCode: `package task

import "context"

type TaskReader interface {
	FindByID(ctx context.Context, id string) (Task, error)
}

type TaskWriter interface {
	Create(ctx context.Context, t Task) error
}

type TaskService struct {
	reader TaskReader
	writer TaskWriter
}

func NewTaskService(r TaskReader, w TaskWriter) *TaskService {
	return &TaskService{reader: r, writer: w}
}

func (s *TaskService) Get(ctx context.Context, id string) (Task, error) {
	return s.reader.FindByID(ctx, id)
}`,
        goNotes: {
          5: "TaskReader cukup berisi 1 method. Struct mana pun yang punya FindByID cocok otomatis.",
          9: "Memisahkan Reader dan Writer membuat test fungsi baca tidak perlu membuat stub Create.",
          18: "Parameter constructor menerima interface kecil, sehingga production dan unit test memakai wiring yang sama."
        },
        tsFile: "src/task/deps.ts",
        tsCode: `export interface TaskRepository {
  findById(id: string): Promise<Task | null>;
  create(task: Task): Promise<void>;
  list(): Promise<Task[]>;
  delete(id: string): Promise<void>;
}

export class TaskService {
  constructor(private readonly repo: TaskRepository) {}

  get(id: string): Promise<Task | null> {
    return this.repo.findById(id);
  }
}`,
        tsNotes: {
          1: "Pada gaya Express/TS, repository interface sering disatukan besar lalu wajib diimplementasi semua oleh mock.",
          9: "Constructor parameter shorthand milik TypeScript setara dengan field struct + NewTaskService di Go."
        },
        lab: { type: "m5_interface" },
        quiz: [
          {
            question: "Di mana sebaiknya interface `TaskReader` didefinisikan menurut praktik terbaik Go?",
            options: [
              "Di package `postgres` bersama struct `PgStore`.",
              "Di package consumer (`task` service atau handler) yang benar-benar membutuhkan method tersebut.",
              "Di satu file global `interfaces/all.go` untuk seluruh aplikasi."
            ],
            correct: 1,
            explanation: "Mendefinisikan interface di consumer mencegah dependency melingkar dan menjaga interface tetap ramping sesuai kebutuhan nyata."
          },
          {
            question: "Apa syarat agar struct `MemoryStore` memenuhi interface `TaskReader` di Go?",
            options: [
              "Menambahkan tag `implements:\"TaskReader\"` di struct.",
              "Mengimpor package `TaskReader` di `memory_store.go`.",
              "Memiliki semua method dengan nama, parameter, dan return type yang persis sama."
            ],
            correct: 2,
            explanation: "Interface Go bersifat implisit. Struct tidak perlu menyebut atau mengimpor nama interface yang ia penuhi."
          }
        ]
      }
    ];
