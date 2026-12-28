      const mapJsxLines = [
        { k: 'padding', t: '<div className="p-4' },
        { k: 'decoration', t: '  rounded-xl bg-white shadow' },
        { k: 'spacing', t: '  flex items-center gap-3">' },
        { k: 'none', t: '  <img src={avatarUrl} className="w-12 h-12 rounded-full" />' },
        { k: 'flex', t: '  <div className="flex flex-col flex-1">' },
        { k: 'none', t: '    <span className="font-bold text-base">{name}</span>' },
        { k: 'none', t: '    <span className="text-sm text-gray-500">{role}</span>' },
        { k: 'none', t: '  </div>' },
        { k: 'none', t: '</div>' }
      ];

      const mapDartLines = [
        { k: 'none', t: 'Container(' },
        { k: 'padding', t: '  padding: const EdgeInsets.all(16),' },
        { k: 'decoration', t: '  decoration: BoxDecoration(' },
        { k: 'decoration', t: '    color: Colors.white,' },
        { k: 'decoration', t: '    borderRadius: BorderRadius.circular(12),' },
        { k: 'decoration', t: '    boxShadow: const [BoxShadow(color: Colors.black12, blurRadius: 8)],' },
        { k: 'decoration', t: '  ),' },
        { k: 'spacing', t: '  child: Row(spacing: 12, children: [' },
        { k: 'none', t: '    CircleAvatar(radius: 24, backgroundImage: NetworkImage(avatarUrl)),' },
        { k: 'flex', t: '    Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [' },
        { k: 'none', t: '      Text(name, style: const TextStyle(fontWeight: FontWeight.bold)),' },
        { k: 'none', t: '      Text(role, style: const TextStyle(color: Colors.grey)),' },
        { k: 'none', t: '    ])),' },
        { k: 'none', t: '  ]),' },
        { k: 'none', t: ')' }
      ];

      const mapExplanations = {
        padding: 'Kelas Tailwind p-4 berubah menjadi properti padding dengan EdgeInsets.all(16) di dalam Container atau widget Padding terpisah.',
        decoration: 'Rounded corner, warna latar, border, dan bayangan dikelompokkan ke satu objek BoxDecoration agar tidak bercampur dengan properti layout.',
        spacing: 'Properti gap-3 di flexbox sekarang tersedia langsung lewat parameter spacing: 12 pada Row maupun Column.',
        flex: 'Kelas flex-1 pada div diterjemahkan menjadi pembungkus Expanded agar Column mengambil sisa lebar Row tanpa memicu overflow.'
      };

      const mapBtns = Array.from(document.querySelectorAll('[data-map-key]'));
      const mapJsxEl = document.getElementById('map-jsx-code');
      const mapDartEl = document.getElementById('map-dart-code');
      const mapExpEl = document.getElementById('map-explanation');

      function renderCodeLines(container, lines, activeKey) {
        container.innerHTML = '';
        lines.forEach((line) => {
          const span = document.createElement('span');
          span.className = 'code-line' + (line.k === activeKey ? ' code-line-active' : '');
          span.textContent = line.t;
          container.appendChild(span);
        });
      }

      function renderMapper(key) {
        renderCodeLines(mapJsxEl, mapJsxLines, key);
        renderCodeLines(mapDartEl, mapDartLines, key);
        mapExpEl.textContent = mapExplanations[key];
        mapBtns.forEach((b) => {
          const active = b.getAttribute('data-map-key') === key;
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
          b.className = 'min-h-[44px] px-4 rounded-md border text-sm font-medium ' + (active ? 'control-active' : 'control-idle');
        });
      }

      mapBtns.forEach((btn) => {
        btn.addEventListener('click', () => renderMapper(btn.getAttribute('data-map-key')));
      });

      const lifeData = {
        init: {
          react: 'useEffect(() => {\n  initData();\n}, []);',
          detail: 'initState() dijalankan sekali ketika objek State pertama kali dipasang ke tree. Cocok untuk membuat TextEditingController atau memicu pemuatan awal.'
        },
        update: {
          react: 'useEffect(() => {\n  syncWithProps(id);\n}, [id]);',
          detail: 'didUpdateWidget() terpanggil saat parent rebuild dan mengirim konfigurasi widget baru. Bandingkan oldWidget.id dengan widget.id sebelum menjalankan aksi.'
        },
        dispose: {
          react: 'useEffect(() => {\n  return () => cleanup();\n}, []);',
          detail: 'dispose() dijalankan sebelum State dihapus dari memori. Wajib panggil .dispose() untuk controller, stream subscription, dan focus node agar tidak terjadi memory leak.'
        }
      };

      const lifeBtns = Array.from(document.querySelectorAll('[data-life-key]'));
      const lifeReactEl = document.getElementById('life-react');
      const lifeDetailEl = document.getElementById('life-detail');

      function renderLife(key) {
        lifeReactEl.textContent = lifeData[key].react;
        lifeDetailEl.textContent = lifeData[key].detail;
        lifeBtns.forEach((b) => {
          const active = b.getAttribute('data-life-key') === key;
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
          b.className = 'min-h-[44px] px-4 py-2.5 rounded-md border text-left text-sm font-medium ' + (active ? 'control-active' : 'control-idle');
        });
      }

      lifeBtns.forEach((btn) => {
        btn.addEventListener('click', () => renderLife(btn.getAttribute('data-life-key')));
      });

      let count = 0;
      let buildCount = 1;
      const counterValEl = document.getElementById('counter-value');
      const counterBuildsEl = document.getElementById('counter-builds');
      const counterCodeEl = document.getElementById('counter-code');

      function renderCounter() {
        counterValEl.textContent = String(count);
        counterBuildsEl.textContent = String(buildCount);
        counterCodeEl.textContent = 'class _CounterPageState extends State<CounterPage> {\n  int _count = ' + count + ';\n\n  void _increment() {\n    setState(() {\n      _count++;\n    });\n  }\n\n  @override\n  Widget build(BuildContext context) {\n    return Text(\'Count: $_count\');\n  }\n}';
      }

      document.getElementById('btn-count-dec').addEventListener('click', () => {
        count--;
        buildCount++;
        renderCounter();
      });
      document.getElementById('btn-count-inc').addEventListener('click', () => {
        count++;
        buildCount++;
        renderCounter();
      });
      document.getElementById('btn-count-reset').addEventListener('click', () => {
        count = 0;
        buildCount++;
        renderCounter();
      });

      let routeStack = ['/home'];
      const routerUrlEl = document.getElementById('router-url');
      const routerStackEl = document.getElementById('router-stack');
      const routerDepthEl = document.getElementById('router-depth');
      const routerCodeEl = document.getElementById('router-code');
      const btnNavPop = document.getElementById('btn-nav-pop');

      const routerLines = [
        { k: 'shell', t: 'ShellRoute(' },
        { k: 'shell', t: '  builder: (ctx, state, child) => MainShell(child: child),' },
        { k: 'shell', t: '  routes: [' },
        { k: '/home', t: "    GoRoute(path: '/home', builder: (_, __) => const HomePage())," },
        { k: '/profile', t: "    GoRoute(path: '/profile', builder: (_, __) => const ProfilePage())," },
        { k: '/products/42', t: "    GoRoute(path: '/products/:id', builder: (_, s) => DetailPage(s.pathParameters['id']!))," },
        { k: '/checkout', t: "    GoRoute(path: '/checkout', builder: (_, __) => const CheckoutPage())," },
        { k: 'shell', t: '  ],' },
        { k: 'shell', t: ')' }
      ];

      function renderRouter() {
        const activeRoute = routeStack[routeStack.length - 1];
        routerUrlEl.textContent = activeRoute;
        routerDepthEl.textContent = routeStack.length + ' layar';
        btnNavPop.disabled = routeStack.length <= 1;

        routerStackEl.innerHTML = '';
        routeStack.slice().reverse().forEach((route, revIdx) => {
          const isTop = revIdx === 0;
          const li = document.createElement('li');
          li.className = 'px-3.5 py-2.5 rounded-md border flex items-center justify-between text-xs sm:text-sm font-mono ' + (isTop ? 'border-[var(--primary)] bg-[var(--card)] font-semibold' : 'border-[var(--border)] bg-[var(--content)] text-[var(--muted-foreground)]');
          const pathSpan = document.createElement('span');
          pathSpan.textContent = route;
          const roleSpan = document.createElement('span');
          roleSpan.className = 'font-sans text-xs';
          roleSpan.textContent = isTop ? 'Aktif di layar' : 'Di bawah stack';
          li.appendChild(pathSpan);
          li.appendChild(roleSpan);
          routerStackEl.appendChild(li);
        });

        renderCodeLines(routerCodeEl, routerLines, activeRoute);
      }

      document.querySelectorAll('[data-nav-action]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const action = btn.getAttribute('data-nav-action');
          if (action === 'push-product') {
            routeStack.push('/products/42');
          } else if (action === 'push-checkout') {
            routeStack.push('/checkout');
          } else if (action === 'go-profile') {
            routeStack = ['/profile'];
          } else if (action === 'pop' && routeStack.length > 1) {
            routeStack.pop();
          }
          renderRouter();
        });
      });

      const asyncBtns = Array.from(document.querySelectorAll('[data-async-state]'));
      const asyncScreen = document.getElementById('async-screen');
      const asyncBadge = document.getElementById('async-badge');
      const asyncCode = document.getElementById('async-code');
      let asyncRetryTimer = null;

      const asyncLines = [
        { k: 'all', t: 'final products = ref.watch(productsProvider);' },
        { k: 'all', t: 'return products.when(' },
        { k: 'loading', t: '  loading: () => const Text("Memuat daftar produk..."),' },
        { k: 'error', t: '  error: (err, _) => RetryView(onRetry: () => ref.invalidate(productsProvider)),' },
        { k: 'empty', t: '  data: (items) => items.isEmpty ? const EmptyCatalog() : ProductList(items),' },
        { k: 'data', t: '  data: (items) => ProductList(items: items),' },
        { k: 'all', t: ');' }
      ];

      function renderAsyncState(state) {
        if (asyncRetryTimer) {
          clearTimeout(asyncRetryTimer);
          asyncRetryTimer = null;
        }
        asyncBadge.textContent = state;
        asyncBtns.forEach((b) => {
          const active = b.getAttribute('data-async-state') === state;
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
          b.className = 'min-h-[44px] px-4 rounded-md border text-sm font-medium ' + (active ? 'control-active' : 'control-idle');
        });

        renderCodeLines(asyncCode, asyncLines, state);

        if (state === 'loading') {
          asyncScreen.innerHTML = '<div class="space-y-3"><div class="text-sm font-semibold">Memuat daftar produk...</div><div class="h-3 w-3/4 rounded-sm bg-[var(--secondary)]"></div><div class="h-3 w-1/2 rounded-sm bg-[var(--secondary)]"></div><p class="text-xs text-[var(--muted-foreground)]">Menunggu respons GET /products dari API.</p></div>';
        } else if (state === 'error') {
          asyncScreen.innerHTML = '<div class="p-4 rounded-md border status-tint-err space-y-3"><div class="text-sm font-semibold">Gagal memuat produk</div><p class="text-xs text-[var(--foreground)]">Koneksi terputus atau server mengembalikan status 500.</p><button id="btn-async-retry" type="button" class="min-h-[44px] px-4 rounded-md border control-active text-xs font-medium">Coba Lagi</button></div>';
          document.getElementById('btn-async-retry').addEventListener('click', () => {
            renderAsyncState('loading');
            asyncRetryTimer = setTimeout(() => renderAsyncState('data'), 650);
          });
        } else if (state === 'empty') {
          asyncScreen.innerHTML = '<div class="space-y-3"><div class="text-sm font-semibold">Belum ada produk tersedia</div><p class="text-xs text-[var(--muted-foreground)]">Respons berhasil, tetapi array items kosong.</p><button id="btn-async-seed" type="button" class="min-h-[44px] px-4 rounded-md border control-idle text-xs font-medium">Muat Contoh Produk</button></div>';
          document.getElementById('btn-async-seed').addEventListener('click', () => renderAsyncState('data'));
        } else {
          asyncScreen.innerHTML = '<ul class="divide-y divide-[var(--border)]">' +
            '<li class="py-2.5 flex justify-between gap-2 text-sm"><span>Keyboard Mekanis</span><span class="font-mono text-xs text-[var(--primary)]">Rp 650.000</span></li>' +
            '<li class="py-2.5 flex justify-between gap-2 text-sm"><span>Stand Laptop Aluminium</span><span class="font-mono text-xs text-[var(--primary)]">Rp 210.000</span></li>' +
            '<li class="py-2.5 flex justify-between gap-2 text-sm"><span>Kabel USB-C Braided</span><span class="font-mono text-xs text-[var(--primary)]">Rp 95.000</span></li>' +
            '</ul>';
        }
      }

      asyncBtns.forEach((btn) => {
        btn.addEventListener('click', () => renderAsyncState(btn.getAttribute('data-async-state')));
      });

      const folders = {
        theme: {
          path: 'lib/core/theme/',
          desc: 'Menyimpan konfigurasi ThemeData, ColorScheme.fromSeed, aturan tipografi, dan dukungan mode terang atau gelap secara terpusat.',
          files: ['app_theme.dart', 'color_tokens.dart'],
          next: 'tailwind.config.ts dan app/globals.css'
        },
        router: {
          path: 'lib/core/router/',
          desc: 'Mendefinisikan seluruh rute GoRouter, ShellRoute untuk Bottom Navigation Bar, serta fungsi redirect untuk proteksi login.',
          files: ['app_router.dart', 'route_names.dart'],
          next: 'Struktur folder app/ dan middleware.ts'
        },
        network: {
          path: 'lib/core/network/',
          desc: 'Menyiapkan instance dio dengan base URL, interceptor Authorization header, timeout, dan pemetaan error HTTP.',
          files: ['dio_client.dart', 'auth_interceptor.dart'],
          next: 'lib/api.ts atau wrapper fetch/axios bersama'
        },
        data: {
          path: 'lib/features/catalog/data/',
          desc: 'Berisi model JSON (fromJson/toJson), data source API, dan repository agar widget tidak memanggil HTTP client secara langsung.',
          files: ['product_model.dart', 'catalog_repository.dart'],
          next: 'services/catalog.ts dan types/product.ts'
        },
        presentation: {
          path: 'lib/features/catalog/presentation/',
          desc: 'Menampung layar penuh, komponen widget khusus fitur, serta provider Riverpod yang memasok data siap tampil ke UI.',
          files: ['catalog_screen.dart', 'product_card.dart', 'catalog_provider.dart'],
          next: 'app/catalog/page.tsx, components/, dan hooks/'
        }
      };

      const folderBtns = Array.from(document.querySelectorAll('[data-folder]'));
      const fiPath = document.getElementById('fi-path');
      const fiDesc = document.getElementById('fi-desc');
      const fiFiles = document.getElementById('fi-files');
      const fiNext = document.getElementById('fi-next');

      function renderFolder(key) {
        const entry = folders[key];
        fiPath.textContent = entry.path;
        fiDesc.textContent = entry.desc;
        fiNext.textContent = entry.next;
        fiFiles.innerHTML = '';
        entry.files.forEach((f) => {
          const li = document.createElement('li');
          li.textContent = f;
          fiFiles.appendChild(li);
        });
        folderBtns.forEach((b) => {
          const active = b.getAttribute('data-folder') === key;
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
          b.className = 'w-full min-h-[44px] px-3 rounded-md border text-left font-mono text-xs sm:text-sm ' + (active ? 'control-active' : 'control-idle');
        });
      }

      folderBtns.forEach((btn) => {
        btn.addEventListener('click', () => renderFolder(btn.getAttribute('data-folder')));
      });

      const quizQuestions = [
        {
          id: 'q1',
          question: 'Padanan paling tepat untuk layout.tsx yang persisten di Next.js App Router adalah:',
          options: ['Container', 'ShellRoute pada go_router', 'FutureBuilder'],
          correct: 1,
          explain: 'ShellRoute membungkus beberapa halaman anak dengan UI bersama seperti Bottom Navigation Bar.'
        },
        {
          id: 'q2',
          question: 'Jika teks panjang di dalam Row memicu error RenderFlex overflowed, bungkus teks dengan:',
          options: ['Expanded atau Flexible', 'Stack', 'EdgeInsets.all(8)'],
          correct: 0,
          explain: 'Expanded memberi batasan sisa ruang Row kepada Text sehingga teks dapat membungkus atau dipotong rapi.'
        },
        {
          id: 'q3',
          question: 'Method lifecycle tempat memanggil controller.dispose() agar tidak terjadi memory leak adalah:',
          options: ['initState()', 'build()', 'dispose()'],
          correct: 2,
          explain: 'dispose() setara fungsi cleanup return () => ... pada useEffect di React.'
        },
        {
          id: 'q4',
          question: 'Perbedaan utama keyword const dibanding final di Dart adalah:',
          options: ['const wajib bernilai konstan sejak compile-time', 'final hanya boleh dipakai untuk int', 'Tidak ada perbedaan sama sekali'],
          correct: 0,
          explain: 'final dapat diisi saat runtime (misal hasil API), sedangkan const diketahui saat compile-time.'
        }
      ];

      let quizAnswers = {};
      const quizContainer = document.getElementById('quiz-container');
      const quizScoreEl = document.getElementById('quiz-score');
      const btnQuizReset = document.getElementById('btn-quiz-reset');

      function renderQuiz() {
        let score = 0;
        quizQuestions.forEach((q) => {
          if (quizAnswers[q.id] === q.correct) {
            score++;
          }
        });
        quizScoreEl.textContent = 'Skor: ' + score + ' / ' + quizQuestions.length;

        quizContainer.innerHTML = '';
        quizQuestions.forEach((q, qIdx) => {
          const picked = quizAnswers[q.id];
          const answered = typeof picked === 'number';
          const block = document.createElement('fieldset');
          block.className = 'space-y-2.5 pb-5 border-b border-[var(--border)] last:border-b-0';
          const legend = document.createElement('legend');
          legend.className = 'text-sm font-medium text-[var(--foreground)]';
          legend.textContent = (qIdx + 1) + '. ' + q.question;
          block.appendChild(legend);

          const optsWrap = document.createElement('div');
          optsWrap.className = 'space-y-2 pt-1';

          q.options.forEach((optText, optIdx) => {
            const isPicked = picked === optIdx;
            const isCorrect = optIdx === q.correct;
            const btn = document.createElement('button');
            btn.type = 'button';
            let stateClass = 'control-idle';
            let prefix = '';
            if (answered) {
              if (isCorrect) {
                stateClass = 'status-tint-ok text-[var(--foreground)]';
                prefix = 'Benar: ';
              } else if (isPicked && !isCorrect) {
                stateClass = 'status-tint-err text-[var(--foreground)]';
                prefix = 'Kurang tepat: ';
              }
            }
            btn.className = 'w-full min-h-[44px] px-3.5 py-2 rounded-md border text-left text-xs sm:text-sm ' + stateClass;
            btn.textContent = prefix + optText;
            btn.addEventListener('click', () => {
              quizAnswers[q.id] = optIdx;
              renderQuiz();
            });
            optsWrap.appendChild(btn);
          });

          block.appendChild(optsWrap);
          if (answered) {
            const note = document.createElement('p');
            note.className = 'text-xs text-[var(--muted-foreground)] pt-1';
            note.textContent = (picked === q.correct ? 'Jawaban benar. ' : 'Cek lagi. ') + q.explain;
            block.appendChild(note);
          }
          quizContainer.appendChild(block);
        });
      }

      btnQuizReset.addEventListener('click', () => {
        quizAnswers = {};
        renderQuiz();
      });

      const setupChecks = Array.from(document.querySelectorAll('#setup-list input[type="checkbox"]'));
      const setupProgress = document.getElementById('setup-progress');

      function updateSetupProgress() {
        const done = setupChecks.filter((c) => c.checked).length;
        setupProgress.textContent = done + ' / ' + setupChecks.length + ' selesai';
      }

      setupChecks.forEach((c) => c.addEventListener('change', updateSetupProgress));

      renderDict();
      renderDartTopic('null');
      renderLayout();
      renderMapper('padding');
      renderLife('init');
      renderCounter();
      renderRouter();
      renderAsyncState('loading');
      renderFolder('theme');
      renderQuiz();
      updateSetupProgress();
      goToSlide(1);
