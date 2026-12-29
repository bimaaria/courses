import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import type {
  CourseDetail,
  CourseMeta,
  CourseSectionGroup,
  CourseSectionMeta,
  CourseSummary,
  LessonDetail,
  LessonMeta,
} from '@/lib/types';

const DEFAULT_COURSES_DIR = path.join(process.cwd(), 'content', 'courses');
const WORDS_PER_MINUTE = 220;

interface ParsedLessonFile {
  slug: string;
  title: string;
  section: string;
  order: number;
  summary: string;
  readingMinutes: number;
  content: string;
}

function estimateReadingMinutes(markdown: string): number {
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, ' ');
  const words = withoutCode
    .replace(/[#*_`>|[\]()-]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function validateCourseMeta(raw: unknown, folderName: string): CourseMeta {
  if (!raw || typeof raw !== 'object') {
    throw new Error(`Invalid course.json in ${folderName}: expected an object.`);
  }
  const obj = raw as Record<string, unknown>;
  if (!isNonEmptyString(obj.slug) || !isNonEmptyString(obj.title) || !isNonEmptyString(obj.shortTitle)) {
    throw new Error(`Invalid course.json in ${folderName}: missing slug, title, or shortTitle.`);
  }
  if (!isNonEmptyString(obj.category) || !isNonEmptyString(obj.level) || !isNonEmptyString(obj.summary)) {
    throw new Error(`Invalid course.json in ${folderName}: missing category, level, or summary.`);
  }
  if (!isStringArray(obj.prerequisites) || !isStringArray(obj.outcomes) || !isStringArray(obj.tags)) {
    throw new Error(`Invalid course.json in ${folderName}: prerequisites, outcomes, and tags must be string arrays.`);
  }
  if (!Array.isArray(obj.sections) || obj.sections.length === 0) {
    throw new Error(`Invalid course.json in ${folderName}: sections must be a non-empty array.`);
  }

  const sectionIds = new Set<string>();
  const sections: CourseSectionMeta[] = obj.sections.map((sec) => {
    if (!sec || typeof sec !== 'object') {
      throw new Error(`Invalid section in ${folderName}/course.json.`);
    }
    const secObj = sec as Record<string, unknown>;
    if (!isNonEmptyString(secObj.id) || !isNonEmptyString(secObj.title) || typeof secObj.order !== 'number') {
      throw new Error(`Invalid section fields in ${folderName}/course.json.`);
    }
    if (sectionIds.has(secObj.id)) {
      throw new Error(`Duplicate section id "${secObj.id}" in ${folderName}/course.json.`);
    }
    sectionIds.add(secObj.id);
    return {
      id: secObj.id,
      title: secObj.title,
      order: secObj.order,
    };
  });

  sections.sort((a, b) => a.order - b.order);

  return {
    slug: obj.slug,
    title: obj.title,
    shortTitle: obj.shortTitle,
    category: obj.category,
    level: obj.level,
    summary: obj.summary,
    prerequisites: obj.prerequisites,
    outcomes: obj.outcomes,
    tags: obj.tags,
    sections,
  };
}

function readCourseLessons(courseDir: string, meta: CourseMeta): ParsedLessonFile[] {
  const validSections = new Set(meta.sections.map((s) => s.id));
  const files = fs
    .readdirSync(courseDir)
    .filter((file) => file.endsWith('.mdx'))
    .sort();

  const seenSlugs = new Set<string>();
  const parsed: ParsedLessonFile[] = [];

  for (const file of files) {
    const filePath = path.join(courseDir, file);
    const raw = fs.readFileSync(filePath, 'utf8');
    const { data, content } = matter(raw);

    if (!isNonEmptyString(data.title) || !isNonEmptyString(data.slug) || !isNonEmptyString(data.section)) {
      throw new Error(`Invalid frontmatter in ${meta.slug}/${file}: missing title, slug, or section.`);
    }
    if (typeof data.order !== 'number' || !Number.isFinite(data.order)) {
      throw new Error(`Invalid frontmatter in ${meta.slug}/${file}: order must be a number.`);
    }
    if (!isNonEmptyString(data.summary)) {
      throw new Error(`Invalid frontmatter in ${meta.slug}/${file}: missing summary.`);
    }
    if (!validSections.has(data.section)) {
      throw new Error(`Unknown section "${data.section}" in ${meta.slug}/${file}.`);
    }
    if (seenSlugs.has(data.slug)) {
      throw new Error(`Duplicate lesson slug "${data.slug}" in course "${meta.slug}".`);
    }
    seenSlugs.add(data.slug);

    parsed.push({
      slug: data.slug,
      title: data.title,
      section: data.section,
      order: data.order,
      summary: data.summary,
      readingMinutes: estimateReadingMinutes(content),
      content,
    });
  }

  if (parsed.length === 0) {
    throw new Error(`Course "${meta.slug}" has no .mdx lessons.`);
  }

  return parsed;
}

function buildCourseStructure(courseDir: string, folderName: string): {
  detail: CourseDetail;
  lessonContents: Map<string, string>;
} {
  const metaPath = path.join(courseDir, 'course.json');
  const rawMeta = JSON.parse(fs.readFileSync(metaPath, 'utf8')) as unknown;
  const meta = validateCourseMeta(rawMeta, folderName);
  const parsedLessons = readCourseLessons(courseDir, meta);

  const sectionOrderMap = new Map<string, number>(
    meta.sections.map((section) => [section.id, section.order]),
  );

  parsedLessons.sort((a, b) => {
    const secDiff = (sectionOrderMap.get(a.section) ?? 0) - (sectionOrderMap.get(b.section) ?? 0);
    if (secDiff !== 0) {
      return secDiff;
    }
    return a.order - b.order;
  });

  const lessonContents = new Map<string, string>();
  const lessons: LessonMeta[] = parsedLessons.map((item, idx) => {
    lessonContents.set(item.slug, item.content);
    return {
      slug: item.slug,
      title: item.title,
      section: item.section,
      order: item.order,
      summary: item.summary,
      readingMinutes: item.readingMinutes,
      numberLabel: String(idx + 1).padStart(2, '0'),
    };
  });

  const groupedSections: CourseSectionGroup[] = meta.sections
    .map((section) => ({
      section,
      lessons: lessons.filter((lesson) => lesson.section === section.id),
    }))
    .filter((group) => group.lessons.length > 0);

  const totalReadingMinutes = lessons.reduce((sum, lesson) => sum + lesson.readingMinutes, 0);

  const detail: CourseDetail = {
    ...meta,
    lessonCount: lessons.length,
    totalReadingMinutes,
    firstLessonSlug: lessons[0].slug,
    lessonSlugs: lessons.map((lesson) => lesson.slug),
    lessonTitles: lessons.map((lesson) => lesson.title),
    groupedSections,
    lessons,
  };

  return { detail, lessonContents };
}

function toCourseSummary(detail: CourseDetail): CourseSummary {
  return {
    slug: detail.slug,
    title: detail.title,
    shortTitle: detail.shortTitle,
    category: detail.category,
    level: detail.level,
    summary: detail.summary,
    prerequisites: detail.prerequisites,
    outcomes: detail.outcomes,
    tags: detail.tags,
    sections: detail.sections,
    lessonCount: detail.lessonCount,
    totalReadingMinutes: detail.totalReadingMinutes,
    firstLessonSlug: detail.firstLessonSlug,
    lessonSlugs: detail.lessonSlugs,
    lessonTitles: detail.lessonTitles,
  };
}

export function getAllCourseSlugs(rootDir: string = DEFAULT_COURSES_DIR): string[] {
  if (!fs.existsSync(rootDir)) {
    return [];
  }
  return fs
    .readdirSync(rootDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .filter((entry) => fs.existsSync(path.join(rootDir, entry.name, 'course.json')))
    .map((entry) => entry.name)
    .sort();
}

export function getAllCourses(rootDir: string = DEFAULT_COURSES_DIR): CourseSummary[] {
  const slugs = getAllCourseSlugs(rootDir);
  return slugs
    .map((slug) => buildCourseStructure(path.join(rootDir, slug), slug).detail)
    .map(toCourseSummary)
    .sort((a, b) => a.title.localeCompare(b.title));
}

export function getCourseBySlug(slug: string, rootDir: string = DEFAULT_COURSES_DIR): CourseDetail | null {
  const courseDir = path.join(rootDir, slug);
  if (!fs.existsSync(path.join(courseDir, 'course.json'))) {
    return null;
  }
  return buildCourseStructure(courseDir, slug).detail;
}

export function getLessonBySlug(
  courseSlug: string,
  lessonSlug: string,
  rootDir: string = DEFAULT_COURSES_DIR,
): LessonDetail | null {
  const courseDir = path.join(rootDir, courseSlug);
  if (!fs.existsSync(path.join(courseDir, 'course.json'))) {
    return null;
  }
  const { detail, lessonContents } = buildCourseStructure(courseDir, courseSlug);
  const index = detail.lessons.findIndex((item) => item.slug === lessonSlug);
  if (index === -1) {
    return null;
  }
  const meta = detail.lessons[index];
  const content = lessonContents.get(meta.slug) ?? '';
  return {
    meta,
    course: detail,
    content,
    prevLesson: index > 0 ? detail.lessons[index - 1] : null,
    nextLesson: index < detail.lessons.length - 1 ? detail.lessons[index + 1] : null,
  };
}

export function getAllLessonParams(
  rootDir: string = DEFAULT_COURSES_DIR,
): Array<{ slug: string; lesson: string }> {
  const slugs = getAllCourseSlugs(rootDir);
  const params: Array<{ slug: string; lesson: string }> = [];
  for (const slug of slugs) {
    const course = getCourseBySlug(slug, rootDir);
    if (!course) {
      continue;
    }
    for (const lesson of course.lessons) {
      params.push({ slug: course.slug, lesson: lesson.slug });
    }
  }
  return params;
}
