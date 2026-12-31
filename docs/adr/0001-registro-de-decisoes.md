# ADR 0001: decisões do Cofre que Executa

Decisão: núcleo de regras puro e testável, interface separada, fonte e data em cada fato, frescor com gate, custo zero e identidade própria. Contexto: CVE-2026-160654, publicada em 28/12/2026: arquivo .base malicioso em cofre Obsidian compartilhado ou sincronizado executa JavaScript com acesso Node quando o cliente MCP consulta, antes da versão 0.13.4. O produto varre o conteúdo como texto, nunca executa, classifica o risco por arquivo, manda crítico e alto para a quarentena e organiza a contenção.

Fonte e data: CVE-2026-160654, publicada em 28/12/2026, conforme análise de mercado de 28/12/2026; recorte registrado em 31/12/2026.
