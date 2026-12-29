'use client';

import Link from 'next/link';
import { useProgress } from '@/components/ProgressProvider';
import { getCourseStats } from '@/lib/progress';
import type { CourseDetail } from '@/lib/types';

interface CourseOverviewClientProps {
  course: CourseDetail;
}

export function CourseOverviewClient({ course }: CourseOverviewClientProps) {
  const { store, hydrated } = useProgress();
  const record = hydrated ? store.courses[course.slug] : undefined;
  const completedSet = new Set(record?.completedLessons ?? []);

  const stats = hydrated
    ? getCourseStats(store, course.slug, course.lessonSlugs)
    : {
        completedCount: 0,
        totalCount: course.lessonCount,
        percent: 0,
        resumeLessonSlug: course.firstLessonSlug,
      };

  const resumeLesson =
    course.lessons.find((lesson) => lesson.slug === stats.resumeLessonSlug) ??
    course.lessons[0];

  const primaryCtaLabel =
    stats.completedCount === course.lessonCount && course.lessonCount > 0
      ? `Review lesson ${resumeLesson.numberLabel}`
      : stats.completedCount > 0 || Boolean(record?.lastLessonSlug)
        ? `Continue lesson ${resumeLesson.numberLabel}`
        : 'Start lesson 01';

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-8 space-y-8 min-w-0">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[var(--text-muted)]">
              <span className="text-[var(--accent)]">{course.category}</span>
              <span aria-hidden="true">/</span>
              <span>{course.level}</span>
              <span aria-hidden="true">/</span>
              <span>{course.lessonCount} lessons</span>
              <span aria-hidden="true">/</span>
              <span>{course.totalReadingMinutes} min read</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-tight">
              {course.title}
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-[var(--text-secondary)] max-w-2xl">
              {course.summary}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t border-[var(--border-subtle)]">
            <section aria-labelledby="prerequisites-heading" className="space-y-3">
              <h2 id="prerequisites-heading" className="text-base font-semibold text-[var(--text-primary)]">
                Prerequisites
              </h2>
              <ul className="space-y-2 text-sm text-[var(--text-secondary)] list-disc pl-5">
                {course.prerequisites.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="outcomes-heading" className="space-y-3">
              <h2 id="outcomes-heading" className="text-base font-semibold text-[var(--text-primary)]">
                What you will learn
              </h2>
              <ul className="space-y-2 text-sm text-[var(--text-secondary)] list-disc pl-5">
                {course.outcomes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        <aside
          aria-label="Course progress"
          className="lg:col-span-4 lg:sticky lg:top-24 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-[var(--text-primary)]">Your progress</span>
              <span className="font-[family-name:var(--font-mono)] text-xs tabular-nums text-[var(--accent)]">
                {stats.percent}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Course completion percentage"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={stats.percent}
              className="h-2.5 w-full rounded-sm bg-[var(--bg-elevated)] overflow-hidden"
            >
              <div
                className="h-full bg-[var(--accent)] transition-[width]"
                style={{ width: `${stats.percent}%` }}
              />
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              {stats.completedCount} of {course.lessonCount} lessons completed
            </p>
          </div>

          <Link
            href={`/courses/${course.slug}/${resumeLesson.slug}/`}
            className="w-full inline-flex items-center justify-center min-h-[44px] px-5 rounded-md bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-semibold hover:bg-[var(--accent-hover)] transition-colors"
          >
            {primaryCtaLabel}
          </Link>
        </aside>
      </div>

      <section aria-labelledby="syllabus-heading" className="space-y-6">
        <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[var(--border-subtle)]">
          <h2 id="syllabus-heading" className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Curriculum
          </h2>
          <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)] tabular-nums">
            {course.groupedSections.length} sections · {course.lessonCount} lessons
          </span>
        </div>

        <div className="space-y-6">
          {course.groupedSections.map((group) => (
            <div
              key={group.section.id}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden"
            >
              <div className="px-5 py-3.5 bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)] flex items-baseline justify-between gap-3">
                <h3 className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                  Section {group.section.order}: {group.section.title}
                </h3>
                <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)] shrink-0">
                  {group.lessons.length} lessons
                </span>
              </div>
              <ul className="divide-y divide-[var(--border-subtle)]">
                {group.lessons.map((lesson) => {
                  const isComplete = completedSet.has(lesson.slug);
                  return (
                    <li key={lesson.slug}>
                      <Link
                        href={`/courses/${course.slug}/${lesson.slug}/`}
                        className="flex items-start sm:items-center gap-4 px-5 py-4 min-h-[56px] hover:bg-[var(--bg-elevated)] transition-colors"
                      >
                        <span className="font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--accent)] tabular-nums pt-0.5 sm:pt-0 shrink-0 w-6">
                          {lesson.numberLabel}
                        </span>
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="text-sm sm:text-base font-medium text-[var(--text-primary)]">
                            {lesson.title}
                          </div>
                          <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                            {lesson.summary}
                          </p>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 shrink-0 text-right">
                          <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)] tabular-nums">
                            {lesson.readingMinutes} min
                          </span>
                          {isComplete ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--status-complete)]">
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
                              <span>Done</span>
                            </span>
                          ) : (
                            <span className="text-xs text-[var(--text-muted)]">Read</span>
                          )}
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
