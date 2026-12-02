/**
 * Specification of the analytics adapters.
 *
 * @packageDocumentation
 */
import { describe, expect, it, vi } from 'vitest';

import { MemoryAnalytics, NoopAnalytics, PostHogAnalytics } from './index.ts';

describe('analytics', () => {
  it('does nothing by default', async () => {
    await expect(
      new NoopAnalytics().track({ name: 'lesson.completed', distinctId: 'u1' }),
    ).resolves.toBeUndefined();
  });

  it('records events in memory for tests', async () => {
    const analytics = new MemoryAnalytics();
    await analytics.track({
      name: 'course.enrolled',
      distinctId: 'u1',
      properties: { course: 'go/f' },
    });

    expect(analytics.events).toEqual([
      { name: 'course.enrolled', distinctId: 'u1', properties: { course: 'go/f' } },
    ]);
  });

  it('captures events through the PostHog HTTP API', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response('{}'));
    await new PostHogAnalytics('phc_key', 'https://eu.i.posthog.com', fetchMock).track({
      name: 'lesson.completed',
      distinctId: 'u1',
      properties: { lesson: 'go/f/m/l' },
    });

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://eu.i.posthog.com/i/v0/e/');
    expect(JSON.parse(String(init?.body))).toMatchObject({
      api_key: 'phc_key',
      event: 'lesson.completed',
      distinct_id: 'u1',
      properties: { lesson: 'go/f/m/l' },
    });
  });

  it('never breaks the app when PostHog is down', async () => {
    const analytics = new PostHogAnalytics('k', 'https://ph.test', async () => {
      throw new Error('offline');
    });

    await expect(analytics.track({ name: 'x', distinctId: 'u' })).resolves.toBeUndefined();
  });
});
