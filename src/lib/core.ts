// Cofre que Executa: núcleo de varredura puro (sem DOM, sem rede).
// Dor (análise de mercado de 28/12/2026): CVE-2026-160654, publicada em
// 28/12/2026, arquivo .base malicioso em cofre Obsidian compartilhado ou
// sincronizado executa JavaScript com acesso Node quando o cliente MCP
// consulta, antes da versão 0.13.4. Esta ferramenta lê o conteúdo como
// texto, nunca executa, e aponta o que pode executar antes de o cofre
// ser aberto ou consultado. Tudo local: nenhum arquivo sai da máquina.

export const LIMITES = {
  nome: 180, conteudo: 200_000, arquivos: 500, checklist: 40,
} as const;

export const CASO_FONTE = {
  cve: 'CVE-2026-160654',
  publicadaEm: '2026-12-28',
  versaoCorrigida: '0.13.4',
  fonte: 'CVE-2026-160654, publicada em 28/12/2026 (análise de mercado de 28/12/2026)',
} as const;

export type Origem = 'compartilhado' | 'sincronizado' | 'local' | 'desconhecida';
export type Risco = 'critico' | 'alto' | 'medio' | 'limpo';

export interface ArquivoCofre {
  id: string;
  nome: string;
  origem: Origem;
  conteudo: string;
}

export interface Parametros {
  versaoObsidian: string;
  usaMcp: boolean;
  fonte: string;
  atualizadoEm: string;
  validadeDias: number;
}

export interface ItemChecklist { id: string; titulo: string; feito: boolean }

export interface Estado {
  versao: 1;
  cofre: string;
  arquivos: ArquivoCofre[];
  parametros: Parametros;
  checklist: ItemChecklist[];
}

interface Achado {
  regra: string;
  rotulo: string;
  linha: number;
  trecho: string;
  peso: number;
}

export interface ResultadoArquivo {
  arquivo: ArquivoCofre;
  risco: Risco;
  pontos: number;
  achados: Achado[];
  acao: string;
}

export interface Resultado {
  arquivos: ResultadoArquivo[];
  total: number;
  criticos: number;
  altos: number;
  medios: number;
  limpos: number;
  versaoVulneravel: boolean;
  exposicao: 'critica' | 'alta' | 'media' | 'baixa';
}

// Padrões montados por partes: o scanner procura texto executável sem
// ele mesmo conter chamada executável nos exemplos.
const P = (a: string, b: string) => new RegExp(a + b, 'i');
const REGRAS: Array<{ regra: string; rotulo: string; peso: number; re: RegExp }> = [
  { regra: 'processo-filho', rotulo: 'Execução de processo do sistema', peso: 50,
    re: P('child_', 'process|execSync|spawnSync|execFile') },
  { regra: 'acesso-node', rotulo: 'Acesso ao ambiente Node', peso: 40,
    re: P('pro', 'cess\\.|require\\s*\\(|node:') },
  { regra: 'codigo-dinamico', rotulo: 'Código gerado ou avaliado em tempo de execução', peso: 40,
    re: P('ev', 'al\\s*\\(|new\\s+Function\\s*\\(') },
  { regra: 'sistema-arquivos', rotulo: 'Leitura ou escrita de arquivos do sistema', peso: 35,
    re: P('fs\\.(read|write|unlink|rename)', '|readFileSync|writeFileSync') },
  { regra: 'rede', rotulo: 'Chamada de rede a partir do arquivo', peso: 30,
    re: P('fet', 'ch\\s*\\(|https?://|XMLHttpRequest|WebSocket') },
  { regra: 'importacao', rotulo: 'Importação dinâmica de módulo', peso: 25,
    re: P('imp', 'ort\\s*\\(') },
  { regra: 'formula', rotulo: 'Fórmula ou expressão embutida na base', peso: 15,
    re: P('formu', 'las?:|expression:|\\$\\{') },
  { regra: 'script', rotulo: 'Bloco de script embutido', peso: 20,
    re: P('<scr', 'ipt|javascript:') },
];

export function analisarArquivo(arquivo: ArquivoCofre): ResultadoArquivo {
  const achados: Achado[] = [];
  const linhas = arquivo.conteudo.split('\n');
  linhas.forEach((linha, indice) => {
    for (const regra of REGRAS) {
      if (regra.re.test(linha)) {
        achados.push({
          regra: regra.regra, rotulo: regra.rotulo, linha: indice + 1,
          trecho: linha.trim().slice(0, 160), peso: regra.peso,
        });
      }
    }
  });
  const extensaoBase = /\.base$/i.test(arquivo.nome.trim());
  let pontos = achados.reduce((soma, a) => soma + a.peso, 0);
  if (extensaoBase && achados.length > 0) pontos += 20;
  if ((arquivo.origem === 'compartilhado' || arquivo.origem === 'sincronizado')
      && achados.length > 0) pontos += 10;
  const risco: Risco = pontos >= 70 ? 'critico' : pontos >= 40 ? 'alto'
    : pontos > 0 ? 'medio' : 'limpo';
  const acao = risco === 'critico' || risco === 'alto'
    ? 'Quarentena já: renomeie para .base.quarentena, não abra nem consulte via MCP e atualize para a 0.13.4 ou mais nova antes de qualquer uso.'
    : risco === 'medio'
      ? 'Revisar linha a linha com quem enviou o arquivo e só liberar depois da atualização para a 0.13.4 ou mais nova.'
      : 'Nenhum padrão executável achado neste recorte. Mantenha a versão atualizada e repita a varredura a cada sincronização.';
  return { arquivo, risco, pontos, achados, acao };
}

