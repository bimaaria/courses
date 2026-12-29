import { describe, expect, it } from 'vitest';
import {
  getAllCourseSlugs,
  getAllCourses,
  getAllLessonParams,
  getCourseBySlug,
  getLessonBySlug,
} from '@/lib/courses';

describe('courses content loader', () => {
  it('loads both courses with expected slugs and lesson counts', () => {
    const slugs = getAllCourseSlugs();
    expect(slugs).toEqual(['flutter-for-nextjs', 'go-for-ts-express']);

    const courses = getAllCourses();
    expect(courses).toHaveLength(2);
    for (const course of courses) {
      expect(course.lessonCount).toBe(10);
      expect(course.totalReadingMinutes).toBeGreaterThanOrEqual(10);
      expect(course.lessonSlugs).toHaveLength(10);
      expect(course.firstLessonSlug).toBe(course.lessonSlugs[0]);
    }
  });

  it('orders sections and links previous and next lessons continuously', () => {
    const params = getAllLessonParams();
    expect(params).toHaveLength(20);

    for (const slug of getAllCourseSlugs()) {
      const course = getCourseBySlug(slug);
      expect(course).not.toBeNull();
      if (!course) {
        continue;
      }

      const flattened = course.groupedSections.flatMap((group) => group.lessons);
      expect(flattened.map((lesson) => lesson.slug)).toEqual(course.lessonSlugs);

      course.lessons.forEach((lessonMeta, idx) => {
        const detail = getLessonBySlug(slug, lessonMeta.slug);
        expect(detail).not.toBeNull();
        expect(detail?.meta.numberLabel).toBe(String(idx + 1).padStart(2, '0'));
        expect(detail?.meta.readingMinutes).toBeGreaterThanOrEqual(1);
        expect(detail?.prevLesson?.slug ?? null).toBe(idx > 0 ? course.lessons[idx - 1].slug : null);
        expect(detail?.nextLesson?.slug ?? null).toBe(
          idx < course.lessons.length - 1 ? course.lessons[idx + 1].slug : null,
        );
      });
    }
  });

  it('returns null for unknown course or lesson slugs', () => {
    expect(getCourseBySlug('does-not-exist')).toBeNull();
    expect(getLessonBySlug('go-for-ts-express', 'missing-lesson')).toBeNull();
  });
});
