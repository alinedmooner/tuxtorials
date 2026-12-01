/**
 * Specification of the search dialog.
 *
 * @packageDocumentation
 */
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SearchDialog } from './search-dialog';

/**
 * Stubs `fetch` with a fixed search response.
 *
 * @param results - Results the API returns.
 * @returns The mock, to inspect calls.
 */
function stubSearch(results: unknown[]) {
  const fetchMock = vi.fn<typeof fetch>(async () => Response.json(results));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('SearchDialog', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('opens from its button and with Ctrl+K', async () => {
    const user = userEvent.setup();
    render(<SearchDialog />);

    await user.click(screen.getByRole('button', { name: 'Buscar' }));
    expect(screen.getByRole('dialog', { name: 'Buscar lecciones' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();

    await user.keyboard('{Control>}k{/Control}');
    expect(screen.getByRole('dialog', { name: 'Buscar lecciones' })).toBeInTheDocument();
  });

  it('queries the search API and links the results', async () => {
    const fetchMock = stubSearch([
      { id: 'a', url: '/cursos/go/fundamentos/intro/hola', type: 'page', content: 'Hola, Go' },
      {
        id: 'b',
        url: '/cursos/go/fundamentos/intro/hola#tipos',
        type: 'heading',
        content: 'Tipos',
      },
    ]);
    const user = userEvent.setup();
    render(<SearchDialog />);
    await user.click(screen.getByRole('button', { name: 'Buscar' }));

    await user.type(screen.getByRole('searchbox', { name: 'Buscar' }), 'hola');
    await act(async () => {
      await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
    });

    expect(String(fetchMock.mock.calls.at(-1)?.[0])).toContain('/api/search?query=hola');
    expect(await screen.findByRole('link', { name: 'Hola, Go' })).toHaveAttribute(
      'href',
      '/cursos/go/fundamentos/intro/hola',
    );
    expect(screen.getByRole('link', { name: 'Tipos' })).toBeInTheDocument();
  });

  it('says so when nothing matches', async () => {
    stubSearch([]);
    const user = userEvent.setup();
    render(<SearchDialog />);
    await user.click(screen.getByRole('button', { name: 'Buscar' }));
    await user.type(screen.getByRole('searchbox', { name: 'Buscar' }), 'cobol');

    expect(await screen.findByText('Sin resultados para «cobol».')).toBeInTheDocument();
  });
});
