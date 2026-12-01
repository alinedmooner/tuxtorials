/**
 * Specification of the table of contents.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Toc } from './toc';

describe('Toc', () => {
  it('links the headings of the lesson', () => {
    render(
      <Toc
        items={[
          { title: 'Inferencia', url: '#inferencia', depth: 2 },
          { title: 'Arrays', url: '#arrays', depth: 3 },
        ]}
      />,
    );

    expect(screen.getByRole('navigation', { name: 'En esta lección' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Arrays' })).toHaveAttribute('href', '#arrays');
    expect(screen.getByRole('link', { name: 'Arrays' }).closest('li')).toHaveAttribute(
      'data-depth',
      '3',
    );
  });

  it('renders nothing without headings', () => {
    const { container } = render(<Toc items={[]} />);

    expect(container).toBeEmptyDOMElement();
  });
});
