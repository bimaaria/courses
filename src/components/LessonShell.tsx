'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useProgress } from '@/components/ProgressProvider';
import { getCourseStats } from '@/lib/progress';
import type { CourseDetail, LessonMeta } from '@/lib/types';

interface LessonShellProps {
  course: CourseDetail;
  lesson: LessonMeta;
  sectionTitle: string;
  prevLesson: LessonMeta | null;
  nextLesson: LessonMeta | null;
  children: ReactNode;
}

export function LessonShell({
  course,
  lesson,
  sectionTitle,
  prevLesson,
  nextLesson,
  children,
}: LessonShellProps) {
  const { store, hydrated, toggleLessonComplete, markLessonVisited } = useProgress();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerTriggerRef = useRef<HTMLButtonElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (hydrated) {
      markLessonVisited(course.slug, lesson.slug);
    }
  }, [hydrated, course.slug, lesson.slug, markLessonVisited]);

  useEffect(() => {
    if (!drawerOpen) {
      return;
    }
    drawerCloseRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
        drawerTriggerRef.current?.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [drawerOpen]);

  function closeDrawer() {
    setDrawerOpen(false);
    drawerTriggerRef.current?.focus();
  }

  const completedSet = new Set(hydrated ? store.courses[course.slug]?.completedLessons ?? [] : []);
  const isComplete = completedSet.has(lesson.slug);
  const stats = hydrated
    ? getCourseStats(store, course.slug, course.lessonSlugs)
    : {
        completedCount: 0,
        totalCount: course.lessonCount,
        percent: 0,
        resumeLessonSlug: course.firstLessonSlug,
      };

  function renderCurriculumList(onNavigate?: () => void) {
    return (
      <div className="space-y-6">
        <div className="space-y-3 pb-4 border-b border-[var(--border-subtle)]">
          <Link
            href={`/courses/${course.slug}/`}
            onClick={onNavigate}
            className="inline-flex items-center gap-1.5 min-h-[36px] text-xs font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors"
          >
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
            >
              <path d="M10 3.5L5.5 8l4.5 4.5" />
            </svg>
            <span>Course overview</span>
          </Link>
          <div className="text-sm font-semibold text-[var(--text-primary)] leading-snug">
            {course.shortTitle}
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>{stats.completedCount}/{course.lessonCount} completed</span>
              <span className="font-[family-name:var(--font-mono)] tabular-nums text-[var(--text-secondary)]">
                {stats.percent}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Course progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={stats.percent}
              className="h-1.5 w-full rounded-sm bg-[var(--bg-elevated)] overflow-hidden"
            >
              <div
                className="h-full bg-[var(--accent)] transition-[width]"
                style={{ width: `${stats.percent}%` }}
              />
            </div>
          </div>
        </div>

        <nav aria-label="Lesson curriculum" className="space-y-5">
          {course.groupedSections.map((group) => (
            <div key={group.section.id} className="space-y-1.5">
              <div className="px-2 text-xs font-semibold text-[var(--text-muted)]">
                {group.section.order}. {group.section.title}
              </div>
              <ul className="space-y-1">
                {group.lessons.map((item) => {
                  const isCurrent = item.slug === lesson.slug;
                  const itemDone = completedSet.has(item.slug);
                  return (
                    <li key={item.slug}>
                      <Link
                        href={`/courses/${course.slug}/${item.slug}/`}
                        onClick={onNavigate}
                        aria-current={isCurrent ? 'page' : undefined}
                        className={`flex items-start gap-2.5 min-h-[44px] px-2.5 py-2.5 rounded-md text-sm transition-colors border-l-2 ${
                          isCurrent
                            ? 'border-l-[var(--accent)] bg-[var(--bg-elevated)] text-[var(--text-primary)] font-semibold'
                            : 'border-l-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--accent)] tabular-nums pt-0.5 shrink-0">
                          {item.numberLabel}
                        </span>
                        <span className="flex-1 min-w-0 leading-snug">{item.title}</span>
                        {itemDone && (
                          <span className="shrink-0 pt-0.5 text-[var(--status-complete)]" title="Completed">
                            <svg
                              aria-hidden="true"
                              width="14"
                              height="14"
                              viewBox="0 0 16 16"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.2"
                            >
                              <path d="M3.5 8.5l3 3 6-6.5" />
                            </svg>
                            <span className="sr-only">Completed</span>
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100dvh-4rem)] flex flex-col">
      <div className="lg:hidden sticky top-16 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 flex items-center justify-between gap-3">
        <button
          ref={drawerTriggerRef}
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-expanded={drawerOpen}
          aria-controls="mobile-curriculum-drawer"
          className="inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-md border border-[var(--border-control)] bg-[var(--bg-surface)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
        >
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M2 4h12M2 8h12M2 12h12" />
          </svg>
          <span>Curriculum</span>
        </button>
        <span className="font-[family-name:var(--font-mono)] text-xs tabular-nums text-[var(--text-muted)]">
          Lesson {lesson.numberLabel} / {String(course.lessonCount).padStart(2, '0')}
        </span>
      </div>

      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/65"
            aria-hidden="true"
            onClick={closeDrawer}
          />
          <aside
            id="mobile-curriculum-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Course curriculum"
            className="relative z-10 w-full max-w-xs h-full bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] flex flex-col"
          >
            <div className="h-16 px-4 border-b border-[var(--border-subtle)] flex items-center justify-between shrink-0">
              <span className="font-[family-name:var(--font-display)] text-sm font-semibold text-[var(--text-primary)]">
                Course curriculum
              </span>
              <button
                ref={drawerCloseRef}
                type="button"
                onClick={closeDrawer}
                aria-label="Close curriculum"
                className="min-h-[44px] min-w-[44px] rounded-md border border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-primary)] inline-flex items-center justify-center hover:border-[var(--accent)]"
              >
                <svg
                  aria-hidden="true"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                >
                  <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
                </svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {renderCurriculumList(closeDrawer)}
            </div>
          </aside>
        </div>
      )}

      <div className="flex-1 w-full max-w-7xl mx-auto flex min-w-0">
        {sidebarOpen && (
          <aside
            id="desktop-curriculum-sidebar"
            aria-label="Course sidebar"
            className="hidden lg:block w-80 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          >
            <div className="sticky top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto p-5">
              {renderCurriculumList()}
            </div>
          </aside>
        )}

        <article className="flex-1 min-w-0 px-4 sm:px-8 lg:px-12 py-8 sm:py-10">
          <div className="max-w-3xl mx-auto min-w-0">
            <div className="hidden lg:flex items-center justify-between mb-6">
              <button
                type="button"
                onClick={() => setSidebarOpen((open) => !open)}
                aria-expanded={sidebarOpen}
                aria-controls="desktop-curriculum-sidebar"
                className="inline-flex items-center gap-2 min-h-[38px] px-3 rounded-md border border-[var(--border-control)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors"
              >
                <svg
                  aria-hidden="true"
                  width="15"
                  height="15"
                  viewBox="0 0 18 18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                >
                  <path d="M3 3h12v12H3zM7 3v12" />
                </svg>
                <span>{sidebarOpen ? 'Hide curriculum' : 'Show curriculum'}</span>
              </button>
              <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)] tabular-nums">
                {lesson.numberLabel} / {String(course.lessonCount).padStart(2, '0')}
              </span>
            </div>

            <header className="pb-6 mb-8 border-b border-[var(--border-subtle)] space-y-3">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[var(--text-muted)]">
                <span className="text-[var(--accent)]">{sectionTitle}</span>
                <span aria-hidden="true">/</span>
                <span className="font-[family-name:var(--font-mono)] tabular-nums">
                  Lesson {lesson.numberLabel}
                </span>
                <span aria-hidden="true">/</span>
                <span>{lesson.readingMinutes} min read</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-tight">
                {lesson.title}
              </h1>
              <p className="text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
                {lesson.summary}
              </p>
            </header>

            <div className="mdx-prose">{children}</div>

            <div className="mt-12 pt-8 border-t border-[var(--border-subtle)] space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-[var(--text-primary)]">
                    {isComplete ? 'Lesson completed' : 'Finished reading this lesson?'}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {isComplete
                      ? 'Saved locally. Click again if you want to mark it unread.'
                      : 'Mark it complete to update your course progress.'}
                  </div>
                </div>
                <button
                  type="button"
                  aria-pressed={isComplete}
                  onClick={() => toggleLessonComplete(course.slug, lesson.slug)}
                  className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-md border text-sm font-semibold transition-colors shrink-0 ${
                    isComplete
                      ? 'border-[var(--status-complete)] bg-[var(--bg-elevated)] text-[var(--status-complete)]'
                      : 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]'
                  }`}
                >
                  {isComplete && (
                    <svg
                      aria-hidden="true"
                      width="15"
                      height="15"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                    >
                      <path d="M3.5 8.5l3 3 6-6.5" />
                    </svg>
                  )}
                  <span>{isComplete ? 'Completed' : 'Mark as complete'}</span>
                </button>
              </div>

              <nav
                aria-label="Lesson pagination"
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                {prevLesson ? (
                  <Link
                    href={`/courses/${course.slug}/${prevLesson.slug}/`}
                    className="flex flex-col justify-center min-h-[68px] p-4 rounded-lg border border-[var(--border-control)] bg-[var(--bg-surface)] hover:border-[var(--accent)] transition-colors"
                  >
                    <span className="text-xs text-[var(--text-muted)]">Previous lesson</span>
                    <span className="text-sm font-medium text-[var(--text-primary)] mt-1">
                      {prevLesson.numberLabel}. {prevLesson.title}
                    </span>
                  </Link>
                ) : (
                  <Link
                    href={`/courses/${course.slug}/`}
                    className="flex flex-col justify-center min-h-[68px] p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)] transition-colors"
                  >
                    <span className="text-xs text-[var(--text-muted)]">Course start</span>
                    <span className="text-sm font-medium text-[var(--text-primary)] mt-1">
                      Back to course overview
                    </span>
                  </Link>
                )}

                {nextLesson ? (
                  <Link
                    href={`/courses/${course.slug}/${nextLesson.slug}/`}
                    className="flex flex-col justify-center sm:items-end sm:text-right min-h-[68px] p-4 rounded-lg border border-[var(--border-control)] bg-[var(--bg-surface)] hover:border-[var(--accent)] transition-colors"
                  >
                    <span className="text-xs text-[var(--accent)]">Next lesson</span>
                    <span className="text-sm font-medium text-[var(--text-primary)] mt-1">
                      {nextLesson.numberLabel}. {nextLesson.title}
                    </span>
                  </Link>
                ) : (
                  <Link
                    href={`/courses/${course.slug}/`}
                    className="flex flex-col justify-center sm:items-end sm:text-right min-h-[68px] p-4 rounded-lg border border-[var(--accent)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] transition-colors"
                  >
                    <span className="text-xs text-[var(--accent)]">End of course</span>
                    <span className="text-sm font-medium text-[var(--text-primary)] mt-1">
                      Back to course overview
                    </span>
                  </Link>
                )}
              </nav>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
