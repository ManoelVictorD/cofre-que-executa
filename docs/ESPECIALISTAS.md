# Especialistas: Cofre que Executa

CVE-2026-160654, publicada em 28/12/2026: arquivo .base malicioso em cofre Obsidian compartilhado ou sincronizado executa JavaScript com acesso Node quando o cliente MCP consulta, antes da versão 0.13.4. O produto varre o conteúdo como texto, nunca executa, classifica o risco por arquivo, manda crítico e alto para a quarentena e organiza a contenção.

Fonte e data: CVE-2026-160654, publicada em 28/12/2026, conforme análise de mercado de 28/12/2026; recorte registrado em 31/12/2026.

| Código | Disciplina | Veredito | Evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | dor da CVE-2026-160654, método declarado e quarentena antes da consulta MCP no README, em `docs/PRODUTO.md` e na interface, fonte e validade conferidas com frescor executável |
| ESP-02 | Arquitetura de software | PASSA | núcleo local puro em `src/lib`, decisão em `docs/architecture.md` e `docs/adr/0001-registro-de-decisoes.md`, quarentena de estado |
| ESP-03 | UX/UI/design system | PASSA | identidade de arquivo de aço com tokens em `docs/DESIGN.md`, estados completos, QA visual nos três viewports |
| ESP-04 | Front-end | PASSA | React tipado, sem HTML interno, CSP restritiva, console silencioso, UI até 500 linhas |
| ESP-05 | Back-end/API | N/A | sem servidor por desenho: superfície inexistente, núcleo local puro e zero rede |
| ESP-06 | Dados/BI | PASSA | contagens inteiras, centésimos e pontos-base, dicionário em `docs/DICIONARIO-DE-DADOS.md` e frescor dos limiares |
| ESP-07 | Mobile/PWA | PASSA | demo web responsiva em tablet e celular sem overflow, safe-area e alvo de toque conferidos; app nativo e PWA instalável N/A em `docs/MOBILE.md`, produto principal é o desktop local |
| ESP-08 | Desktop | PASSA no gratuito integral; NÃO PASSA só no pago nomeado | Protocolo próprio `cofrequeexecutaapp://` com fuse de privilégio `file://` desligado provado no binário, permissão negada por padrão, IPC por remetente e esquema (A159) com teste, fuses completos, matriz Windows/macOS/Linux com build e fumaça no CI, updater por Releases com sha512, release com SHA256SUMS + assinatura cosign keyless verificada + SBOM por SO e macOS ad-hoc, tudo aplicado e verificado no scaffold herdado em 2026-12-21 e reconferido neste nascimento; impossível sem pagar, nomeado com fonte em `docs/DESKTOP.md`: Authenticode Windows (certificado pago; rota gratuita SignPath Foundation exige aplicação do mantenedor) e Developer ID + notarização macOS (Apple Developer Program, US$ 99/ano) |
| ESP-09 | IoT/embarcados | N/A | sem firmware nem hardware: superfície inexistente |
| ESP-10 | Cloud/DevOps/SRE | PASSA | workflows por SHA com actions.lock, permissões mínimas, timeout, SLO em `docs/SLO.md` e rollback em `docs/ROLLBACK.md` |
| ESP-11 | Segurança ofensiva | PASSA | fuzz e testes adversariais na suite, canário A49, `docs/TESTE-ADVERSARIO.md` |
| ESP-12 | Segurança defensiva/AppSec | PASSA | CSP, Zod, parse estrito, frame-buster, ZAP com fail_action e regras documentadas, scanners no CI |
| ESP-13 | Privacidade/LGPD/governança de IA Aplicada | PASSA | zero rede, cofre local, minimização e `PRIVACY.md` |
| ESP-14 | QA/testes | PASSA | unidade, componente, fuzz, mutação, visual e axe, matriz em `docs/MATRIZ-TESTES.md` |
| ESP-15 | Performance | PASSA | budget medido e ratchet executável no CI |
| ESP-16 | Acessibilidade | PASSA | axe, skip link com âncora para o conteúdo, foco visível, contraste, reduced-motion e teclado em `scripts/teclado-check.mjs` |
| ESP-17 | Código limpo/higiene | PASSA | lint, typecheck, format-check e pt-BR direto com termo explicado na tela |
| ESP-18 | Documentação/DX | PASSA | README com screenshot, threat model, matriz, ADR e arsenal |
| ESP-19 | Release/supply chain | PASSA | lockfile, SBOM, Dependabot com cooldown, Socket e release fechada em `.github/workflows/release.yml` |
| ESP-20 | Observabilidade/incidente | PASSA | uptime da demo, console silencioso, SLO e resposta a incidente documentada com canal privado |
| ESP-21 | Dados/ML/IA Aplicada | N/A | sem modelo nem ML real: superfície inexistente |
- ESP-08 Desktop: Electron com contextIsolation, sandbox do renderer, nodeIntegration desligado, preload mínimo, instância única e relatório de falha local sem envio (crashReporter com upload desligado, envio só com opt-in futuro) em `electron/main.ts`; arquivo de estado aberto tratado como hostil, validado com Zod no main e quarentena do ilegível; safeStorage é N/A sem segredo local guardado (o estado é a varredura local em arquivo 0600, sem arquivo de acesso); deep link é N/A sem protocolo registrado; fuses do Electron conferidos no binário empacotado e matriz de build e fumaça Linux, Windows e macOS no job Pacote Electron do CI; auto-updater sem certificado de assinatura é limite honesto nomeado em `docs/DESKTOP.md`.
- ESP-09 IoT/embarcado: N/A, sem firmware nem hardware: superfície inexistente.
- ESP-10 Cloud/DevOps/SRE: sem servidor próprio nem nuvem paga; IaC,
- ESP-11 Segurança ofensiva: superfície mapeada e ameaças em
- ESP-12 AppSec: OWASP SAMM como referência de maturidade; SCA com
- ESP-14 QA: pirâmide declarada em `docs/MATRIZ-TESTES.md` (muita
- ESP-11 (superfície deste repositório): sem conta nem servidor, IDOR e exfiltração por rede são N/A; corrida no arquivo de estado tratada com escrita atômica, temporário O_EXCL 0600 e backup do ilegível antes de sobrescrever.
- ESP-13 Privacidade/LGPD/governança de IA Aplicada: o conteúdo varrido nunca sai da máquina e nunca é executado, zero rede no app, base legal, retenção e direitos em `PRIVACY.md`, zero telemetria, sem IA própria nem decisão automatizada sobre pessoa, Shadow AI N/A sem ferramenta de IA no produto.
- ESP-15 Performance: aplicado. Orçamento medido no CI e
- ESP-16 Acessibilidade: aplicado e verificado. Skip link com âncora
- ESP-17 Código limpo: aplicado. `.editorconfig` e `.gitattributes`
- ESP-18 Documentação e DX: aplicado. README com o que é, por que,
- ESP-19 Release e supply chain: aplicado. Tag SemVer com release e
- ESP-20 Observabilidade: aplicado. Fronteira de erro acessível na
- ESP-21 Dados, ML e IA Aplicada: N/A justificado: sem modelo de ML ou IA e sem conjunto de dados publicado; valores digitados pela pessoa, conferidos localmente, sem base publicada. Veredito determinístico auditável dispensa cartão de modelo, e a avaliação humana amostral vale para mudança de regra, registrada no cartão de dados quando houver conjunto.
- ESP-15 Performance: PASSA. job Elevacao UI (axe, visual-regression, performance budget) verde no HEAD e `lighthouserc.json`.
- ESP-16 Acessibilidade: PASSA. axe no job Elevacao UI e teclado em `scripts/teclado-check.mjs`.
- ESP-17 Codigo limpo e higiene: PASSA. job lint + testes + build verde, eslint e tsc -b --noEmit.
- ESP-18 Documentacao e DX: PASSA. README com exemplo executavel em
- ESP-19 Release e supply chain: PASSA. `.github/workflows/release.yml` com SBOM, cosign keyless e attestations write, job SBOM (CycloneDX) verde.
- ESP-20 Observabilidade e incidente: PASSA. `.github/workflows/uptime.yml`, `docs/SLO.md`, `docs/RUNBOOK.md`, `docs/INCIDENT-RESPONSE.md` e security.txt publicado.
- ESP-21 Dados, ML e IA Aplicada: N/A justificado: sem modelo nem ML real, superficie inexistente.
| Codigo | Disciplina | Veredito | Evidencia |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | JTBD, North Star, guarda, OST com tres solucoes e teste de suposicao, Kano como hipotese sem amostra e CD3 sem numero inventado em docs/PRODUTO.md |
| ESP-02 | Arquitetura de software | PASSA | mapa de contextos, topologia de times e N/A justificados de CQRS, toggles e saga em docs/architecture.md, ADR existente conferido onde ha |
| ESP-03 | UX/UI/design system | PASSA | identidade propria e referencias em docs/DESIGN.md, mapa de jornada, percurso cognitivo com quatro perguntas e divulgacao progressiva registrados |
| ESP-04 | Front-end | PASSA | schema.org, Open Graph, sitemap e robots conferidos na pagina servida, console sem log no HTML, camadas de cascata CSS aplicadas na folha de entrada |
| ESP-05 | Back-end/API | N/A | N/A por superficie inexistente: sem servidor, sem API e sem banco por desenho, nucleo local puro e zero rede. If-Match e OpenAPI nao tem recurso enderecavel onde atuar. |
| ESP-06 | Dados/BI | PASSA | dicionario com grao, camada semantica de definicao unica e decisao de variacao lenta tipo 2 em docs/DICIONARIO-DE-DADOS.md |
| ESP-07 | Mobile/PWA | PASSA | manifest completo ou N/A explicito de instalavel e share_target, armazenamento persistente e sincronizacao periodica decididos em docs/MOBILE.md |
| Codigo | Catalogo para decisao | Veredito e evidencia |
|---|---|---|
| ESP-08 Desktop | Electron endurecido e particao de sessao por contexto (inserido em 2026-12-22, documentacao do Electron, session e clearStorageData) | PASSA aplicado nesta passada: particao de sessao em memoria propria da janela (sem persistencia web), permissoes e cabecalhos registrados nessa sessao e limpeza de armazenamento e cache ao fechar, em `electron/main.ts`, com teste em `src/lib/__tests__/estadoArquivo.test.ts` e decisao em `docs/DESKTOP.md`. Restante conferido: contextIsolation, sandbox, IPC por remetente e esquema, will-navigate e janela nova negados, crashReporter local sem envio, fuses e matriz dos tres sistemas no CI. Authenticode e notarizacao seguem nomeados como impossiveis sem pagar em `docs/DESKTOP.md`, sem fingimento |
| ESP-09 IoT/embarcados | Validacao de todo dado de entrada do dispositivo por tamanho, estrutura e conteudo (inserido em 2026-12-22, ETSI EN 303 645, provisao 5.13) | N/A justificado: sem firmware, sensor ou hardware proprio, superficie inexistente |
| ESP-10 Cloud/DevOps/SRE | SLO com orcamento de erro, rollback exercitado e postmortem sem culpa (inserido em 2026-12-22, Google SRE Book, capitulo 15) | PASSA: `docs/SLO.md`, `docs/ROLLBACK.md` e `docs/RUNBOOK.md` conferidos, com postmortem sem culpa registrado onde faltava nesta passada |
| ESP-11 Seguranca ofensiva | Engano de cache web e confusao de caminho pelo caminho real (inserido em 2026-12-22, OWASP Cheat Sheet Series, Web Cache Security) | N/A justificado para engano de cache: sem rota autenticada e sem CDN ou proxy compartilhado na frente de resposta privada; a demonstracao e estatica e publica e o desktop nao faz requisicao de rede do conteudo. A protecao existente e CSP com connect-src none e protocolo proprio |
| ESP-12 Seguranca defensiva/AppSec | DAST ZAP com fail_action e instalacao Python com verificacao de hash onde houver requirements (inserido em 2026-12-22, documentacao oficial do pip, Secure installs) | PASSA: ZAP com fail_action true conferido em `.github/workflows/zap.yml`; sem requirements Python, hash de pip e N/A por superficie inexistente |
| ESP-13 Privacidade/LGPD/governanca de IA Aplicada | Plano de comunicacao de incidente com dado pessoal (inserido em 2026-12-22, LGPD artigo 48 e Resolucao CD/ANPD 15/2024) | PASSA aplicado nesta passada em `docs/INCIDENT-RESPONSE.md`: avaliacao de risco, comunicacao em ate tres dias uteis quando o criterio legal se aplicar e registro de todo incidente por no minimo cinco anos; `PRIVACY.md` conferido |
| ESP-14 QA todas as camadas | Teste de confirmacao e de regressao apos correcao de defeito (inserido em 2026-12-22, ISTQB CTFL v4.0, secao 2.2.3) | PASSA aplicado nesta passada em `docs/MATRIZ-TESTES.md`, com conferencia de zero GAP aberto real na matriz |
- ESP-15 Performance: PASSA: orçamento de performance executável no
- ESP-16 Acessibilidade: CORRIGIDO nesta passada (fila A167, WCAG 3.3.3): o CampoInteiro revertia valor inválido em silêncio; agora marca aria-invalid, mantém o texto e sugere junto do campo o inteiro entre mínimo e máximo com exemplo, em `src/App.tsx`. Axe e teclado seguem no job Elevação UI do CI.
- ESP-17 Código limpo e higiene: PASSA: lint e tipos reais no CI
- ESP-18 Documentação e DX: PASSA: README com uso executável,
- ESP-19 Release e supply chain: PASSA: `.github/workflows/release.yml`
- ESP-20 Observabilidade e incidente: PASSA: `docs/RUNBOOK.md` específico, `docs/SLO.md`, workflow de uptime e plano de incidente conferidos. Profiling contínuo da fila A167 é N/A por superfície inexistente: sem serviço de longa duração operado continuamente.
- ESP-21 Dados, ML e IA Aplicada: N/A justificado: sem modelo treinado e sem conjunto de dados publicado; regra determinística local. Divisão treino e teste da fila A167 é N/A por superfície inexistente.
| Sinal | Disparo nos parâmetros padrão | Pontos |
| --- | --- | --- |
| desvio-volume | pico do dia de pelo menos 3 vezes a linha de base, com 20 consultas ou mais no pico | 35 |
| teto-dia | pico acima de 300 consultas num único dia | 20 |
| fora-horario | 20% ou mais fora do expediente das 7h às 19h, com 10 consultas ou mais fora | 20 |
| varredura-vazias | metade ou mais de retornos vazios, com total de 50 consultas ou mais | 15 |
| retorno-integral-alto | 40 retornos integrais ou mais num único dia | 10 |
| Prática | Resultado |
| --- | --- |
| ESP-15 imagem responsiva | N/A |
| ESP-16 título por página ou vista | PASSA |
| ESP-17 exceção nunca ignorada | PASSA |
| ESP-18 ambiente documentado | PASSA |
| ESP-19 revisão de dependência no PR | PASSA |
| ESP-20 alerta acionável | PASSA |
| ESP-21 esquema de dados de modelo | N/A |
