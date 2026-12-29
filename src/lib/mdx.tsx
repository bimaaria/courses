import type { ComponentPropsWithoutRef, ReactElement } from 'react';
import * as runtime from 'react/jsx-runtime';
import { evaluate } from '@mdx-js/mdx';
import rehypePrettyCode from 'rehype-pretty-code';
import remarkGfm from 'remark-gfm';
import { CodeBlock } from '@/components/CodeBlock';

function resolveAssetSrc(src: unknown): string | undefined {
  if (typeof src !== 'string') {
    return undefined;
  }
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
  if (src.startsWith('/') && !src.startsWith('//') && basePath && !src.startsWith(basePath)) {
    return `${basePath}${src}`;
  }
  return src;
}

const mdxComponents = {
  h1: (props: ComponentPropsWithoutRef<'h2'>) => <h2 {...props} />,
  pre: (props: ComponentPropsWithoutRef<'pre'> & { 'data-language'?: string }) => (
    <CodeBlock {...props} />
  ),
  table: (props: ComponentPropsWithoutRef<'table'>) => (
    <div className="table-scroll">
      <table {...props} />
    </div>
  ),
  img: ({ src, alt = '', ...props }: ComponentPropsWithoutRef<'img'>) => (
    <img
      {...props}
      src={resolveAssetSrc(src)}
      alt={alt}
      loading="lazy"
      className="max-w-full h-auto rounded-lg border border-[var(--border-subtle)] my-6"
    />
  ),
};

export async function renderMdxContent(source: string): Promise<ReactElement> {
  const { default: MDXContent } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      [
        rehypePrettyCode,
        {
          theme: 'github-dark-default',
          keepBackground: false,
        },
      ],
    ],
  });

  return <MDXContent components={mdxComponents} />;
}
