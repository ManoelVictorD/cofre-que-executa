import { useEffect, useMemo, useState } from 'react';
import {
  CASO_FONTE, analisar, cenarios, estadoExemplo, estadoVazio, exportarCsv,
  formatarNumero, importarTexto, parametrosVencidos, relatorioTexto,
  rotuloRisco, type Estado, type Origem,
} from './lib/core';
import { importarJSON, migrarEstado } from './lib/validate';
import { cifrarTexto, decifrarTexto, ehCifrado } from './lib/cofre';

declare global {
  interface Window {
    cofreQueExecuta?: {
      carregarEstado: () => Promise<unknown>;
      salvarEstado: (estado: unknown) => Promise<boolean>;
      infoApp: () => Promise<{ version: string; platform: string }>;
    };
  }
}

const CHAVE_LOCAL = 'cofre-que-executa-estado-v1';
const hojeIso = () => new Date().toISOString().slice(0, 10);

function EsqueletoCarregando() {
  return (
    <>
      <div className="esqueleto esqueleto-aviso" aria-hidden="true" />
      <p className="carregando" role="status" aria-label="Carregando a varredura salva">
        Carregando a varredura salva…
      </p>
      <div className="grade" aria-hidden="true">
        {[0, 1].map((cartao) => (
          <section key={cartao} className={`cartao esqueleto-cartao esqueleto-cartao-${cartao}`}>
            <div className="esqueleto esqueleto-titulo" />
            {Array.from({ length: 7 }, (_, linha) => (
              <div key={linha} className={`esqueleto esqueleto-linha${linha % 3 === 2 ? ' curta' : ''}`} />
            ))}
          </section>
        ))}
      </div>
    </>
  );
}

