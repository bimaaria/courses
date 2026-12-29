import type { Metadata } from 'next';
import { CatalogClient } from '@/components/CatalogClient';
import { getAllCourses } from '@/lib/courses';

export const metadata: Metadata = {
  title: 'SE Courses | Personal Software Engineering Library',
  description: 'Structured text and code courses for Go backend engineering and Flutter mobile development.',
};

export default function HomePage() {
  const courses = getAllCourses();
  const totalLessons = courses.reduce((sum, course) => sum + course.lessonCount, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <section className="max-w-2xl space-y-4">
        <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[var(--text-primary)] leading-tight">
          Software engineering courses
        </h1>
        <p className="text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
          Internal reading library of {courses.length} structured courses ({totalLessons} lessons total) covering backend and mobile systems using comparisons to TypeScript, Express, and Next.js.
        </p>
      </section>

      <CatalogClient courses={courses} />
    </div>
  );
}
