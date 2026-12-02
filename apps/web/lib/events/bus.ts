/**
 * In-process domain events (Observer). Learning actions publish what
 * happened; side effects (analytics, certificates, emails) subscribe without
 * the actions knowing about them.
 *
 * @packageDocumentation
 */

/** Events and their payloads. */
export interface DomainEvents {
  /** A learner enrolled in a course. */
  'course.enrolled': { userId: string; courseKey: string };
  /** A learner completed a lesson. */
  'lesson.completed': { userId: string; lessonKey: string; courseKey: string };
  /** A learner completed every lesson of a course. */
  'course.completed': { userId: string; courseKey: string };
}

/** Name of an event. */
export type EventName = keyof DomainEvents;

/** A subscriber of an event. */
export type Listener<E extends EventName> = (payload: DomainEvents[E]) => void | Promise<void>;

/** The bus. */
export interface EventBus {
  /**
   * Registers a listener.
   *
   * @param event - Event name.
   * @param listener - Called with each payload.
   * @returns A function that removes the listener.
   */
  subscribe<E extends EventName>(event: E, listener: Listener<E>): () => void;
  /**
   * Delivers an event to every listener; a failing listener does not stop
   * the others.
   *
   * @param event - Event name.
   * @param payload - Event payload.
   */
  publish<E extends EventName>(event: E, payload: DomainEvents[E]): Promise<void>;
}

/**
 * Creates an event bus.
 *
 * @param options - Bus options.
 * @param options.onError - Reports listener failures.
 * @returns The bus.
 */
export function createEventBus({
  onError = (error: unknown) => console.error(error),
} = {}): EventBus {
  const listeners = new Map<EventName, Set<Listener<EventName>>>();
  return {
    subscribe(event, listener) {
      const set = listeners.get(event) ?? new Set();
      set.add(listener as Listener<EventName>);
      listeners.set(event, set);
      return () => set.delete(listener as Listener<EventName>);
    },
    async publish(event, payload) {
      const results = await Promise.allSettled(
        [...(listeners.get(event) ?? [])].map(async (listener) => listener(payload)),
      );
      for (const result of results) if (result.status === 'rejected') onError(result.reason);
    },
  };
}
