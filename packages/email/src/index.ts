/**
 * Transactional email (Ports & Adapters): the app depends on `EmailSender`;
 * development logs to the console, tests keep messages in memory, and
 * production sends through Resend when `RESEND_API_KEY` is set.
 *
 * Templates are plain functions that return the subject, a text body and an
 * HTML body; user input is escaped in the HTML.
 *
 * @packageDocumentation
 */

/** A message ready to send. */
export interface EmailMessage {
  /** Recipient address. */
  to: string;
  /** Subject line. */
  subject: string;
  /** Plain-text body. */
  text: string;
  /** HTML body. */
  html: string;
}

/** A rendered template (no recipient yet). */
export type EmailContent = Omit<EmailMessage, 'to'>;

/** Port: sends messages. */
export interface EmailSender {
  /**
   * Sends a message.
   *
   * @param message - The message.
   * @throws Error when the provider rejects it.
   */
  send(message: EmailMessage): Promise<void>;
}

/**
 * Escapes text for HTML.
 *
 * @param value - Untrusted text.
 * @returns Safe HTML text.
 */
function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Wraps paragraphs in a minimal, design-system-flavoured HTML document.
 *
 * @param paragraphs - Already escaped paragraphs.
 * @returns HTML.
 */
function layout(paragraphs: string[]): string {
  const body = paragraphs
    .map((paragraph) => `<p style="margin:0 0 16px">${paragraph}</p>`)
    .join('');
  return `<!doctype html><html lang="es"><body style="margin:0;padding:32px;background:#fafafa;color:#000;font:16px/1.5 Helvetica,Arial,sans-serif"><div style="max-width:560px;margin:0 auto;padding:32px;background:#fff;border:1px solid #e5e5e5;border-radius:12px"><p style="margin:0 0 24px;font-weight:900">tuxtorials</p>${body}</div></body></html>`;
}

/**
 * Welcome message after sign-up.
 *
 * @param input - Template data.
 * @param input.name - Learner's name.
 * @param input.appUrl - Origin of the app.
 * @returns The rendered email.
 */
export function welcomeEmail({ name, appUrl }: { name: string; appUrl: string }): EmailContent {
  const catalogue = `${appUrl}/cursos`;
  return {
    subject: 'Te damos la bienvenida a tuxtorials',
    text: `Hola, ${name}.\n\nTu cuenta está lista. Elige un curso y empieza por la primera lección:\n${catalogue}\n\ntuxtorials`,
    html: layout([
      `Hola, ${escapeHtml(name)}.`,
      'Tu cuenta está lista. Elige un curso y empieza por la primera lección.',
      `<a href="${escapeHtml(catalogue)}" style="color:#000">Ver cursos</a>`,
    ]),
  };
}

/**
 * Congratulations when a course is completed.
 *
 * @param input - Template data.
 * @param input.name - Learner's name.
 * @param input.courseTitle - Course title.
 * @param input.certificateUrl - Public URL of the certificate.
 * @returns The rendered email.
 */
export function courseCompletedEmail({
  name,
  courseTitle,
  certificateUrl,
}: {
  name: string;
  courseTitle: string;
  certificateUrl: string;
}): EmailContent {
  return {
    subject: `Has completado ${courseTitle}`,
    text: `Hola, ${name}.\n\nHas terminado ${courseTitle}. Tu certificado:\n${certificateUrl}\n\ntuxtorials`,
    html: layout([
      `Hola, ${escapeHtml(name)}.`,
      `Has terminado ${escapeHtml(courseTitle)}.`,
      `<a href="${escapeHtml(certificateUrl)}" style="color:#000">Ver el certificado</a>`,
    ]),
  };
}

/** Test adapter: keeps messages in memory. */
export class MemoryEmailSender implements EmailSender {
  /** Messages sent so far. */
  readonly sent: EmailMessage[] = [];

  /**
   * Records the message.
   *
   * @param message - The message.
   */
  async send(message: EmailMessage): Promise<void> {
    this.sent.push(message);
  }
}

/** Development adapter: logs the message instead of sending it. */
export class ConsoleEmailSender implements EmailSender {
  readonly #log: (line: string) => void;

  /**
   * Creates the sender.
   *
   * @param log - Output function.
   */
  constructor(log: (line: string) => void = (line) => console.info(line)) {
    this.#log = log;
  }

  /**
   * Logs the message.
   *
   * @param message - The message.
   */
  async send(message: EmailMessage): Promise<void> {
    this.#log(`[email] ${message.to} · ${message.subject}\n${message.text}`);
  }
}

/** Production adapter: Resend's HTTP API. */
export class ResendEmailSender implements EmailSender {
  readonly #apiKey: string;
  readonly #from: string;
  readonly #fetch: typeof fetch;

  /**
   * Creates the sender.
   *
   * @param apiKey - Resend API key.
   * @param from - Sender, e.g. `tuxtorials <hola@tuxtorials.dev>`.
   * @param fetchFn - `fetch`, injectable for tests.
   */
  constructor(apiKey: string, from: string, fetchFn: typeof fetch = (...args) => fetch(...args)) {
    this.#apiKey = apiKey;
    this.#from = from;
    this.#fetch = fetchFn;
  }

  /**
   * Sends the message.
   *
   * @param message - The message.
   * @throws Error with the HTTP status when Resend rejects it.
   */
  async send(message: EmailMessage): Promise<void> {
    const response = await this.#fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${this.#apiKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: this.#from,
        to: [message.to],
        subject: message.subject,
        text: message.text,
        html: message.html,
      }),
    });
    if (!response.ok) throw new Error(`Resend rejected the email (${response.status}).`);
  }
}