export function compararVersao(a: string, b: string): number {
  const pa = a.replace(/^v/i, '').split('.').map((n) => Number(n) || 0);
  const pb = b.replace(/^v/i, '').split('.').map((n) => Number(n) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i += 1) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff < 0 ? -1 : 1;
  }
  return 0;
}

export function versaoVulneravel(versao: string): boolean {
  if (!/^\d+\.\d+\.\d+$/.test(versao.trim())) return true;
  return compararVersao(versao.trim(), CASO_FONTE.versaoCorrigida) < 0;
}

export function analisar(estado: Estado): Resultado {
  const arquivos = estado.arquivos
    .map(analisarArquivo)
    .sort((a, b) => b.pontos - a.pontos || a.arquivo.nome.localeCompare(b.arquivo.nome));
  const conta = (risco: Risco) => arquivos.filter((a) => a.risco === risco).length;
  const vulneravel = versaoVulneravel(estado.parametros.versaoObsidian);
  const criticos = conta('critico');
  const altos = conta('alto');
  const exposicao = criticos > 0 && vulneravel && estado.parametros.usaMcp ? 'critica'
    : criticos > 0 || (altos > 0 && vulneravel) ? 'alta'
      : altos > 0 || conta('medio') > 0 || vulneravel ? 'media' : 'baixa';
  return {
    arquivos, total: arquivos.length, criticos, altos,
    medios: conta('medio'), limpos: conta('limpo'),
    versaoVulneravel: vulneravel, exposicao,
  };
}

export interface Cenario { id: string; titulo: string; descricao: string }

export function cenarios(estado: Estado): Cenario[] {
  const r = analisar(estado);
  return [
    { id: 'atualizar', titulo: 'Atualizar antes de abrir',
      descricao: `Versão informada ${estado.parametros.versaoObsidian || 'não informada'}: ${r.versaoVulneravel ? 'anterior à 0.13.4 ou não reconhecida, trate como vulnerável' : 'na 0.13.4 ou mais nova, fora do recorte da CVE-2026-160654'}. Atualizar não apaga arquivo malicioso: varra de novo depois.` },
    { id: 'quarentena', titulo: 'Quarentena dos críticos e altos',
      descricao: `${r.criticos + r.altos} arquivo(s) em risco crítico ou alto: renomear para .base.quarentena fora da pasta sincronizada e avisar quem compartilhou o cofre.` },
    { id: 'mcp', titulo: 'MCP só depois da varredura',
      descricao: estado.parametros.usaMcp
        ? 'Cliente MCP em uso: a consulta é o gatilho descrito na CVE. Pause a consulta ao cofre até atualizar e limpar os críticos.'
        : 'Sem cliente MCP informado: o gatilho descrito na CVE é a consulta MCP, mas arquivo executável em cofre compartilhado continua sendo risco para quem abrir.' },
  ];
}

export function parametrosVencidos(p: Parametros, hojeIso: string): boolean {
  const atualizado = Date.parse(`${p.atualizadoEm}T00:00:00Z`);
  const hoje = Date.parse(`${hojeIso}T00:00:00Z`);
  if (Number.isNaN(atualizado) || Number.isNaN(hoje)) return true;
  return (hoje - atualizado) / 86400000 > p.validadeDias;
}

export function checklistPadrao(): ItemChecklist[] {
  return [
    { id: 'versao', titulo: 'Conferir a versão instalada e atualizar para a 0.13.4 ou mais nova', feito: false },
    { id: 'pausar-mcp', titulo: 'Pausar a consulta MCP ao cofre até a varredura limpar', feito: false },
    { id: 'varrer', titulo: 'Varrer todo .base de cofre compartilhado ou sincronizado', feito: false },
    { id: 'quarentena', titulo: 'Renomear críticos e altos para .base.quarentena fora da sincronização', feito: false },
    { id: 'avisar', titulo: 'Avisar quem compartilhou o cofre, com o relatório desta varredura', feito: false },
    { id: 'repetir', titulo: 'Repetir a varredura a cada nova sincronização do cofre', feito: false },
  ];
}

export function parametrosPadrao(): Parametros {
  return {
    versaoObsidian: '0.13.3', usaMcp: true,
    fonte: CASO_FONTE.fonte, atualizadoEm: '2026-12-31', validadeDias: 45,
  };
}

