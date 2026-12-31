// Validação Zod: renderer (importação/localStorage) e main do Electron
// (nunca se confia no renderer, baseline D2).
import { z } from 'zod';
import {
  checklistPadrao, LIMITES, parametrosPadrao, type Estado,
} from './core';

const dataIso = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const arquivoSchema = z.object({
  id: z.string().trim().min(1).max(60),
  nome: z.string().trim().min(1).max(LIMITES.nome),
  origem: z.enum(['compartilhado', 'sincronizado', 'local', 'desconhecida']),
  conteudo: z.string().max(LIMITES.conteudo),
});

const parametrosSchema = z.object({
  versaoObsidian: z.string().trim().max(30),
  usaMcp: z.boolean(),
  fonte: z.string().trim().max(600),
  atualizadoEm: dataIso,
  validadeDias: z.number().int().min(1).max(365),
});

const itemChecklistSchema = z.object({
  id: z.string().trim().min(1).max(60),
  titulo: z.string().trim().max(300),
  feito: z.boolean(),
});

export const estadoSchema = z.object({
  versao: z.literal(1),
  cofre: z.string().trim().max(180),
  arquivos: z.array(arquivoSchema).max(LIMITES.arquivos),
  parametros: parametrosSchema,
  checklist: z.array(itemChecklistSchema).max(LIMITES.checklist),
});

export function migrarEstado(bruto: unknown): Estado | null {
  if (typeof bruto !== 'object' || bruto === null || Array.isArray(bruto)) {
    return null;
  }
  const registro = bruto as Record<string, unknown>;
  const versao = registro.versao;
  if (versao === 1) {
    const parsed = estadoSchema.safeParse(bruto);
    return parsed.success ? parsed.data : null;
  }
  if (versao !== undefined && versao !== 0) return null;
  const parametrosLegado = (
    typeof registro.parametros === 'object' && registro.parametros !== null
    && !Array.isArray(registro.parametros)
  ) ? registro.parametros as Record<string, unknown> : {};
  const candidato = {
    versao: 1 as const,
    cofre: registro.cofre ?? '',
    arquivos: registro.arquivos ?? [],
    parametros: { ...parametrosPadrao(), ...parametrosLegado },
    checklist: registro.checklist ?? checklistPadrao(),
  };
  const parsed = estadoSchema.safeParse(candidato);
  return parsed.success ? parsed.data : null;
}

export function importarJSON(texto: string) {
  if (typeof texto !== 'string' || texto.length > 5_000_000) return null;
  try {
    return migrarEstado(JSON.parse(texto));
  } catch {
    return null;
  }
}
