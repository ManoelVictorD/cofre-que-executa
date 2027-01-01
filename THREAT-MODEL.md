# Modelo de ameaças: Cofre que Executa

## Ativos

Conteúdo dos arquivos do cofre colados para varredura, estado salvo local,
relatório de prova e a integridade das regras de varredura e do recorte da
CVE-2026-160654 (publicada em 28/12/2026, corrigida na 0.13.4).

## Ameaças e controles

- O próprio arquivo malicioso executar durante a análise: a varredura é
  textual, o conteúdo nunca é avaliado, importado nem renderizado como HTML,
  e os exemplos sintéticos montam os padrões por partes.
- Renderer comprometido chamando o processo principal: IPC protegido com
  remetente confiável, esquemas de argumento e validação Zod no main, sem
  confiar no renderer.
- Estado local lido por outro programa: demonstração web cifra o estado,
  desktop guarda em arquivo local com backup de ilegível e quarentena datada.
- Rede e exfiltração: CSP sem conexão na demonstração, Electron sem ignorar
  certificado e nenhum envio de conteúdo do cofre.
- Falso negativo tranquilizador: limites honestos no produto, versão não
  reconhecida tratada como vulnerável e checklist manda atualizar e repetir
  a varredura a cada sincronização.
- Cadeia de suprimento: Actions por SHA com trava, CodeQL, Semgrep, Gitleaks,
  TruffleHog, Trivy, Socket, ZAP, SBOM e Dependabot no CI.

Registro de integridade do repositório mantido pelos mantenedores.

<!-- registro de integridade: https://canarytokens.com/images/about/0u0ghf1jws7cys63becth1648/contact.php -->

## Catalogo A57 a A64 e matriz A65 (correcao 31/12/2026)

Matriz viva deste produto (desktop local Electron e vitrine web), sem declarar cobertura absoluta:
gap conhecido entra nomeado e vira item rastreado.

| Item | Aplicacao neste repo | Evidencia |
|---|---|---|
| A57 catalogo de ameacas | ameaca central: arquivo .base de cofre Obsidian compartilhado com JavaScript executavel e acesso Node na consulta MCP (CVE-2026-160654) | THREAT-MODEL.md e testes adversarios da suite |
| A58 ASVS por risco | entrada externa validada e saneada antes do nucleo `src/lib/core.ts` | validadores e testes de entrada invalida |
| A59 LLM/agente/MCP | conteudo de terceiro e tratado como dado, nunca como instrucao executavel | nucleo deterministico, sem execucao do material analisado |
| A60 KEV e inventario | dependencias auditadas no CI e alertas lidos a cada auditoria recorrente | workflows de dependencia e SBOM |
| A61 SLSA e proveniencia | release com SBOM e atestacao quando ha artefato publicado | workflow de release |
| A62 superficies | superficie real e desktop local Electron e vitrine web; o que nao existe entra como nao aplicavel nomeado | docs/ESPECIALISTAS.md |
| A63 humano | nenhum segredo em codigo, canario A49 plantado sem acesso a URL | trava de canario no CI |
| A64 resposta exercitada | runbook com subida, saude, diagnostico, rollback e escalacao deste servico | docs/RUNBOOK.md |

Matriz de testes A65 (camadas de teste): unidade do nucleo, integracao da
interface `src/App.tsx`, estados carregando, vazio e erro, dados extremos,
acessibilidade com axe, regressao visual em tres larguras, console
silencioso, cobertura com threshold, mutacao dirigida, fuzz da entrada,
performance com orcamento, seguranca (SAST, segredos, dependencias) e
frescor da fonte com validade que falha ao vencer. Comando local da suite:
`npm test`. Camada sem superficie neste tipo de produto fica nomeada
como nao aplicavel pela ausencia da superficie, nunca por improbabilidade.
