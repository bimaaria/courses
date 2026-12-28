      const slides = Array.from(document.querySelectorAll('.slide-panel'));
      const totalSlides = slides.length;
      let currentSlide = 1;
      let lastDrawerTrigger = null;

      const headerCounter = document.getElementById('header-counter');
      const footerCounter = document.getElementById('footer-counter');
      const progressFill = document.getElementById('progress-fill');
      const progressTrack = document.getElementById('progress-track');
      const btnPrev = document.getElementById('btn-prev');
      const btnNext = document.getElementById('btn-next');
      const btnThemeToggle = document.getElementById('btn-theme-toggle');
      const btnOpenIndex = document.getElementById('btn-open-index');
      const btnCloseIndex = document.getElementById('btn-close-index');
      const drawer = document.getElementById('slide-drawer');
      const drawerBackdrop = document.getElementById('slide-drawer-backdrop');
      const drawerList = document.getElementById('drawer-list');

      function applyTheme(theme) {
        const isDark = theme === 'dark';
        document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
        btnThemeToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
        btnThemeToggle.textContent = isDark ? 'Tema Terang' : 'Tema Gelap';
      }

      let initialTheme = 'light';
      try {
        const savedTheme = localStorage.getItem('flutter-course-theme');
        if (savedTheme === 'dark' || savedTheme === 'light') {
          initialTheme = savedTheme;
        } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
          initialTheme = 'dark';
        }
      } catch (err) {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
          initialTheme = 'dark';
        }
      }
      applyTheme(initialTheme);

      btnThemeToggle.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try {
          localStorage.setItem('flutter-course-theme', next);
        } catch (err) {
        }
      });

      function pad2(n) {
        return n < 10 ? '0' + n : String(n);
      }

      function syncHeadingTag(el, targetTag) {
        if (!el || el.tagName.toLowerCase() === targetTag) {
          return el;
        }
        const replacement = document.createElement(targetTag);
        for (let i = 0; i < el.attributes.length; i++) {
          const attr = el.attributes[i];
          replacement.setAttribute(attr.name, attr.value);
        }
        replacement.innerHTML = el.innerHTML;
        el.parentNode.replaceChild(replacement, el);
        return replacement;
      }

      function buildDrawerItems() {
        drawerList.innerHTML = '';
        slides.forEach((slide, idx) => {
          const num = idx + 1;
          const title = slide.getAttribute('data-title');
          const li = document.createElement('li');
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.setAttribute('data-drawer-slide', String(num));
          btn.className = 'w-full min-h-[44px] px-3 py-2 rounded-md border text-left flex items-baseline gap-3 text-sm ' + (num === currentSlide ? 'control-active' : 'control-idle border-transparent');
          const numSpan = document.createElement('span');
          numSpan.className = 'font-mono text-xs shrink-0';
          numSpan.textContent = pad2(num);
          const textSpan = document.createElement('span');
          textSpan.className = 'min-w-0';
          textSpan.textContent = title;
          btn.appendChild(numSpan);
          btn.appendChild(textSpan);
          btn.addEventListener('click', () => {
            closeDrawer();
            goToSlide(num);
          });
          li.appendChild(btn);
          drawerList.appendChild(li);
        });
      }

      function goToSlide(target) {
        const clamped = Math.max(1, Math.min(totalSlides, Number(target)));
        currentSlide = clamped;
        slides.forEach((slide, idx) => {
          const num = idx + 1;
          const isCurrent = num === currentSlide;
          const heading = slide.querySelector('[data-slide-heading]');
          if (isCurrent) {
            syncHeadingTag(heading, 'h1');
            slide.classList.remove('hidden');
            slide.classList.remove('slide-enter');
            void slide.offsetWidth;
            slide.classList.add('slide-enter');
            slide.removeAttribute('aria-hidden');
          } else {
            syncHeadingTag(heading, 'h2');
            slide.classList.add('hidden');
            slide.setAttribute('aria-hidden', 'true');
          }
        });

        headerCounter.textContent = pad2(currentSlide) + ' / ' + pad2(totalSlides);
        footerCounter.textContent = currentSlide + ' / ' + totalSlides;
        const pct = (currentSlide / totalSlides) * 100;
        progressFill.style.width = pct.toFixed(2) + '%';
        progressTrack.setAttribute('aria-valuenow', String(currentSlide));
        btnPrev.disabled = currentSlide === 1;
        btnNext.disabled = currentSlide === totalSlides;
        buildDrawerItems();
        window.scrollTo({ top: 0, behavior: 'auto' });
      }

      function openDrawer() {
        lastDrawerTrigger = document.activeElement;
        drawer.classList.remove('hidden');
        drawerBackdrop.classList.remove('hidden');
        btnOpenIndex.setAttribute('aria-expanded', 'true');
        btnCloseIndex.focus();
      }

      function closeDrawer() {
        drawer.classList.add('hidden');
        drawerBackdrop.classList.add('hidden');
        btnOpenIndex.setAttribute('aria-expanded', 'false');
        if (lastDrawerTrigger && typeof lastDrawerTrigger.focus === 'function') {
          lastDrawerTrigger.focus();
        }
      }

      btnPrev.addEventListener('click', () => goToSlide(currentSlide - 1));
      btnNext.addEventListener('click', () => goToSlide(currentSlide + 1));
      btnOpenIndex.addEventListener('click', openDrawer);
      btnCloseIndex.addEventListener('click', closeDrawer);
      drawerBackdrop.addEventListener('click', closeDrawer);

      document.querySelectorAll('[data-goto]').forEach((btn) => {
        btn.addEventListener('click', () => goToSlide(btn.getAttribute('data-goto')));
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !drawer.classList.contains('hidden')) {
          closeDrawer();
          return;
        }
        const tag = document.activeElement ? document.activeElement.tagName : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
          return;
        }
        if (!drawer.classList.contains('hidden')) {
          return;
        }
        if (e.key === 'ArrowRight') {
          goToSlide(currentSlide + 1);
        } else if (e.key === 'ArrowLeft') {
          goToSlide(currentSlide - 1);
        } else if (e.key === 'Home') {
          goToSlide(1);
        } else if (e.key === 'End') {
          goToSlide(totalSlides);
        }
      });

      const dictData = [
        { cat: 'tooling', next: 'TypeScript', flutter: 'Dart', note: 'Strongly typed dengan null-safety dan sintaks sangat dekat dengan TS.' },
        { cat: 'tooling', next: 'package.json + pnpm', flutter: 'pubspec.yaml + flutter pub', note: 'Mengatur dependency paket, gambar, dan font aplikasi.' },
        { cat: 'ui', next: 'Functional Component (JSX)', flutter: 'StatelessWidget', note: 'UI dibangun dari objek Dart, bukan markup HTML.' },
        { cat: 'state', next: 'useState', flutter: 'StatefulWidget + setState', note: 'Untuk state global atau data server gunakan Riverpod.' },
        { cat: 'state', next: 'useEffect', flutter: 'initState & dispose', note: 'initState jalan saat mount, dispose saat unmount untuk cleanup.' },
        { cat: 'ui', next: 'div / span', flutter: 'Container, SizedBox, Padding', note: 'Styling ditulis lewat parameter Widget tanpa file CSS terpisah.' },
        { cat: 'ui', next: 'flex-row / flex-col', flutter: 'Row / Column', note: 'Pakai Expanded untuk efek flex-1 dan spacing untuk gap.' },
        { cat: 'ui', next: 'relative + absolute', flutter: 'Stack + Positioned', note: 'Menumpuk badge, tombol melayang, atau overlay di atas elemen lain.' },
        { cat: 'ui', next: '.map() + overflow-y: scroll', flutter: 'ListView.builder', note: 'Render malas (lazy) otomatis mirip virtualized list.' },
        { cat: 'routing', next: 'App Router (layout.tsx)', flutter: 'go_router (ShellRoute)', note: 'Mendukung path dinamis, query params, dan auth redirect.' },
        { cat: 'state', next: 'TanStack Query + Zustand', flutter: 'Riverpod (AsyncNotifier)', note: 'Mengelola cache, loading, error, dan global state di satu tempat.' },
        { cat: 'ui', next: 'Tailwind Theme / CSS vars', flutter: 'ThemeData & ColorScheme', note: 'Pusat token warna, tipografi, dan Light/Dark mode.' },
        { cat: 'tooling', next: 'Fast Refresh', flutter: 'Hot Reload', note: 'Memperbarui UI cepat tanpa menghapus state aktif di layar.' }
      ];

      let dictCat = 'all';
      const dictSearch = document.getElementById('dict-search');
      const dictBody = document.getElementById('dict-body');
      const dictEmpty = document.getElementById('dict-empty');
      const btnDictReset = document.getElementById('btn-dict-reset');
      const dictFilterBtns = Array.from(document.querySelectorAll('[data-dict-cat]'));

      function renderDict() {
        const q = dictSearch.value.trim().toLowerCase();
        const filtered = dictData.filter((item) => {
          const matchCat = dictCat === 'all' || item.cat === dictCat;
          const matchQ = !q || item.next.toLowerCase().includes(q) || item.flutter.toLowerCase().includes(q) || item.note.toLowerCase().includes(q);
          return matchCat && matchQ;
        });

        dictBody.innerHTML = '';
        if (filtered.length === 0) {
          dictEmpty.classList.remove('hidden');
          return;
        }
        dictEmpty.classList.add('hidden');
        filtered.forEach((item) => {
          const row = document.createElement('div');
          row.className = 'py-3.5 grid grid-cols-1 md:grid-cols-12 gap-1.5 md:gap-4 items-baseline text-sm';
          row.innerHTML = '<div class="md:col-span-4 font-mono text-xs sm:text-sm text-[var(--foreground)]">' + item.next + '</div>' +
            '<div class="md:col-span-3 font-mono text-xs sm:text-sm font-semibold text-[var(--primary)]">' + item.flutter + '</div>' +
            '<div class="md:col-span-5 text-xs sm:text-sm text-[var(--muted-foreground)]">' + item.note + '</div>';
          dictBody.appendChild(row);
        });
      }

      dictSearch.addEventListener('input', renderDict);
      dictFilterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          dictCat = btn.getAttribute('data-dict-cat');
          dictFilterBtns.forEach((b) => {
            const active = b === btn;
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
            b.className = 'min-h-[44px] px-3.5 rounded-md border text-xs sm:text-sm font-medium ' + (active ? 'control-active' : 'control-idle');
          });
          renderDict();
        });
      });
      btnDictReset.addEventListener('click', () => {
        dictSearch.value = '';
        dictCat = 'all';
        dictFilterBtns.forEach((b) => {
          const active = b.getAttribute('data-dict-cat') === 'all';
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
          b.className = 'min-h-[44px] px-3.5 rounded-md border text-xs sm:text-sm font-medium ' + (active ? 'control-active' : 'control-idle');
        });
        renderDict();
        dictSearch.focus();
      });

      const dartTopics = {
        null: {
          ts: 'const name: string | null = user?.name ?? "Tamu";\nconst length = name.length;',
          dart: "final String name = user?.name ?? 'Tamu';\nfinal int length = name.length;",
          note: 'Operator ?, ??, dan ?. bekerja hampir sama dengan TypeScript strict mode. Gunakan tanda seru (!) hanya ketika kamu yakin nilai tidak null.'
        },
        const: {
          ts: 'const user = await fetchUser();\nconst title = "Halo";',
          dart: "final user = await fetchUser();\nconst title = 'Halo';",
          note: 'final di Dart setara const di JS (tidak bisa di-reassign). const di Dart wajib diketahui saat compile-time dan membantu Flutter melewatkan rebuild widget statis.'
        },
        props: {
          ts: 'type Props = { title: string; subtitle?: string };\n\nfunction InfoCard({ title, subtitle = "Default" }: Props) {\n  return <div>{title} - {subtitle}</div>;\n}',
          dart: "class InfoCard extends StatelessWidget {\n  final String title;\n  final String subtitle;\n\n  const InfoCard({\n    super.key,\n    required this.title,\n    this.subtitle = 'Default',\n  });\n\n  @override\n  Widget build(BuildContext context) {\n    return Text('$title - $subtitle');\n  }\n}",
          note: 'Named parameters dengan kurung kurawal menggantikan destructuring props di React. Parameter wajib diberi kata kunci required.'
        },
        async: {
          ts: 'type Result = { ok: true; data: string } | { ok: false; err: string };\nasync function load(): Promise<string> {\n  return "selesai";\n}',
          dart: "sealed class Result {}\nclass Ok extends Result { final String data; Ok(this.data); }\nclass Err extends Result { final String msg; Err(this.msg); }\n\nFuture<String> load() async {\n  return 'selesai';\n}",
          note: 'Future<T> setara Promise<T>. Untuk data real-time berkelanjutan Dart menyediakan Stream<T>, dan Dart 3 sealed class menjadi padanan discriminated union.'
        }
      };

      const dartTabs = Array.from(document.querySelectorAll('[data-dart-topic]'));
      const dartTsEl = document.getElementById('dart-ts-code');
      const dartCodeEl = document.getElementById('dart-code');
      const dartNoteEl = document.getElementById('dart-note');
      const dartPanel = document.getElementById('dart-panel');

      function renderDartTopic(topic) {
        const entry = dartTopics[topic];
        dartTsEl.textContent = entry.ts;
        dartCodeEl.textContent = entry.dart;
        dartNoteEl.textContent = entry.note;
        dartTabs.forEach((tab) => {
          const active = tab.getAttribute('data-dart-topic') === topic;
          tab.setAttribute('aria-selected', active ? 'true' : 'false');
          tab.className = 'min-h-[44px] px-4 rounded-md border text-sm font-medium whitespace-nowrap ' + (active ? 'control-active' : 'control-idle');
          if (active) {
            dartPanel.setAttribute('aria-labelledby', tab.id);
          }
        });
      }

      dartTabs.forEach((tab) => {
        tab.addEventListener('click', () => renderDartTopic(tab.getAttribute('data-dart-topic')));
      });

      const layoutState = { axis: 'row', align: 'start', size: 'fixed' };
      const layoutPreview = document.getElementById('layout-preview-frame');
      const layoutOverflowBar = document.getElementById('layout-overflow-bar');
      const layoutDartCode = document.getElementById('layout-dart-code');
      const layoutJsxCode = document.getElementById('layout-jsx-code');
      const layoutFeedback = document.getElementById('layout-feedback');
      const layoutAlignSelect = document.getElementById('layout-align');
      const layoutItems = Array.from(layoutPreview.querySelectorAll('.layout-item'));
      const axisBtns = Array.from(document.querySelectorAll('[data-layout-axis]'));
      const sizeBtns = Array.from(document.querySelectorAll('[data-layout-size]'));

      function renderLayout() {
        const isRow = layoutState.axis === 'row';
        layoutPreview.style.flexDirection = isRow ? 'row' : 'column';
        const justifyMap = { start: 'flex-start', center: 'center', spaceBetween: 'space-between' };
        layoutPreview.style.justifyContent = justifyMap[layoutState.align];

        layoutItems.forEach((item) => {
          item.style.flex = '';
          item.style.width = '';
          item.style.minWidth = '';
          if (layoutState.size === 'expanded') {
            item.style.flex = '1 1 0%';
          } else if (layoutState.size === 'overflow') {
            if (isRow) {
              item.style.width = '240px';
              item.style.minWidth = '240px';
            } else {
              item.style.height = '84px';
              item.style.minHeight = '84px';
            }
          } else {
            item.style.height = '';
            item.style.minHeight = '';
          }
        });

        if (layoutState.size === 'overflow') {
          layoutOverflowBar.classList.remove('hidden');
          const badge = layoutOverflowBar.querySelector('.overflow-badge');
          if (isRow) {
            layoutOverflowBar.style.top = '0';
            layoutOverflowBar.style.bottom = '0';
            layoutOverflowBar.style.right = '0';
            layoutOverflowBar.style.left = 'auto';
            layoutOverflowBar.style.width = '28px';
            layoutOverflowBar.style.height = '100%';
            badge.style.writingMode = 'vertical-rl';
            badge.style.transform = 'rotate(180deg)';
            badge.style.padding = '6px 2px';
            badge.textContent = 'OVERFLOW';
          } else {
            layoutOverflowBar.style.top = 'auto';
            layoutOverflowBar.style.bottom = '0';
            layoutOverflowBar.style.left = '0';
            layoutOverflowBar.style.right = '0';
            layoutOverflowBar.style.width = '100%';
            layoutOverflowBar.style.height = '28px';
            badge.style.writingMode = 'horizontal-tb';
            badge.style.transform = 'none';
            badge.style.padding = '2px 8px';
            badge.textContent = 'BOTTOM OVERFLOWED BY 48 PX';
          }
          layoutFeedback.textContent = 'Overflow terjadi karena total ukuran child melampaui batasan parent. Di Flutter, bungkus child dengan Expanded atau pakai ListView.';
        } else {
          layoutOverflowBar.classList.add('hidden');
          layoutFeedback.textContent = layoutState.size === 'expanded'
            ? 'Expanded membagi ruang tersisa secara merata, setara flex-1 di Tailwind.'
            : 'Parent memberi batasan maksimum, lalu setiap child mengambil ruang sesuai ukurannya sendiri.';
        }

        const widgetName = isRow ? 'Row' : 'Column';
        const childDart = layoutState.size === 'expanded'
          ? 'Expanded(child: BoxA()),\n    Expanded(child: BoxB()),\n    Expanded(child: BoxC()),'
          : layoutState.size === 'overflow'
            ? 'SizedBox(' + (isRow ? 'width: 240' : 'height: 84') + ', child: BoxA()),\n    SizedBox(' + (isRow ? 'width: 240' : 'height: 84') + ', child: BoxB()),\n    SizedBox(' + (isRow ? 'width: 240' : 'height: 84') + ', child: BoxC()),'
            : 'BoxA(),\n    BoxB(),\n    BoxC(),';

        layoutDartCode.textContent = widgetName + '(\n  spacing: 12,\n  mainAxisAlignment: MainAxisAlignment.' + layoutState.align + ',\n  children: [\n    ' + childDart + '\n  ],\n)';

        const twAlign = { start: 'justify-start', center: 'justify-center', spaceBetween: 'justify-between' }[layoutState.align];
        const twChild = layoutState.size === 'expanded' ? ' className="flex-1"' : '';
        layoutJsxCode.textContent = '<div className="flex ' + (isRow ? 'flex-row' : 'flex-col') + ' gap-3 ' + twAlign + '">\n  <BoxA' + twChild + ' />\n  <BoxB' + twChild + ' />\n  <BoxC' + twChild + ' />\n</div>';
      }

      axisBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          layoutState.axis = btn.getAttribute('data-layout-axis');
          axisBtns.forEach((b) => {
            const active = b === btn;
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
            b.className = 'min-h-[44px] px-4 rounded-md border text-sm font-medium ' + (active ? 'control-active' : 'control-idle');
          });
          renderLayout();
        });
      });

      layoutAlignSelect.addEventListener('change', () => {
        layoutState.align = layoutAlignSelect.value;
        renderLayout();
      });

      sizeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          layoutState.size = btn.getAttribute('data-layout-size');
          sizeBtns.forEach((b) => {
            const active = b === btn;
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
            b.className = 'min-h-[44px] px-3.5 rounded-md border text-xs sm:text-sm font-medium ' + (active ? 'control-active' : 'control-idle');
          });
          renderLayout();
        });
      });