export default function App() {
  const [estado, setEstado] = useState<Estado>(() => estadoExemplo());
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [texto, setTexto] = useState(
    '=== projetos.base ===\nviews:\n  - type: table\n    name: Projetos');
  const [origem, setOrigem] = useState<Origem>('compartilhado');
  const [jsonTexto, setJsonTexto] = useState('');
  const [mostrarRelatorio, setMostrarRelatorio] = useState(false);
  const [carregado, setCarregado] = useState(false);
  const [selecionado, setSelecionado] = useState('');

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        if (window.cofreQueExecuta) {
          const bruto = await window.cofreQueExecuta.carregarEstado();
          const migrado = migrarEstado(bruto);
          if (vivo && migrado) setEstado(migrado);
        } else {
          const bruto = window.localStorage.getItem(CHAVE_LOCAL);
          const claro = bruto && ehCifrado(bruto)
            ? await decifrarTexto(bruto, 'cofre-local-que-executa') : bruto;
          if (claro) {
            const migrado = migrarEstado(JSON.parse(claro));
            if (vivo && migrado) setEstado(migrado);
          }
        }
      } catch { /* estado ilegível: mantém o exemplo rotulado */ }
      if (vivo) setCarregado(true);
    })();
    return () => { vivo = false; };
  }, []);

  useEffect(() => {
    if (!carregado) return;
    const t = setTimeout(() => {
      if (window.cofreQueExecuta) void window.cofreQueExecuta.salvarEstado(estado);
      else {
        void cifrarTexto(JSON.stringify(estado), 'cofre-local-que-executa').then((cifrado) => {
          try { window.localStorage.setItem(CHAVE_LOCAL, cifrado); } catch { /* sem espaço */ }
        });
      }
    }, 400);
    return () => clearTimeout(t);
  }, [estado, carregado]);

  const resultado = useMemo(() => analisar(estado), [estado]);
  const listaCenarios = useMemo(() => cenarios(estado), [estado]);
  const vencido = parametrosVencidos(estado.parametros, hojeIso());
  const feitos = estado.checklist.filter((i) => i.feito).length;
  const detalhe = resultado.arquivos.find((a) => a.arquivo.id === selecionado)
    ?? resultado.arquivos[0];

  const importarAgora = () => {
    const { arquivos, erros } = importarTexto(texto);
    if (arquivos.length === 0) {
      setErro(erros.join(' ') || 'Nenhum arquivo válido no texto colado.');
      setMensagem('');
      return;
    }
    const comOrigem = arquivos.map((a) => ({ ...a, origem }));
    setEstado((e) => ({ ...e, arquivos: comOrigem }));
    setSelecionado('');
    setErro(erros.join(' '));
    setMensagem(`Varredura pronta: ${formatarNumero(comOrigem.length)} arquivo(s) lidos como texto, nenhum executado.`);
  };

  const baixar = (nome: string, conteudo: string, tipo: string) => {
    const blob = new Blob([conteudo], { type: tipo });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = nome; a.click();
    URL.revokeObjectURL(url);
  };

  const importarJsonAgora = () => {
    const parsed = importarJSON(jsonTexto);
    if (!parsed) { setErro('JSON inválido ou fora do formato esperado. Nada foi alterado.'); return; }
    setEstado(parsed); setSelecionado(''); setErro('');
    setMensagem('Estado importado do JSON.');
  };

  return (
    <main className="pagina" aria-busy={!carregado}>
      <header className="cabecalho">
        <div className="cabecalho-texto">
          <p className="kicker">Varredura local de cofre Obsidian compartilhado</p>
          <h1>Cofre <span className="destaque">que Executa</span></h1>
          <p>
            Arquivo .base malicioso em cofre compartilhado ou sincronizado
            pode executar JavaScript com acesso Node quando o cliente MCP
            consulta, antes da versão 0.13.4. Cole o conteúdo dos arquivos
            aqui: a varredura lê como texto, nunca executa, e aponta o que
            vai para a quarentena. Tudo local, nada sai desta máquina.
          </p>
        </div>
        <div className="caso" role="note">
          <span className="rotulo">Caso que motivou a ferramenta</span>
          <strong>{CASO_FONTE.cve} · corrigida na {CASO_FONTE.versaoCorrigida}</strong>
          <span>
            Publicada em 28/12/2026: .base malicioso executa na consulta
            MCP em versões anteriores à 0.13.4. Fonte: {CASO_FONTE.fonte}.
          </span>
        </div>
      </header>
      {!carregado ? <EsqueletoCarregando /> : (<>
      <div className={vencido ? 'aviso vencido' : 'aviso'} role="note">
        {vencido
          ? 'Recorte da fonte vencido para revisão: confira se há CVE ou versão nova antes de confiar nesta varredura.'
          : 'Varredura textual com regras declaradas: padrão achado é sinal para quarentena e revisão, não prova de ataque sozinho. Exemplo inicial é sintético e rotulado.'}
      </div>
      {mensagem ? <p className="sucesso" role="status">{mensagem}</p> : null}
      {erro ? <p className="erro" role="alert">{erro}</p> : null}

      <section className="kpis" aria-label="Resumo da varredura">
        <div className="kpi"><span className="numero">{resultado.total}</span><span>arquivos varridos</span></div>
        <div className="kpi"><span className="numero">{resultado.criticos}</span><span>críticos</span></div>
        <div className="kpi"><span className="numero">{resultado.altos}</span><span>altos</span></div>
        <div className="kpi"><span className="numero">{resultado.limpos}</span><span>limpos no recorte</span></div>
        <div className="kpi"><span className="numero">{{ critica: 'crítica', alta: 'alta', media: 'média', baixa: 'baixa' }[resultado.exposicao]}</span><span>exposição do cofre</span></div>
      </section>

      <div className="grade">
        <section className="cartao" aria-labelledby="importar-titulo">
          <h2 id="importar-titulo">Colar arquivos do cofre</h2>
          <p>
            Um bloco por arquivo, começando com o nome entre sinais de igual.
            O conteúdo é tratado só como texto.
          </p>
          <label htmlFor="origem">Origem dos arquivos colados</label>
          <select id="origem" value={origem}
            onChange={(e) => setOrigem(e.target.value as Origem)}>
            <option value="compartilhado">Compartilhado por outra pessoa</option>
            <option value="sincronizado">Sincronizado de outro aparelho</option>
            <option value="local">Criado nesta máquina</option>
            <option value="desconhecida">Origem desconhecida</option>
          </select>
          <label htmlFor="texto-arquivos">Conteúdo dos arquivos .base</label>
          <textarea id="texto-arquivos" rows={10} value={texto}
            onChange={(e) => setTexto(e.target.value)} />
          <div className="acoes">
            <button type="button" onClick={importarAgora}>Varrer sem executar</button>
            <button type="button" className="secundario"
              onClick={() => { setEstado(estadoExemplo()); setMensagem('Exemplo sintético recarregado.'); }}>
              Recarregar exemplo sintético
            </button>
            <button type="button" className="secundario"
              onClick={() => { setEstado(estadoVazio()); setMensagem('Varredura limpa.'); }}>
              Limpar
            </button>
          </div>
          <h3>Versão e consulta MCP</h3>
          <label htmlFor="versao">Versão do Obsidian instalada</label>
          <input id="versao" value={estado.parametros.versaoObsidian}
            onChange={(e) => setEstado((s) => ({
              ...s, parametros: { ...s.parametros, versaoObsidian: e.target.value },
            }))} />
          <p className={resultado.versaoVulneravel ? 'erro' : 'sucesso'} role="status">
            {resultado.versaoVulneravel
              ? 'Versão anterior à 0.13.4 ou não reconhecida: trate como vulnerável no recorte da CVE.'
              : 'Versão na 0.13.4 ou mais nova: fora do recorte da CVE-2026-160654.'}
          </p>
          <label className="caixa">
            <input type="checkbox" checked={estado.parametros.usaMcp}
              onChange={(e) => setEstado((s) => ({
                ...s, parametros: { ...s.parametros, usaMcp: e.target.checked },
              }))} />
            Cliente MCP consulta este cofre
          </label>
        </section>

        <section className="cartao" aria-labelledby="arquivos-titulo">
          <h2 id="arquivos-titulo">Arquivos por risco</h2>
          {resultado.arquivos.length === 0
            ? <p className="vazio">Nenhum arquivo varrido ainda. Cole o conteúdo ao lado ou recarregue o exemplo sintético.</p>
            : (
              <ul className="arquivos">
                {resultado.arquivos.map((a) => (
                  <li key={a.arquivo.id}>
                    <button type="button" className={`arquivo risco-${a.risco}`}
                      onClick={() => setSelecionado(a.arquivo.id)}
                      aria-pressed={detalhe?.arquivo.id === a.arquivo.id}>
                      <span className="arquivo-nome">{a.arquivo.nome}</span>
                      <span className="arquivo-meta">
                        {a.arquivo.origem} · risco {rotuloRisco(a.risco)} · {a.pontos} pontos · {a.achados.length} achado(s)
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          {detalhe ? (
            <article className="detalhe" aria-live="polite">
              <h3>{detalhe.arquivo.nome}: {rotuloRisco(detalhe.risco)}</h3>
              <p>{detalhe.acao}</p>
              {detalhe.achados.length === 0
                ? <p className="sem-sinal">Nenhum padrão executável achado neste arquivo.</p>
                : (
                  <ul className="sinais">
                    {detalhe.achados.map((achado, i) => (
                      <li key={`${achado.regra}-${achado.linha}-${i}`}>
                        Linha {achado.linha}: {achado.rotulo} ({achado.regra})
                        <code>{achado.trecho}</code>
                      </li>
                    ))}
                  </ul>
                )}
            </article>
          ) : null}
        </section>
      </div>

      <div className="grade">
        <section className="cartao" aria-labelledby="cenarios-titulo">
          <h2 id="cenarios-titulo">O que fazer agora</h2>
          {listaCenarios.map((c) => (
            <article key={c.id} className="cenario">
              <h3>{c.titulo}</h3>
              <p>{c.descricao}</p>
            </article>
          ))}
          <h3>Checklist de contenção ({feitos} de {estado.checklist.length})</h3>
          <ul className="checklist">
            {estado.checklist.map((item) => (
              <li key={item.id}>
                <label className="caixa">
                  <input type="checkbox" checked={item.feito}
                    onChange={(e) => setEstado((s) => ({
                      ...s,
                      checklist: s.checklist.map((i) => (
                        i.id === item.id ? { ...i, feito: e.target.checked } : i)),
                    }))} />
                  {item.titulo}
                </label>
              </li>
            ))}
          </ul>
        </section>

        <section className="cartao" aria-labelledby="prova-titulo">
          <h2 id="prova-titulo">Prova e exportação</h2>
          <div className="acoes">
            <button type="button" onClick={() => setMostrarRelatorio((v) => !v)}>
              {mostrarRelatorio ? 'Esconder relatório' : 'Ver relatório de prova'}
            </button>
            <button type="button" className="secundario"
              onClick={() => baixar('cofre-que-executa-varredura.csv', exportarCsv(estado), 'text/csv')}>
              Exportar CSV
            </button>
            <button type="button" className="secundario"
              onClick={() => baixar('cofre-que-executa-estado.json', JSON.stringify(estado, null, 2), 'application/json')}>
              Exportar estado JSON
            </button>
          </div>
          {mostrarRelatorio
            ? <pre className="relatorio">{relatorioTexto(estado, resultado)}</pre>
            : null}
          <label htmlFor="json-estado">Importar estado JSON exportado antes</label>
          <textarea id="json-estado" rows={4} value={jsonTexto}
            onChange={(e) => setJsonTexto(e.target.value)} />
          <button type="button" className="secundario" onClick={importarJsonAgora}>
            Importar JSON
          </button>
        </section>
      </div>
      </>)}
      <footer className="rodape">
        <p>
          Cofre que Executa, código aberto MIT. Varredura textual local:
          nenhum arquivo é executado, nenhum dado sai da máquina e o
          resultado não substitui atualizar o Obsidian nem a revisão de
          quem compartilhou o cofre.
        </p>
      </footer>
    </main>
  );
}
