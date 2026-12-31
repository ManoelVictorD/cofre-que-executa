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
