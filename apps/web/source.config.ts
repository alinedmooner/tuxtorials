/**
 * fumadocs-mdx configuration: the course content collections and the MDX
 * pipeline (Shiki highlighting with light and dark themes).
 *
 * Frontmatter and `meta.json` files are validated at build time with the
 * schemas of `@tuxtorials/content`, so invalid content fails the build.
 *
 * @packageDocumentation
 */
import { lessonFrontmatterSchema, metaSchema } from '@tuxtorials/content';
import { defineConfig, defineDocs } from 'fumadocs-mdx/config';

/** Spanish course content (track/course/module/lesson). */
export const lessonsEs = defineDocs({
  dir: '../../content/es',
  docs: { schema: lessonFrontmatterSchema },
  meta: { schema: metaSchema },
});

/**
 * Shiki transformer that records the block's language on `<pre>`, so the
 * code block can label it.
 */
const languageAttribute = {
  name: 'tuxtorials:language-attribute',
  /**
   * Adds `data-language` to the `<pre>` element.
   *
   * @param node - The `<pre>` HAST node.
   */
  pre(this: { options: { lang: string } }, node: { properties: Record<string, unknown> }) {
    node.properties['data-language'] = this.options.lang;
  },
};

export default defineConfig({
  mdxOptions: {
    rehypeCodeOptions: {
      themes: { light: 'github-light', dark: 'github-dark' },
      transformers: [languageAttribute],
    },
  },
});
