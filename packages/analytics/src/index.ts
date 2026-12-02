/**
 * Product analytics (Ports & Adapters + Null Object). The app tracks domain
 * events through `Analytics`; without configuration nothing leaves the
 * server. Analytics never throws into the app.
 *
 * @packageDocumentation
 */

/** An analytics event. */
export interface AnalyticsEvent {
  /** Event name, e.g. `lesson.completed`. */
  name: string;
  /** Who did it (the user id). */
  distinctId: string;
  /** Extra properties. */
  properties?: Record<string, unknown>;
}

/** Port: records events. */
export interface Analytics {
  /**
   * Records an event. Never throws.
   *
   * @param event - The event.
   */
  track(event: AnalyticsEvent): Promise<void>;
}

/** Null Object: records nothing. */
export class NoopAnalytics implements Analytics {
  /**
   * Ignores the event.
   *
   * @param _event - The event, discarded.
   */
  async track(_event: AnalyticsEvent): Promise<void> {}
}

/** Test adapter: keeps events in memory. */
export class MemoryAnalytics implements Analytics {
  /** Events recorded so far. */
  readonly events: AnalyticsEvent[] = [];

  /**
   * Records the event.
   *
   * @param event - The event.
   */
  async track(event: AnalyticsEvent): Promise<void> {
    this.events.push(event);
  }
}

/** PostHog adapter over its HTTP capture API (no SDK needed on the server). */
export class PostHogAnalytics implements Analytics {
  readonly #apiKey: string;
  readonly #host: string;
  readonly #fetch: typeof fetch;

  /**
   * Creates the adapter.
   *
   * @param apiKey - Project API key.
   * @param host - Ingestion host, e.g. `https://eu.i.posthog.com`.
   * @param fetchFn - `fetch`, injectable for tests.
   */
  constructor(apiKey: string, host: string, fetchFn: typeof fetch = (...args) => fetch(...args)) {
    this.#apiKey = apiKey;
    this.#host = host.replace(/\/+$/, '');
    this.#fetch = fetchFn;
  }

  /**
   * Sends the event; failures are reported, not thrown.
   *
   * @param event - The event.
   */
  async track(event: AnalyticsEvent): Promise<void> {
    try {
      await this.#fetch(`${this.#host}/i/v0/e/`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          api_key: this.#apiKey,
          event: event.name,
          distinct_id: event.distinctId,
          properties: event.properties ?? {},
        }),
      });
    } catch (error) {
      console.warn('Analytics event dropped:', error);
    }
  }
}
