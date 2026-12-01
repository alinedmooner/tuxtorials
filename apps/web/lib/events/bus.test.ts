/**
 * Specification of the in-process domain event bus.
 *
 * @packageDocumentation
 */
import { describe, expect, it, vi } from 'vitest';

import { createEventBus } from './bus';

describe('event bus', () => {
  it('delivers events to every subscriber of that type', async () => {
    const bus = createEventBus();
    const first = vi.fn<(payload: unknown) => void>();
    const second = vi.fn<(payload: unknown) => void>();
    bus.subscribe('lesson.completed', first);
    bus.subscribe('lesson.completed', second);

    await bus.publish('lesson.completed', {
      userId: 'u1',
      lessonKey: 'go/f/m/l',
      courseKey: 'go/f',
    });

    expect(first).toHaveBeenCalledWith({ userId: 'u1', lessonKey: 'go/f/m/l', courseKey: 'go/f' });
    expect(second).toHaveBeenCalledOnce();
  });

  it('keeps going when a subscriber fails', async () => {
    const bus = createEventBus({ onError: () => {} });
    const after = vi.fn<(payload: unknown) => void>();
    bus.subscribe('course.enrolled', () => {
      throw new Error('boom');
    });
    bus.subscribe('course.enrolled', after);

    await bus.publish('course.enrolled', { userId: 'u1', courseKey: 'go/f' });

    expect(after).toHaveBeenCalledOnce();
  });

  it('can unsubscribe', async () => {
    const bus = createEventBus();
    const listener = vi.fn<(payload: unknown) => void>();
    const unsubscribe = bus.subscribe('course.enrolled', listener);
    unsubscribe();

    await bus.publish('course.enrolled', { userId: 'u1', courseKey: 'go/f' });

    expect(listener).not.toHaveBeenCalled();
  });
});
