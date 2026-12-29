'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useProgress } from '@/components/ProgressProvider';
import { getCourseStats, getMostRecentCourse } from '@/lib/progress';
import type { CourseSummary } from '@/lib/types';

interface CatalogClientProps {
  courses: CourseSummary[];
}

export function CatalogClient({ courses }: CatalogClientProps) {
  const { store, hydrated } = useProgress();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(courses.map((course) => course.category))).sort();
    return ['All', ...unique];
  }, [courses]);

  const recentCourse = useMemo(() => {
    if (!hydrated) {
      return null;
    }
    return getMostRecentCourse(store, courses);
  }, [hydrated, store, courses]);

  const filteredCourses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesCategory =
        selectedCategory === 'All' || course.category === selectedCategory;
      if (!matchesCategory) {
        return false;
      }
      if (!query) {
        return true;
      }
      const haystack = [
        course.title,
        course.summary,
        course.category,
        course.level,
        ...course.tags,
        ...course.lessonTitles,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [courses, selectedCategory, searchQuery]);

  function handleResetFilters() {
    setSelectedCategory('All');
    setSearchQuery('');
  }

  return (
    <div className="space-y-8">
      {recentCourse && (
        <section
          aria-label="Continue learning"
          className="rounded-lg border border-[var(--border-control)] bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="space-y-1.5 min-w-0">
            <div className="text-xs font-medium text-[var(--accent)]">
              Continue learning
            </div>
            <h2 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)] truncate">
              {recentCourse.course.title}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {recentCourse.completedCount} of {recentCourse.course.lessonCount} lessons completed ({recentCourse.percent}%)
            </p>
          </div>
          <Link
            href={`/courses/${recentCourse.course.slug}/${recentCourse.resumeLessonSlug}/`}
            className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-md bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-semibold hover:bg-[var(--accent-hover)] transition-colors shrink-0"
          >
            Resume lesson
          </Link>
        </section>
      )}

      <section
        aria-label="Filter courses"
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]"
      >
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {categories.map((category) => {
            const active = selectedCategory === category;
            const count =
              category === 'All'
                ? courses.length
                : courses.filter((course) => course.category === category).length;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[44px] px-4 rounded-md border text-sm font-medium transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                {category} ({count})
              </button>
            );
          })}
        </div>

        <div className="w-full md:w-72 space-y-1.5">
          <label
            htmlFor="course-search"
            className="block text-xs font-medium text-[var(--text-secondary)]"
          >
            Search courses or lessons
          </label>
          <input
            id="course-search"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Try: routing, structs, Riverpod"
            className="w-full min-h-[44px] px-3.5 rounded-md border border-[var(--border-control)] bg-[var(--bg-surface)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        </div>
      </section>

      {filteredCourses.length === 0 ? (
        <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-12 text-center space-y-4">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            No courses match your filters
          </h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
            Nothing matched &quot;{searchQuery || selectedCategory}&quot;. Clear your search or switch back to all categories.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="min-h-[44px] px-5 rounded-md border border-[var(--border-control)] bg-[var(--bg-elevated)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
          >
            Reset filters
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredCourses.map((course) => {
            const stats = hydrated
              ? getCourseStats(store, course.slug, course.lessonSlugs)
              : {
                  completedCount: 0,
                  totalCount: course.lessonCount,
                  percent: 0,
                  resumeLessonSlug: course.firstLessonSlug,
                };
            const ctaLabel =
              stats.completedCount === course.lessonCount && course.lessonCount > 0
                ? 'Review course'
                : stats.completedCount > 0
                  ? 'Continue course'
                  : 'Open syllabus';

            return (
              <article
                key={course.slug}
                className="flex flex-col rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden"
              >
                <div className="h-0.5 w-full bg-[var(--bg-elevated)]" aria-hidden="true">
                  <div
                    className="h-full bg-[var(--accent)] transition-[width]"
                    style={{ width: `${stats.percent}%` }}
                  />
                </div>
                <div className="flex-1 flex flex-col p-6 gap-5">
                  <div className="flex items-center justify-between gap-3 text-xs font-medium text-[var(--text-muted)]">
                    <span className="text-[var(--accent)]">{course.category}</span>
                    <span>
                      {course.level} · {course.lessonCount} lessons · {course.totalReadingMinutes} min
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)] leading-snug">
                      {course.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {course.summary}
                    </p>
                  </div>

                  <div className="mt-auto pt-4 border-t border-[var(--border-subtle)] space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                        <span>Progress</span>
                        <span className="font-[family-name:var(--font-mono)] tabular-nums text-[var(--text-secondary)]">
                          {stats.completedCount}/{course.lessonCount} ({stats.percent}%)
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-label={`${course.title} completion progress`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={stats.percent}
                        className="h-2 w-full rounded-sm bg-[var(--bg-elevated)] overflow-hidden"
                      >
                        <div
                          className="h-full bg-[var(--accent)] transition-[width]"
                          style={{ width: `${stats.percent}%` }}
                        />
                      </div>
                    </div>

                    <Link
                      href={`/courses/${course.slug}/`}
                      className="w-full inline-flex items-center justify-center min-h-[44px] px-4 rounded-md border border-[var(--border-control)] bg-[var(--bg-elevated)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                    >
                      {ctaLabel}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
