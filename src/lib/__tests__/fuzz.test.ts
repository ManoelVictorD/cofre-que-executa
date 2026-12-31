import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { analisar, analisarArquivo, estadoExemplo, exportarCsv } from '../core';

describe('fuzz da varredura', () => {
  it('conteúdo arbitrário nunca quebra e risco fica no domínio', () => {
    fc.assert(fc.property(
      fc.string({ maxLength: 2000 }),
      fc.constantFrom('a.base', 'b.md', 'c.base'),
      fc.constantFrom('compartilhado', 'sincronizado', 'local', 'desconhecida'),
      (conteudo, nome, origem) => {
        const r = analisarArquivo({ id: 'f', nome, origem, conteudo });
        expect(['critico', 'alto', 'medio', 'limpo']).toContain(r.risco);
        expect(r.pontos).toBeGreaterThanOrEqual(0);
        if (r.achados.length === 0) expect(r.risco).toBe('limpo');
      },
    ), { numRuns: 300 });
  });
  it('exportação do exemplo é estável', () => {
    const estado = estadoExemplo();
    expect(exportarCsv(estado)).toBe(exportarCsv(estado));
    expect(analisar(estado).total).toBe(3);
  });
});
