export interface CourseSectionMeta {
  id: string;
  title: string;
  order: number;
}

export interface CourseMeta {
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  level: string;
  summary: string;
  prerequisites: string[];
  outcomes: string[];
  tags: string[];
  sections: CourseSectionMeta[];
}

export interface LessonMeta {
  slug: string;
  title: string;
  section: string;
  order: number;
  summary: string;
  readingMinutes: number;
  numberLabel: string;
}

export interface CourseSectionGroup {
  section: CourseSectionMeta;
  lessons: LessonMeta[];
}

export interface CourseSummary extends CourseMeta {
  lessonCount: number;
  totalReadingMinutes: number;
  firstLessonSlug: string;
  lessonSlugs: string[];
  lessonTitles: string[];
}

export interface CourseDetail extends CourseSummary {
  groupedSections: CourseSectionGroup[];
  lessons: LessonMeta[];
}

export interface LessonDetail {
  meta: LessonMeta;
  course: CourseDetail;
  content: string;
  prevLesson: LessonMeta | null;
  nextLesson: LessonMeta | null;
}

export interface CourseProgressRecord {
  completedLessons: string[];
  lastLessonSlug: string | null;
  updatedAt: number;
}

export interface ProgressStore {
  version: 1;
  courses: Record<string, CourseProgressRecord>;
}

export interface CourseProgressStats {
  completedCount: number;
  totalCount: number;
  percent: number;
  resumeLessonSlug: string;
}

export interface RecentCourseInfo {
  course: CourseSummary;
  resumeLessonSlug: string;
  percent: number;
  completedCount: number;
}
