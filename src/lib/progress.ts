import type {
  CourseProgressRecord,
  CourseProgressStats,
  CourseSummary,
  ProgressStore,
  RecentCourseInfo,
} from '@/lib/types';

export const PROGRESS_STORAGE_KEY = 'se_courses_progress_v1';

export function createEmptyProgress(): ProgressStore {
  return {
    version: 1,
    courses: {},
  };
}

function isValidRecord(value: unknown): value is CourseProgressRecord {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const obj = value as Record<string, unknown>;
  const completedValid =
    Array.isArray(obj.completedLessons) &&
    obj.completedLessons.every((item) => typeof item === 'string');
  const lastValid =
    obj.lastLessonSlug === null || typeof obj.lastLessonSlug === 'string';
  const updatedValid =
    typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt);
  return completedValid && lastValid && updatedValid;
}

export function parseProgress(raw: string | null): ProgressStore {
  if (!raw) {
    return createEmptyProgress();
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') {
      return createEmptyProgress();
    }
    const obj = parsed as Record<string, unknown>;
    if (obj.version !== 1 || !obj.courses || typeof obj.courses !== 'object') {
      return createEmptyProgress();
    }
    const courses: Record<string, CourseProgressRecord> = {};
    for (const [slug, record] of Object.entries(obj.courses as Record<string, unknown>)) {
      if (isValidRecord(record)) {
        courses[slug] = {
          completedLessons: Array.from(new Set(record.completedLessons)),
          lastLessonSlug: record.lastLessonSlug,
          updatedAt: record.updatedAt,
        };
      }
    }
    return {
      version: 1,
      courses,
    };
  } catch {
    return createEmptyProgress();
  }
}

export function loadProgress(): ProgressStore {
  if (typeof window === 'undefined') {
    return createEmptyProgress();
  }
  try {
    return parseProgress(window.localStorage.getItem(PROGRESS_STORAGE_KEY));
  } catch {
    return createEmptyProgress();
  }
}

export function saveProgress(store: ProgressStore): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(store));
  } catch {
    return;
  }
}

export function toggleLessonComplete(
  store: ProgressStore,
  courseSlug: string,
  lessonSlug: string,
  now: number = Date.now(),
): ProgressStore {
  const existing = store.courses[courseSlug] ?? {
    completedLessons: [],
    lastLessonSlug: null,
    updatedAt: 0,
  };
  const alreadyCompleted = existing.completedLessons.includes(lessonSlug);
  const completedLessons = alreadyCompleted
    ? existing.completedLessons.filter((slug) => slug !== lessonSlug)
    : [...existing.completedLessons, lessonSlug];

  return {
    version: 1,
    courses: {
      ...store.courses,
      [courseSlug]: {
        completedLessons,
        lastLessonSlug: lessonSlug,
        updatedAt: now,
      },
    },
  };
}

export function markLessonVisited(
  store: ProgressStore,
  courseSlug: string,
  lessonSlug: string,
  now: number = Date.now(),
): ProgressStore {
  const existing = store.courses[courseSlug];
  if (existing && existing.lastLessonSlug === lessonSlug) {
    return store;
  }
  return {
    version: 1,
    courses: {
      ...store.courses,
      [courseSlug]: {
        completedLessons: existing ? [...existing.completedLessons] : [],
        lastLessonSlug: lessonSlug,
        updatedAt: now,
      },
    },
  };
}

export function getCourseStats(
  store: ProgressStore,
  courseSlug: string,
  validLessonSlugs: string[],
): CourseProgressStats {
  const totalCount = validLessonSlugs.length;
  const fallbackSlug = validLessonSlugs[0] ?? '';
  const record = store.courses[courseSlug];
  if (!record || totalCount === 0) {
    return {
      completedCount: 0,
      totalCount,
      percent: 0,
      resumeLessonSlug: fallbackSlug,
    };
  }

  const validSet = new Set(validLessonSlugs);
  const completedValid = record.completedLessons.filter((slug) => validSet.has(slug));
  const completedSet = new Set(completedValid);
  const completedCount = completedSet.size;
  const percent = Math.round((completedCount / totalCount) * 100);

  let resumeLessonSlug = fallbackSlug;
  if (record.lastLessonSlug && validSet.has(record.lastLessonSlug)) {
    resumeLessonSlug = record.lastLessonSlug;
  } else {
    const firstIncomplete = validLessonSlugs.find((slug) => !completedSet.has(slug));
    if (firstIncomplete) {
      resumeLessonSlug = firstIncomplete;
    }
  }

  return {
    completedCount,
    totalCount,
    percent,
    resumeLessonSlug,
  };
}

export function getMostRecentCourse(
  store: ProgressStore,
  courses: CourseSummary[],
): RecentCourseInfo | null {
  let latest: { course: CourseSummary; updatedAt: number } | null = null;

  for (const course of courses) {
    const record = store.courses[course.slug];
    if (!record) {
      continue;
    }
    const validSet = new Set(course.lessonSlugs);
    const hasValidLast = record.lastLessonSlug !== null && validSet.has(record.lastLessonSlug);
    const hasValidCompleted = record.completedLessons.some((slug) => validSet.has(slug));
    if (!hasValidLast && !hasValidCompleted) {
      continue;
    }
    if (!latest || record.updatedAt > latest.updatedAt) {
      latest = { course, updatedAt: record.updatedAt };
    }
  }

  if (!latest) {
    return null;
  }

  const stats = getCourseStats(store, latest.course.slug, latest.course.lessonSlugs);
  return {
    course: latest.course,
    resumeLessonSlug: stats.resumeLessonSlug,
    percent: stats.percent,
    completedCount: stats.completedCount,
  };
}
