# Privacidade: Cofre que Executa

- **Telemetria de terceiros: nenhuma.** Sem analytics, pixel ou fonte
  externa rastreável na demonstração.
- **Dado local fica local.** O que a interface guarda no navegador
  (localStorage/IndexedDB, quando usa) serve só ao funcionamento no
  próprio dispositivo, com expiração e caminho de apagar/exportar na
  própria interface quando há dado do usuário.
- **Minimização:** só o campo necessário à tarefa; nada de CPF, senha
  ou dado sensível em log, URL ou armazenamento em claro.
- **Base legal e finalidade:** execução da tarefa pedida pelo usuário;
  nenhum compartilhamento com terceiros além do serviço que o próprio
  usuário configurar explicitamente.
- **Direitos:** apagar os dados locais do navegador encerra o
  tratamento local; dúvidas pelo canal do SECURITY.md.
- **Atualização do app desktop:** o aplicativo empacotado consulta as
  Releases do GitHub para verificar versão nova (electron-updater).
  A requisição leva o endereço IP e a versão do app ao GitHub, sem
  nenhum dado do estado local, que nunca sai da máquina. A demo web
  não faz essa consulta.

## Registro das operações de tratamento (art. 37 da LGPD, 2026-12-31)

Controlador: a pessoa ou empresa dona do cofre varrido.
Operação: colar ou importar o conteúdo de arquivos .base como texto,
classificar o risco localmente e exportar o relatório de prova, tudo
na máquina de quem varre. Finalidade: conter a CVE-2026-160654 antes
que um cliente MCP consulte o cofre. Base legal: legítimo interesse
na segurança do próprio cofre, conforme o caso concreto.
Compartilhamento: nenhum pelo aplicativo; o relatório exportado vai
para quem o controlador decidir. Retenção: o estado fica em JSON
local com permissão 0600 até apagar. Medidas: o conteúdo nunca é
executado, rede do aplicativo desligada por CSP e só a checagem de
atualização consulta as Releases do GitHub, sem dado do estado. O
autor do projeto não recebe conteúdo algum.
