/**
 * Specification of the domain event subscribers.
 *
 * @packageDocumentation
 */
import { MemoryAnalytics } from '@tuxtorials/analytics';
import { MemoryEmailSender } from '@tuxtorials/email';
import { describe, expect, it } from 'vitest';

import { createEventBus } from './bus';
import { registerSubscribers } from './subscribers';

/**
 * A bus wired to in-memory adapters.
 *
 * @returns The bus and the adapters.
 */
function setup() {
  const bus = createEventBus();
  const analytics = new MemoryAnalytics();
  const email = new MemoryEmailSender();
  registerSubscribers(bus, {
    analytics,
    email,
    appUrl: 'https://tux.dev',
    findUser: async (id) => ({ id, name: 'Ada', email: 'ada@tux.test' }),
    courseTitle: (key) => (key === 'go/fundamentos' ? 'Fundamentos de Go' : key),
    certificateUrl: async (userId, courseKey) =>
      `https://tux.dev/certificados/${userId}-${courseKey.replace('/', '-')}`,
  });
  return { bus, analytics, email };
}

describe('subscribers', () => {
  it('tracks every learning event', async () => {
    const { bus, analytics } = setup();
    await bus.publish('course.enrolled', { userId: 'u1', courseKey: 'go/fundamentos' });
    await bus.publish('lesson.completed', {
      userId: 'u1',
      courseKey: 'go/fundamentos',
      lessonKey: 'go/fundamentos/intro/hola',
    });

    expect(analytics.events).toEqual([
      { name: 'course.enrolled', distinctId: 'u1', properties: { courseKey: 'go/fundamentos' } },
      {
        name: 'lesson.completed',
        distinctId: 'u1',
        properties: { courseKey: 'go/fundamentos', lessonKey: 'go/fundamentos/intro/hola' },
      },
    ]);
  });

  it('emails the learner when a course is completed', async () => {
    const { bus, email } = setup();
    await bus.publish('course.completed', { userId: 'u1', courseKey: 'go/fundamentos' });

    expect(email.sent).toHaveLength(1);
    expect(email.sent[0]).toMatchObject({
      to: 'ada@tux.test',
      subject: 'Has completado Fundamentos de Go',
    });
    expect(email.sent[0]?.text).toContain('https://tux.dev/certificados/u1-go-fundamentos');
  });
});
