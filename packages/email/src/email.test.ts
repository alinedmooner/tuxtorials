/**
 * Specification of the email templates and senders.
 *
 * @packageDocumentation
 */
import { describe, expect, it, vi } from 'vitest';

import {
  ConsoleEmailSender,
  MemoryEmailSender,
  ResendEmailSender,
  courseCompletedEmail,
  welcomeEmail,
} from './index.ts';

describe('templates', () => {
  it('welcomes a new learner in Spanish, in text and HTML', () => {
    const email = welcomeEmail({ name: 'Ada <script>', appUrl: 'https://tux.dev' });

    expect(email.subject).toBe('Te damos la bienvenida a tuxtorials');
    expect(email.text).toContain('Hola, Ada <script>.');
    expect(email.text).toContain('https://tux.dev/cursos');
    expect(email.html).toContain('Ada &lt;script&gt;');
    expect(email.html).not.toContain('<script>');
  });

  it('congratulates on a finished course with the certificate link', () => {
    const email = courseCompletedEmail({
      name: 'Ada',
      courseTitle: 'Fundamentos de Go',
      certificateUrl: 'https://tux.dev/c/1',
    });

    expect(email.subject).toBe('Has completado Fundamentos de Go');
    expect(email.text).toContain('https://tux.dev/c/1');
  });
});

describe('senders', () => {
  it('keeps sent messages in memory for tests', async () => {
    const sender = new MemoryEmailSender();
    await sender.send({ to: 'a@tux.test', ...welcomeEmail({ name: 'A', appUrl: 'http://x' }) });

    expect(sender.sent.map((message) => message.to)).toEqual(['a@tux.test']);
  });

  it('logs messages in development instead of sending them', async () => {
    const log = vi.fn<(line: string) => void>();
    await new ConsoleEmailSender(log).send({
      to: 'a@tux.test',
      subject: 'Hola',
      text: 'Texto',
      html: '<p>Texto</p>',
    });

    expect(log).toHaveBeenCalledWith(expect.stringContaining('a@tux.test · Hola'));
  });

  it('posts to the Resend API', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => Response.json({ id: 'e1' }));
    const sender = new ResendEmailSender('re_key', 'tuxtorials <hola@tux.dev>', fetchMock);
    await sender.send({ to: 'a@tux.test', subject: 'Hola', text: 'T', html: '<p>T</p>' });

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://api.resend.com/emails');
    expect(new Headers(init?.headers).get('authorization')).toBe('Bearer re_key');
    expect(JSON.parse(String(init?.body))).toMatchObject({
      from: 'tuxtorials <hola@tux.dev>',
      to: ['a@tux.test'],
    });
  });

  it('fails loudly when Resend rejects the message', async () => {
    const sender = new ResendEmailSender(
      'k',
      'f@tux.dev',
      async () => new Response('nope', { status: 422 }),
    );

    await expect(sender.send({ to: 'a', subject: 's', text: 't', html: 'h' })).rejects.toThrow(
      /422/,
    );
  });
});
