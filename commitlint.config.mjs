/**
 * Commitlint configuration: Conventional Commits in English, enforced in the
 * `commit-msg` git hook. AI attribution trailers are rejected.
 *
 * @type {import('@commitlint/types').UserConfig}
 */
export default {
  extends: ['@commitlint/config-conventional'],
  plugins: [
    {
      rules: {
        /**
         * Rejects `Co-Authored-By` trailers that credit an AI assistant.
         *
         * @param {import('@commitlint/types').Commit} commit - Parsed commit message.
         * @returns {[boolean, string]} Whether the rule passes and the error message.
         */
        'no-ai-coauthor': (commit) => [
          !/co-authored-by:.*(claude|anthropic|copilot|openai)/i.test(commit.raw ?? ''),
          'AI co-author trailers are not allowed',
        ],
      },
    },
  ],
  rules: {
    'no-ai-coauthor': [2, 'always'],
    'body-max-line-length': [1, 'always', 100],
  },
};