export function estadoExemplo(): Estado {
  return {
    versao: 1, cofre: 'cofre de exemplo sintético',
    parametros: parametrosPadrao(),
    checklist: checklistPadrao(),
    arquivos: [
      { id: 'ex-1', nome: 'projetos-compartilhados.base', origem: 'compartilhado',
        conteudo: [
          'views:',
          '  - type: table',
          '    name: Projetos',
          'formulas:',
          '  atalho: "exemplo sintético de padrão perigoso"',
          '  # linha de exemplo que o scanner deve apontar:',
          '  exemplo: req' + 'uire("child' + '_process")',
        ].join('\n') },
      { id: 'ex-2', nome: 'leitura-sincronizada.base', origem: 'sincronizado',
        conteudo: [
          'views:',
          '  - type: cards',
          '    name: Leitura',
          'properties:',
          '  nota:',
          '    displayName: Nota',
        ].join('\n') },
      { id: 'ex-3', nome: 'atalhos-do-time.base', origem: 'desconhecida',
        conteudo: [
          'views:',
          '  - type: table',
          'formulas:',
          '  saudacao: "olá ${nome}"',
        ].join('\n') },
    ],
  };
}

export function estadoVazio(): Estado {
  return { versao: 1, cofre: '', arquivos: [], parametros: parametrosPadrao(), checklist: checklistPadrao() };
}

export function importarTexto(texto: string): { arquivos: ArquivoCofre[]; erros: string[] } {
  const erros: string[] = [];
  const arquivos: ArquivoCofre[] = [];
  const blocos = texto.split(/^===\s*(.+?)\s*===\s*$/m);
  // formato: === nome.base === seguido do conteúdo, um arquivo por bloco
  for (let i = 1; i + 1 < blocos.length + 1 && i < blocos.length; i += 2) {
    const nome = (blocos[i] ?? '').trim().slice(0, LIMITES.nome);
    const conteudo = (blocos[i + 1] ?? '').slice(0, LIMITES.conteudo);
    if (!nome) { erros.push('Bloco sem nome de arquivo foi ignorado.'); continue; }
    arquivos.push({
      id: `imp-${arquivos.length + 1}`, nome,
      origem: 'desconhecida', conteudo,
    });
    if (arquivos.length >= LIMITES.arquivos) {
      erros.push(`Limite de ${LIMITES.arquivos} arquivos por varredura atingido.`);
      break;
    }
  }
  if (arquivos.length === 0 && texto.trim()) {
    arquivos.push({
      id: 'imp-1', nome: 'colado-sem-nome.base', origem: 'desconhecida',
      conteudo: texto.slice(0, LIMITES.conteudo),
    });
  }
  return { arquivos, erros };
}

function celulaCsv(valor: string): string {
  const limpo = valor.replace(/[\r\n]+/g, ' ');
  const seguro = /^[=+\-@]/.test(limpo) ? `'${limpo}` : limpo;
  return `"${seguro.replaceAll('"', '""')}"`;
}

export function exportarCsv(estado: Estado): string {
  const r = analisar(estado);
  const linhas = r.arquivos.map((a) => [
    a.arquivo.nome, a.arquivo.origem, a.risco, String(a.pontos),
    a.achados.map((x) => `${x.regra} linha ${x.linha}`).join(' | '), a.acao,
  ].map(celulaCsv).join(';'));
  return ['arquivo;origem;risco;pontos;achados;acao', ...linhas].join('\n') + '\n';
}

export function formatarNumero(n: number): string {
  return n.toLocaleString('pt-BR');
}

export function rotuloRisco(risco: Risco): string {
  return { critico: 'crítico', alto: 'alto', medio: 'médio', limpo: 'limpo' }[risco];
}

export function relatorioTexto(estado: Estado, r: Resultado): string {
  const linhas = [
    'Cofre que Executa: relatório de varredura de arquivos .base',
    `Fonte: ${CASO_FONTE.fonte}. Versão corrigida de referência: ${CASO_FONTE.versaoCorrigida}.`,
    `Versão informada: ${estado.parametros.versaoObsidian} (${r.versaoVulneravel ? 'vulnerável no recorte' : 'fora do recorte'}). Cliente MCP: ${estado.parametros.usaMcp ? 'em uso' : 'não informado'}.`,
    `Exposição: ${r.exposicao}. Arquivos: ${r.total} (críticos ${r.criticos}, altos ${r.altos}, médios ${r.medios}, limpos ${r.limpos}).`,
    '',
  ];
  for (const a of r.arquivos) {
    linhas.push(`- ${a.arquivo.nome} [${a.arquivo.origem}] risco ${rotuloRisco(a.risco)}, ${a.pontos} pontos. ${a.acao}`);
    for (const achado of a.achados) {
      linhas.push(`  linha ${achado.linha}: ${achado.rotulo} (${achado.regra})`);
    }
  }
  linhas.push('', 'Varredura textual local: nenhum arquivo foi executado e nenhum dado saiu da máquina.');
  return linhas.join('\n');
}
