/**
 * Specification of the Tag component.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Tag } from './Tag.tsx';

describe('Tag', () => {
  it('is static text without handlers', () => {
    render(<Tag>Python</Tag>);

    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Python')).toHaveClass('al-tag__label');
  });

  it('is a toggle button when clickable', async () => {
    const onClick = vi.fn<() => void>();
    render(
      <Tag selected onClick={onClick}>
        Rust
      </Tag>,
    );
    const button = screen.getByRole('button', { name: 'Rust' });

    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveClass('al-tag--clickable', 'al-tag--selected');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('offers a remove button that does not trigger the tag click', async () => {
    const onClick = vi.fn<() => void>();
    const onRemove = vi.fn<() => void>();
    render(
      <Tag onRemove={onRemove} onClick={onClick}>
        Go
      </Tag>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Quitar Go' }));
    expect(onRemove).toHaveBeenCalledOnce();
    expect(onClick).not.toHaveBeenCalled();
  });
});
