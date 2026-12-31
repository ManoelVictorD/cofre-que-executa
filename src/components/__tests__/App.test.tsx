import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../../App';
import { estadoExemplo } from '../../lib/core';

beforeEach(() => {
  window.localStorage.clear();
});

describe('App Cofre que Executa', () => {
  it('mostra título, CVE e exemplo sintético rotulado', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Cofre');
    await waitFor(() => expect(screen.getAllByText(/CVE-2026-160654/).length).toBeGreaterThan(0));
    expect(screen.getAllByText(/exemplo sintético/i).length).toBeGreaterThan(0);
    expect(screen.getByText('projetos-compartilhados.base')).toBeTruthy();
  });
  it('varre texto colado sem executar e mostra o veredito', async () => {
    render(<App />);
    await waitFor(() => screen.getByLabelText(/Conteúdo dos arquivos/));
    fireEvent.change(screen.getByLabelText(/Conteúdo dos arquivos/), {
      target: { value: '=== limpo.base ===\nviews:\n  - type: table' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Varrer sem executar/ }));
    await waitFor(() => expect(screen.getByText(/Varredura pronta: 1 arquivo/)).toBeTruthy());
    expect(screen.getByText('limpo.base')).toBeTruthy();
  });
  it('versão atualizada sai do recorte da CVE', async () => {
    render(<App />);
    await waitFor(() => screen.getByLabelText(/Versão do Obsidian/));
    fireEvent.change(screen.getByLabelText(/Versão do Obsidian/), {
      target: { value: '0.13.4' },
    });
    await waitFor(() => expect(screen.getAllByText(/fora do recorte da CVE/).length).toBeGreaterThan(0));
  });

  it('relatório, checklist, seleção e exportação funcionam', async () => {
    const criar = vi.fn(() => 'blob:teste');
    const revogar = vi.fn();
    URL.createObjectURL = criar;
    URL.revokeObjectURL = revogar;
    render(<App />);
    await waitFor(() => screen.getByText('leitura-sincronizada.base'));
    fireEvent.click(screen.getByText('leitura-sincronizada.base'));
    await waitFor(() => expect(screen.getAllByText(/Nenhum padrão executável/).length).toBeGreaterThan(0));
    fireEvent.click(screen.getByRole('button', { name: /Ver relatório de prova/ }));
    await waitFor(() => expect(screen.getByText(/relatório de varredura/)).toBeTruthy());
    fireEvent.click(screen.getByRole('button', { name: /Exportar CSV/ }));
    fireEvent.click(screen.getByRole('button', { name: /Exportar estado JSON/ }));
    expect(criar).toHaveBeenCalledTimes(2);
    const caixa = screen.getByLabelText(/Pausar a consulta MCP/);
    fireEvent.click(caixa);
    expect((caixa as HTMLInputElement).checked).toBe(true);
  });
  it('importa JSON válido, rejeita inválido e limpa a varredura', async () => {
    render(<App />);
    await waitFor(() => screen.getByLabelText(/Importar estado JSON/));
    fireEvent.change(screen.getByLabelText(/Importar estado JSON/), {
      target: { value: '{quebrado' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Importar JSON/ }));
    await waitFor(() => expect(screen.getByText(/JSON inválido/)).toBeTruthy());
    fireEvent.click(screen.getByRole('button', { name: /^Limpar$/ }));
    await waitFor(() => expect(screen.getByText(/Nenhum arquivo varrido ainda/)).toBeTruthy());
    fireEvent.click(screen.getByRole('button', { name: /Recarregar exemplo/ }));
    await waitFor(() => expect(screen.getByText('projetos-compartilhados.base')).toBeTruthy());
  });

  it('texto vazio, origem, MCP e JSON válido', async () => {
    render(<App />);
    await waitFor(() => screen.getByLabelText(/Conteúdo dos arquivos/));
    fireEvent.change(screen.getByLabelText(/Origem dos arquivos/), {
      target: { value: 'sincronizado' },
    });
    fireEvent.change(screen.getByLabelText(/Conteúdo dos arquivos/), {
      target: { value: '   ' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Varrer sem executar/ }));
    await waitFor(() => expect(screen.getByText(/Nenhum arquivo válido/)).toBeTruthy());
    const mcp = screen.getByLabelText(/Cliente MCP consulta/);
    fireEvent.click(mcp);
    expect((mcp as HTMLInputElement).checked).toBe(false);
    fireEvent.change(screen.getByLabelText(/Importar estado JSON/), {
      target: { value: JSON.stringify(estadoExemplo()) },
    });
    fireEvent.click(screen.getByRole('button', { name: /Importar JSON/ }));
    await waitFor(() => expect(screen.getByText(/Estado importado do JSON/)).toBeTruthy());
  });

  it('ponte desktop carrega estado salvo e salva pela ponte, sem localStorage', async () => {
    const salvo = estadoExemplo();
    const carregarEstado = vi.fn(async () => salvo);
    const salvarEstado = vi.fn(async () => true);
    window.cofreQueExecuta = {
      carregarEstado,
      salvarEstado,
      infoApp: async () => ({ version: '1.0.0', platform: 'linux' }),
    };
    try {
      render(<App />);
      await waitFor(() => expect(carregarEstado).toHaveBeenCalled());
      await waitFor(() => expect(screen.getByText('projetos-compartilhados.base')).toBeTruthy());
      await waitFor(() => expect(salvarEstado).toHaveBeenCalled(), { timeout: 3000 });
      expect(window.localStorage.getItem('cofre-que-executa-estado-v1')).toBeNull();
    } finally {
      delete window.cofreQueExecuta;
    }
  });

  it('ponte desktop com estado ilegível não quebra a tela', async () => {
    const carregarEstado = vi.fn(async () => ({ quebrado: true }));
    window.cofreQueExecuta = {
      carregarEstado,
      salvarEstado: async () => true,
      infoApp: async () => ({ version: '1.0.0', platform: 'linux' }),
    };
    try {
      render(<App />);
      await waitFor(() => expect(carregarEstado).toHaveBeenCalled());
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Cofre');
    } finally {
      delete window.cofreQueExecuta;
    }
  });
});
