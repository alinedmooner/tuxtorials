/**
 * Specification of the SectionHeader component.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SectionHeader } from './SectionHeader.tsx';

describe('SectionHeader', () => {
  it('renders the index, label and heading device', () => {
    const { container } = render(
      <SectionHeader
        index="01"
        label="Cursos"
        title="Elige un camino"
        description="Seis temarios."
      />,
    );

    expect(container.querySelector('.al-section__index')).toHaveTextContent('01Cursos');
    expect(screen.getByRole('heading', { level: 2, name: 'Elige un camino' })).toHaveClass(
      'al-section__title',
    );
    expect(screen.getByText('Seis temarios.')).toHaveClass('al-section__desc');
  });

  it('supports a custom heading level and an action', () => {
    render(<SectionHeader title="Módulos" headingLevel={3} action={<a href="/x">Ver todo</a>} />);

    expect(screen.getByRole('heading', { level: 3, name: 'Módulos' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver todo' }).parentElement).toHaveClass(
      'al-section__action',
    );
  });
});
