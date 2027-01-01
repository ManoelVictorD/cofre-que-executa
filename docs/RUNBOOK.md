# Runbook de operacao: Cofre que Executa

## Subida da vitrine e do desktop
A vitrine sobe pelo workflow `pages.yml` a cada push na main; o desktop
Electron e empacotado pelo `release.yml` quando uma tag e cortada. Antes de
publicar, rode `npm test` e `npm run build:web` na raiz e confira que a
varredura do exemplo sintetico aponta o arquivo .base com JavaScript
executavel sem executar nada. Nunca suba com o exemplo rotulado trocado por
cofre real de terceiro.

## Saude e sinais
O `uptime.yml` confere de hora em hora se a pagina responde 200 com o titulo
e se o security.txt esta no ar. Sinal de doenca especifico: a pagina abre
mas o esqueleto de carregamento nao sai, o que indica estado salvo ilegivel
no armazenamento local; o comportamento correto e manter o exemplo rotulado
e avisar, nunca apagar o estado do usuario em silencio.

## Diagnostico de incidente
Se um .base malicioso passar sem achado, reproduza com o texto colado em
`src/lib/core.ts` via teste, nao abrindo o cofre no Obsidian. Triagem: o
padrao executavel esta na lista de deteccao? A versao declarada esta fora do
recorte da CVE-2026-160654? O arquivo veio de origem compartilhada ou
sincronizada? Registre causa raiz no CHANGELOG antes de corrigir.

## Rollback
Rollback da vitrine e reverter o commit na main e deixar o Pages republicar a
versao anterior; rollback do desktop e retirar a release defeituosa e
republicar a anterior com SBOM e atestacao. Estado local cifrado nao muda de
formato em rollback: versao anterior precisa ler o estado gravado ou avisar
sem apagar.

## Escalacao e contatos
Mantenedor unico: Manoel Victor Duarte, pelo GitHub do repositorio e pelo
canal de vulnerabilidade do SECURITY.md. Falha de deteccao de .base
executavel escala no mesmo dia, porque o produto existe para pegar esse
arquivo antes da consulta MCP; qualquer outro defeito entra na fila normal
com prazo registrado.
