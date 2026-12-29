import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LessonShell } from '@/components/LessonShell';
import { getAllLessonParams, getLessonBySlug } from '@/lib/courses';
import { renderMdxContent } from '@/lib/mdx';

interface LessonPageProps {
  params: Promise<{ slug: string; lesson: string }>;
}

export function generateStaticParams() {
  return getAllLessonParams();
}

export async function generateMetadata({ params }: LessonPageProps): Promise<Metadata> {
  const { slug, lesson } = await params;
  const detail = getLessonBySlug(slug, lesson);
  if (!detail) {
    return { title: 'Lesson not found | SE Courses' };
  }
  return {
    title: `${detail.meta.title} | ${detail.course.shortTitle}`,
    description: detail.meta.summary,
  };
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { slug, lesson } = await params;
  const detail = getLessonBySlug(slug, lesson);
  if (!detail) {
    notFound();
  }

  const section = detail.course.sections.find((item) => item.id === detail.meta.section);
  const sectionTitle = section ? section.title : detail.meta.section;
  const renderedContent = await renderMdxContent(detail.content);

  return (
    <LessonShell
      course={detail.course}
      lesson={detail.meta}
      sectionTitle={sectionTitle}
      prevLesson={detail.prevLesson}
      nextLesson={detail.nextLesson}
    >
      {renderedContent}
    </LessonShell>
  );
}
