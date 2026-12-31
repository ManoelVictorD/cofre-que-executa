import { describe, expect, it } from 'vitest';
import {
  CASO_FONTE, analisar, analisarArquivo, cenarios, checklistPadrao,
  compararVersao, estadoExemplo, estadoVazio, exportarCsv, importarTexto,
  parametrosPadrao, parametrosVencidos, relatorioTexto, rotuloRisco,
  versaoVulneravel, type ArquivoCofre,
} from '../core';
import { estadoSchema, importarJSON, migrarEstado } from '../validate';

const arquivo = (nome: string, conteudo: string, origem: ArquivoCofre['origem'] = 'compartilhado'): ArquivoCofre => ({
  id: nome, nome, origem, conteudo,
});

describe('caso fonte', () => {
  it('CVE e versão corrigida registradas com data', () => {
    expect(CASO_FONTE.cve).toBe('CVE-2026-160654');
    expect(CASO_FONTE.versaoCorrigida).toBe('0.13.4');
    expect(CASO_FONTE.fonte).toContain('28/12/2026');
  });
  it('versão anterior à 0.13.4 é vulnerável, igual ou maior não', () => {
    expect(versaoVulneravel('0.13.3')).toBe(true);
    expect(versaoVulneravel('0.13.4')).toBe(false);
    expect(versaoVulneravel('1.0.0')).toBe(false);
    expect(versaoVulneravel('desconhecida')).toBe(true);
    expect(compararVersao('0.13.10', '0.13.4')).toBe(1);
    expect(compararVersao('v0.13.4', '0.13.4')).toBe(0);
  });
});

describe('varredura de arquivo', () => {
  it('base compartilhada com processo filho é crítica', () => {
    const r = analisarArquivo(arquivo('x.base', 'a: req' + 'uire("child' + '_process")'));
    expect(r.risco).toBe('critico');
    expect(r.achados.some((a) => a.regra === 'processo-filho')).toBe(true);
    expect(r.acao).toContain('Quarentena');
  });
  it('base limpa não gera achado', () => {
    const r = analisarArquivo(arquivo('limpa.base', 'views:\n  - type: table\n    name: Notas'));
    expect(r.risco).toBe('limpo');
    expect(r.achados).toEqual([]);
  });
  it('fórmula sozinha é risco médio com linha apontada', () => {
    const r = analisarArquivo(arquivo('f.base', 'views: []\nformulas:\n  oi: "olá"', 'local'));
    expect(r.risco).toBe('medio');
    expect(r.achados[0].linha).toBe(2);
  });
  it('rede e código dinâmico somam para alto ou crítico', () => {
    const r = analisarArquivo(arquivo('r.base', 'x: fet' + 'ch("https://exemplo.invalid")\ny: ev' + 'al(z)'));
    expect(['alto', 'critico']).toContain(r.risco);
  });
  it('rótulos de risco em português', () => {
    expect(rotuloRisco('critico')).toBe('crítico');
    expect(rotuloRisco('medio')).toBe('médio');
  });
});

describe('análise do cofre', () => {
  it('exemplo sintético tem crítico, médio e limpo', () => {
    const r = analisar(estadoExemplo());
    expect(r.total).toBe(3);
    expect(r.criticos).toBe(1);
    expect(r.limpos).toBe(1);
    expect(r.versaoVulneravel).toBe(true);
    expect(r.exposicao).toBe('critica');
  });
  it('cofre vazio e atualizado tem exposição baixa', () => {
    const estado = estadoVazio();
    estado.parametros.versaoObsidian = '0.13.4';
    estado.parametros.usaMcp = false;
    const r = analisar(estado);
    expect(r.total).toBe(0);
    expect(r.exposicao).toBe('baixa');
  });
  it('cenários citam atualização, quarentena e MCP', () => {
    const lista = cenarios(estadoExemplo());
    expect(lista.map((c) => c.id)).toEqual(['atualizar', 'quarentena', 'mcp']);
    expect(lista[0].descricao).toContain('0.13.4');
  });
  it('parâmetros vencem depois da validade', () => {
    const p = parametrosPadrao();
    expect(parametrosVencidos(p, '2027-01-15')).toBe(false);
    expect(parametrosVencidos(p, '2027-06-01')).toBe(true);
    expect(parametrosVencidos({ ...p, atualizadoEm: 'x' }, '2027-01-15')).toBe(true);
  });
  it('checklist padrão tem contenção completa', () => {
    expect(checklistPadrao()).toHaveLength(6);
    expect(checklistPadrao().every((i) => !i.feito)).toBe(true);
  });
});

describe('importação e exportação', () => {
  it('importa blocos nomeados e texto solto', () => {
    const { arquivos } = importarTexto('=== a.base ===\nviews: []\n=== b.base ===\nviews: []');
    expect(arquivos.map((a) => a.nome)).toEqual(['a.base', 'b.base']);
    const solto = importarTexto('views: []');
    expect(solto.arquivos[0].nome).toBe('colado-sem-nome.base');
    expect(importarTexto('   ').arquivos).toEqual([]);
  });
  it('CSV neutraliza fórmula e relatório cita a CVE', () => {
    const estado = estadoExemplo();
    estado.arquivos[0].nome = '=perigoso.base';
    expect(exportarCsv(estado)).toContain('"\'=perigoso.base"');
    const relatorio = relatorioTexto(estadoExemplo(), analisar(estadoExemplo()));
    expect(relatorio).toContain('CVE-2026-160654');
    expect(relatorio).toContain('nenhum arquivo foi executado');
  });
  it('schema aceita o exemplo e rejeita versão futura', () => {
    expect(estadoSchema.safeParse(estadoExemplo()).success).toBe(true);
    expect(migrarEstado({ versao: 99 })).toBeNull();
    expect(migrarEstado(null)).toBeNull();
    expect(importarJSON(JSON.stringify(estadoExemplo()))?.arquivos).toHaveLength(3);
    expect(importarJSON('{quebrado')).toBeNull();
    const legado = migrarEstado({ arquivos: [] });
    expect(legado?.versao).toBe(1);
  });
});

describe('ramos restantes', () => {
  it('comparação e cenários sem MCP', () => {
    expect(compararVersao('0.13.3', '0.13.4')).toBe(-1);
    expect(compararVersao('1.0', '1.0.0')).toBe(0);
    const estado = estadoVazio();
    estado.parametros.usaMcp = false;
    estado.parametros.versaoObsidian = '0.13.4';
    expect(cenarios(estado)[2].descricao).toContain('Sem cliente MCP');
    expect(cenarios(estado)[0].descricao).toContain('fora do recorte');
  });
  it('importação respeita o teto de arquivos', () => {
    const blocos = Array.from({ length: 510 }, (_, i) => `=== a${i}.base ===\nviews: []`);
    const { arquivos, erros } = importarTexto(blocos.join('\n'));
    expect(arquivos).toHaveLength(500);
    expect(erros.length).toBeGreaterThan(0);
  });
});
