/**
 * Specification of the code block with copy button.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { CodeBlock } from './code-block';

describe('CodeBlock', () => {
  it('copies the code and announces it', async () => {
    const user = userEvent.setup();
    render(
      <CodeBlock data-language="python">
        <code>print(&quot;hola&quot;)</code>
      </CodeBlock>,
    );

    expect(screen.getByText('python')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Copiar código' }));

    await expect(navigator.clipboard.readText()).resolves.toBe('print("hola")');
    expect(screen.getByRole('status')).toHaveTextContent('Copiado');
  });
});
