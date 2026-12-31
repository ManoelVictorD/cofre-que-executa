import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Nenhum controle escondido atras de rolagem interna: a lista de
// arquivos quebra em uma coluna em telas estreitas e cada botao de
// arquivo mantem alvo de toque de 44px.
const css = readFileSync('src/index.css', 'utf8');

describe('lista de arquivos sem rolagem interna escondida', () => {
  it('grade quebra para uma coluna em tela estreita', () => {
    expect(css).toContain('@media (max-width: 760px)');
    expect(css).toContain('grid-template-columns: minmax(0, 1fr)');
  });
  it('botao mantem alvo de 44px', () => {
    expect(css).toContain('min-height: 44px');
    expect(css).toContain('button.arquivo');
  });
});
