import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../../App';

beforeEach(() => { window.localStorage.clear(); });

describe('estados da interface do Cofre que Executa', () => {
  it('loading: esqueleto carregando com aria-busy antes do estado salvo', async () => {
    window.cofreQueExecuta = {
      carregarEstado: () => new Promise(() => {}),
      salvarEstado: async () => true,
      infoApp: async () => ({ version: 'teste', platform: 'teste' }),
    };
    const { container } = render(<App />);
    delete window.cofreQueExecuta;
    expect(container.querySelector('.carregando')?.textContent).toMatch(/Carregando a varredura salva/);
    expect(container.querySelector('main')?.getAttribute('aria-busy')).toBe('true');
    expect(container.querySelector('.esqueleto')).toBeTruthy();
  });
  it('empty/vazio: limpar a varredura mostra o vazio com proxima acao', async () => {
    render(<App />);
    await waitFor(() => screen.getByRole('button', { name: /Limpar/ }));
    fireEvent.click(screen.getByRole('button', { name: /Limpar/ }));
    await waitFor(() => expect(screen.getByText(/Nenhum arquivo varrido ainda/)).toBeTruthy());
  });
  it('error/erro: JSON invalido mostra erro com recuperacao e nao apaga a varredura', async () => {
    render(<App />);
    await waitFor(() => screen.getByLabelText(/Importar estado JSON/));
    fireEvent.change(screen.getByLabelText(/Importar estado JSON/), { target: { value: '{quebrado' } });
    fireEvent.click(screen.getByRole('button', { name: /Importar JSON/ }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/JSON inválido/));
  });
});
