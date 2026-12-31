import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Personalidade: arquivo de aço grafite com etiqueta de quarentena em
// ferrugem; nunca Armadaine, nunca a identidade do modelo.
const css = readFileSync('src/index.css', 'utf8');

describe('personalidade: arquivo de aço com etiqueta de quarentena', () => {
  it('tokens grafite, ferrugem e lista de arquivos presentes', () => {
    expect(css).toContain('--fundo: #eceff1');
    expect(css).toContain('--quadro: #333a40');
    expect(css).toContain('--marcador: #b23c0a');
    expect(css).toContain('button.arquivo.risco-critico');
    expect(css).toContain('.detalhe');
  });
  it('sem paleta Armadaine nem resíduo do modelo', () => {
    const baixo = css.toLowerCase();
    expect(baixo).not.toContain('#0a1628');
    expect(baixo).not.toContain('#00d4b8');
    expect(baixo).not.toContain('#ffb020');
    expect(baixo).not.toContain('#4b2e83');
    expect(baixo).not.toContain('#f4efe6');
  });
});
