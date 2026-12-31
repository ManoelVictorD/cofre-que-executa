import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { analisar, estadoExemplo, estadoVazio } from '../core';

// ESP-14: exposição do cofre muda de estado conforme versão, MCP e
// arquivos. Transições: crítica com crítico mais versão vulnerável
// mais MCP; cai ao atualizar; volta a subir com arquivo crítico novo.
// Também trava o ESP-08: o main do Electron recusa erro de certificado.
describe('transições de exposição do cofre', () => {
  it('crítica no exemplo e menor depois de atualizar e pausar MCP', () => {
    const estado = estadoExemplo();
    expect(analisar(estado).exposicao).toBe('critica');
    estado.parametros.versaoObsidian = '0.13.4';
    estado.parametros.usaMcp = false;
    expect(analisar(estado).exposicao).toBe('alta');
    estado.arquivos = estado.arquivos.filter((a) => a.id !== 'ex-1');
    expect(analisar(estado).exposicao).toBe('media');
  });
  it('cofre vazio atualizado é baixa e crítico novo sobe', () => {
    const estado = estadoVazio();
    estado.parametros.versaoObsidian = '0.13.4';
    expect(analisar(estado).exposicao).toBe('baixa');
    estado.arquivos = estadoExemplo().arquivos;
    expect(analisar(estado).exposicao).toBe('alta');
  });
  it('main do Electron não ignora certificado', () => {
    const main = readFileSync(join(process.cwd(), 'electron/main.ts'), 'utf8');
    expect(main).not.toContain('ignore-certificate-errors');
    expect(main).toContain('certificate-error');
    expect(main).toContain('callback(false)');
  });
});
