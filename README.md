# Cofre que Executa

**O .base que roda na consulta MCP, achado antes de abrir.** Aplicativo
desktop local que varre arquivos `.base` de cofre Obsidian compartilhado ou
sincronizado e aponta JavaScript executável com acesso Node, sem executar
nada e sem nenhum dado sair da máquina.

Demonstração: https://manoelvictord.github.io/cofre-que-executa/

## A dor, com fonte e data

CVE-2026-160654, publicada em 28/12/2026: arquivo `.base` malicioso em cofre
Obsidian compartilhado ou sincronizado executa JavaScript com acesso Node
quando o cliente MCP consulta, antes da versão 0.13.4 (análise de mercado de
28/12/2026). Quem recebe o cofre de outra pessoa não tem como saber, olhando
a lista de arquivos, qual deles executa na consulta.

## O que o produto faz

- Varredura textual com regras e pesos declarados: processo filho, acesso
  Node, código dinâmico, sistema de arquivos, rede, importação dinâmica,
  fórmula e script embutido, sempre com linha e trecho.
- Risco por arquivo (crítico, alto, médio, limpo) e ação direta: quarentena
  renomeando para `.base.quarentena` fora da sincronização.
- Exposição do cofre combinando versão instalada, uso de cliente MCP e
  arquivos achados; versão não reconhecida é tratada como vulnerável.
- Cenários de contenção, checklist, relatório de prova e exportação CSV e
  JSON para avisar quem compartilhou o cofre.
- Desktop Electron com IPC protegido e validação no processo principal;
  demonstração web instalável, estado local cifrado e zero rede.

## Como rodar

```bash
npm ci --ignore-scripts
npm test
npm run test:coverage
npm run lint && npm run typecheck && npm run build:web
npm run dev:electron
```

## Limites honestos

Varredura textual por padrões declarados: padrão achado é sinal para
quarentena e revisão, não prova de ataque sozinho, e ausência de padrão não
garante arquivo seguro. Atualizar para a 0.13.4 ou mais nova continua sendo a
correção; esta ferramenta ajuda a achar o que isolar antes e depois dela.

## Segurança e governança

Modelo de ameaças em `THREAT-MODEL.md`, política em `SECURITY.md`, privacidade
em `PRIVACY.md`, vereditos em `docs/ESPECIALISTAS.md` e matriz em
`docs/MATRIZ-TESTES.md`. Licença MIT.

<!-- registro de integridade: https://canarytokens.com/images/about/0u0ghf1jws7cys63becth1648/contact.php -->
