/**
 * Components used to render lesson MDX: the code block with copy button
 * replaces Shiki's bare `<pre>`.
 *
 * @packageDocumentation
 */
import type { MDXComponents } from 'mdx/types';

import { CodeBlock } from '@/components/course/code-block';

/** MDX component map for lessons. */
export const lessonComponents: MDXComponents = {
  pre: CodeBlock,
};
