# Objetivos de nível de serviço: Cofre que Executa


## Contexto

CVE-2026-160654, publicada em 28/12/2026: arquivo .base malicioso em cofre Obsidian compartilhado ou sincronizado executa JavaScript com acesso Node quando o cliente MCP consulta, antes da versão 0.13.4. O produto varre o conteúdo como texto, nunca executa, classifica o risco por arquivo, manda crítico e alto para a quarentena e organiza a contenção.

Fonte e data: CVE-2026-160654, publicada em 28/12/2026, conforme análise de mercado de 28/12/2026; recorte registrado em 31/12/2026. Recorte declarado: o produto trabalha só com o que a fonte publica; o que a fonte não publica entra como não publicado, nunca como zero inventado. Frescor com validade declarada e gate que falha ao vencer, para ninguém usar regra vencida sem perceber.

## Regras do produto

Padrões textuais com peso declarado: processo filho, acesso Node, código dinâmico, sistema de arquivos, rede, importação dinâmica, fórmula e script embutido, com linha e trecho apontados. Extensão .base e origem compartilhada ou sincronizada aumentam os pontos. Risco crítico, alto, médio ou limpo, exposição do cofre combinando versão, cliente MCP e arquivos, cenários de atualização, quarentena e pausa do MCP, checklist de contenção, relatório de prova e exportação CSV e JSON. Versão não reconhecida é tratada como vulnerável.

## Stack e operação

Aplicativo desktop Electron com renderer React e TypeScript, núcleo puro em src/lib/core.ts, validação Zod no renderer e no processo principal, IPC protegido, estado local cifrado na demonstração web e arquivo local no desktop, demonstração pública no GitHub Pages sem nenhuma requisição de rede. Custo zero, código aberto MIT, português do Brasil, sem coleta de dado pessoal, sem segredo em código e sem rede desnecessária. Estados de carregamento, vazio e erro são tratados na interface; entrada extrema não quebra o fluxo e erro aparece em linguagem comum.

## Verificação

Testes automatizados, cobertura com piso medido, mutação dirigida quando o modelo a traz, fuzz de entradas, lint, typecheck, gate visual com console silencioso e acessibilidade, orçamento de performance e CI completo no GitHub. Detalhe executável em docs/MATRIZ-TESTES.md e vereditos em docs/ESPECIALISTAS.md.
