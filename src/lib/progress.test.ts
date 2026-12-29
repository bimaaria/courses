import { describe, expect, it } from 'vitest';
import {
  createEmptyProgress,
  getCourseStats,
  getMostRecentCourse,
  markLessonVisited,
  parseProgress,
  toggleLessonComplete,
} from '@/lib/progress';
import type { CourseSummary } from '@/lib/types';

const sampleCourses: CourseSummary[] = [
  {
    slug: 'go-for-ts-express',
    title: 'Go for TypeScript and Express Engineers',
    shortTitle: 'Go for TS & Express',
    category: 'Backend',
    level: 'Intermediate',
    summary: 'Go APIs',
    prerequisites: [],
    outcomes: [],
    tags: [],
    sections: [],
    lessonCount: 3,
    totalReadingMinutes: 12,
    firstLessonSlug: 'l1',
    lessonSlugs: ['l1', 'l2', 'l3'],
    lessonTitles: ['L1', 'L2', 'L3'],
  },
  {
    slug: 'flutter-for-nextjs',
    title: 'Flutter for Next.js Engineers',
    shortTitle: 'Flutter for Next.js',
    category: 'Mobile',
    level: 'Intermediate',
    summary: 'Flutter UI',
    prerequisites: [],
    outcomes: [],
    tags: [],
    sections: [],
    lessonCount: 2,
    totalReadingMinutes: 8,
    firstLessonSlug: 'f1',
    lessonSlugs: ['f1', 'f2'],
    lessonTitles: ['F1', 'F2'],
  },
];

describe('progress persistence helpers', () => {
  it('falls back safely on null, malformed JSON, or invalid schema', () => {
    expect(parseProgress(null)).toEqual(createEmptyProgress());
    expect(parseProgress('{not json')).toEqual(createEmptyProgress());
    expect(parseProgress(JSON.stringify({ version: 99, courses: {} }))).toEqual(createEmptyProgress());
    expect(parseProgress(JSON.stringify({ version: 1, courses: { bad: { completedLessons: 'nope' } } }))).toEqual(
      createEmptyProgress(),
    );
  });

  it('toggles completion cleanly and updates timestamps', () => {
    let store = createEmptyProgress();
    store = toggleLessonComplete(store, 'go-for-ts-express', 'l1', 100);
    expect(store.courses['go-for-ts-express'].completedLessons).toEqual(['l1']);
    expect(store.courses['go-for-ts-express'].lastLessonSlug).toBe('l1');
    expect(store.courses['go-for-ts-express'].updatedAt).toBe(100);

    store = toggleLessonComplete(store, 'go-for-ts-express', 'l1', 200);
    expect(store.courses['go-for-ts-express'].completedLessons).toEqual([]);
    expect(store.courses['go-for-ts-express'].updatedAt).toBe(200);
  });

  it('prunes stale lesson slugs when computing stats and resume target', () => {
    const raw = JSON.stringify({
      version: 1,
      courses: {
        'go-for-ts-express': {
          completedLessons: ['l1', 'renamed-old-slug'],
          lastLessonSlug: 'renamed-old-slug',
          updatedAt: 500,
        },
      },
    });
    const store = parseProgress(raw);
    const stats = getCourseStats(store, 'go-for-ts-express', ['l1', 'l2', 'l3']);
    expect(stats).toEqual({
      completedCount: 1,
      totalCount: 3,
      percent: 33,
      resumeLessonSlug: 'l2',
    });
  });

  it('picks the most recently updated course with valid lessons', () => {
    let store = createEmptyProgress();
    store = markLessonVisited(store, 'go-for-ts-express', 'l2', 100);
    store = toggleLessonComplete(store, 'flutter-for-nextjs', 'f1', 250);

    const recent = getMostRecentCourse(store, sampleCourses);
    expect(recent).toEqual({
      course: sampleCourses[1],
      resumeLessonSlug: 'f1',
      percent: 50,
      completedCount: 1,
    });
  });

  it('returns null when no course has valid progress records', () => {
    const store = parseProgress(
      JSON.stringify({
        version: 1,
        courses: {
          'go-for-ts-express': {
            completedLessons: ['deleted-lesson'],
            lastLessonSlug: 'deleted-lesson',
            updatedAt: 10,
          },
        },
      }),
    );
    expect(getMostRecentCourse(store, sampleCourses)).toBeNull();
  });
});
