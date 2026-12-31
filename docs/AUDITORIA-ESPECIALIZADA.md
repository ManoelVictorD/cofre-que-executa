# Auditoria especializada: Cofre que Executa

CVE-2026-160654, publicada em 28/12/2026: arquivo .base malicioso em cofre Obsidian compartilhado ou sincronizado executa JavaScript com acesso Node quando o cliente MCP consulta, antes da versão 0.13.4. O produto varre o conteúdo como texto, nunca executa, classifica o risco por arquivo, manda crítico e alto para a quarentena e organiza a contenção.

Fonte e data: CVE-2026-160654, publicada em 28/12/2026, conforme análise de mercado de 28/12/2026; recorte registrado em 31/12/2026.

| Auditor | Disciplina | Veredito | Evidência |
|---|---|---|---|
| AUD-01 | Design e personalidade | PASSA | tokens violeta e coral, trilha de dias e relógio de 24 horas, teste de personalidade e screenshots olhados |
| AUD-02 | Engenharia e arquitetura | PASSA | núcleo puro, Zod nas fronteiras, App até 500 linhas, lint e typecheck verdes |
| AUD-03 | Segurança | PASSA | CSP sem rede, cofre AES-GCM, estado 0600, SAST, SCA, secret scan e canário A49 |
| AUD-04 | Testes e qualidade | PASSA | 71 testes, cobertura ratchet 96,13/89,57/95,86/97,38 (statements/branches/functions/lines), thresholds 95/88/94/96, fuzz, mutação com break 60 e trecho medido de 92,3% |
| AUD-05 | Acessibilidade e responsivo | PASSA | axe nos viewports do gate, foco visível, overflow zero, demo tablet e celular |
| AUD-06 | Performance | PASSA | budget de bytes e load medidos em scripts/elevacao-ui.mjs |
| AUD-07 | Dados, frescor e LGPD | PASSA | fonte, data e validade, banner de vencimento, dado só no aparelho |
| AUD-08 | Supply chain e CI | PASSA | actions por SHA com lock, Dependabot com cooldown, SBOM, Scorecard, zizmor |
| AUD-09 | Produto e documentação | PASSA | dor da CVE-2026-160654, método explícito e contenção declarada, docs completos |
| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 design/personalidade anti-padrão IA | PASSA | identidade própria de arquivo de aço em `docs/DESIGN.md`: tokens `--fundo #f4efe6`, `--quadro #4b2e83`, `--marcador #c73e3a`, trilha de dias e relógio de 24 horas em `src/index.css`; `tests/design-personalidade.test.ts` reprova paleta Armadaine e resíduo do modelo do scaffold |
| AUD-02 layout visual | PASSA | screenshot nos 3 viewports do gate (desktop 1440x900, média 1024x768, mínima 900x620) com baselines versionadas em `tests/visual/`, olhadas no nascimento em 22/12/2026 sem sobreposição, corte ou overflow; `scripts/elevacao-ui.mjs` reprova overflow horizontal e diff visual acima de 2%, e a demo entra em 768x1024 e 390x844 |
| AUD-03 UX/navegação/imersão/responsivo | PASSA | percurso da tarefa principal em uma tela de arquivo de aço: trilha do período, relógio de 24 horas, veredito de desvio e limiares com fonte, estados carregando/vazio/erro/sucesso/vencido testados em `src/components/__tests__/App.test.tsx`, breakpoints em 1180/860/760px, alvo de toque mínimo de 44px e foco visível em `src/index.css` |
| AUD-04 acessibilidade/performance | PASSA | axe-core sem violação critical/serious nos 3 viewports e na demo tablet/celular via `scripts/elevacao-ui.mjs` no CI, skip link, foco visível, contraste AA declarado em `docs/DESIGN.md`, reduced-motion e teclado em `scripts/teclado-check.mjs`; budget de performance com dist carregado somado em 335.162 bytes com teto ratchet de 355.000 e load até 8.000 ms no mesmo script |
| AUD-05 front-end código/estado/console | PASSA | React tipado com núcleo puro em `src/lib`, `src/App.tsx` com 499 linhas, zero innerHTML/dangerouslySetInnerHTML com guarda em `src/lib/__tests__/elevacao-guard.test.ts`, console silencioso e zero rede externa em `scripts/console-check.mjs`, lint e typecheck e cobertura com thresholds 95/88/94/96 em `vitest.config.ts` no CI |
| AUD-06 back-end/API/dados/segurança | PASSA | sem servidor nem API remota por desenho (CSP `connect-src 'none'` em `index.html`); a superfície back local é o processo main do Electron: IPC revalida estado com schema Zod e remetente confiável, escrita atômica 0600 com O_EXCL e fsync em `src/lib/estadoArquivo.ts`, registrado pelo `electron/main.ts`, cofre AES-GCM 256 com chave não extraível em `src/lib/cofre.ts`, fuzz e entradas hostis em `src/lib/__tests__/fuzz.test.ts` e `docs/TESTE-ADVERSARIO.md`, dados só no aparelho com fonte, data e validade |
| AUD-07 full-stack integração/contratos | PASSA | contrato renderer-main tipado no preload (`carregarEstado`, `salvarEstado`, `infoApp` via contextBridge em `electron/preload.ts`) com o mesmo schema Zod dos dois lados, fluxo ponta a ponta de importar/exportar CSV e JSON, erro sem quebrar e estado ilegível em quarentena cobertos em `src/components/__tests__/App.test.tsx` e no núcleo; teste automatizado do IPC real sobre arquivo temporário em `src/lib/__tests__/estadoArquivo.test.ts` (fechado em 22/12/2026, camada 3 da matriz) |
| AUD-08 arsenal/referências aplicadas | PASSA | cadeia referência, decisão e evidência em `docs/DESIGN.md` e `docs/ARSENAL-2026-12-20.md`: Tauri, Semgrep, Nuclei e ActivityWatch aplicados à superfície desktop mínima, às regras nomeadas e ao estado local cifrado |
| AUD-09 cético independente | PASSA | segunda verificação independente do construtor em 22/12/2026 tentando refutar cada veredito: a refutação achou a numeração divergente desta tabela e a corrigiu; tokens e ausência de paleta Armadaine conferidos no CSS, baselines desktop e mínima olhadas, grep sem innerHTML nem chamada de rede em `src/` e `electron/`, IPC e cofre relidos no código; nenhum PASSA restante refutado |
