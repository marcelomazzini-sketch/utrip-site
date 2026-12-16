import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '../../keystatic.config';

export const reader = createReader(process.cwd(), keystaticConfig);

export async function getSettings() {
  const s = await reader.singletons.configuracoes.readOrThrow();
  return s;
}
export type Settings = Awaited<ReturnType<typeof getSettings>>;
export type Cta = { texto: string; acao: string };

const internas: Record<string, string> = {
  planos: '/planos',
  produto: '/produto',
};

/** Resolve o destino de um CTA. Links externos recebem parâmetros (plano/ciclo) aqui e UTMs no navegador. */
export function ctaHref(settings: Settings, acao: string, opts: { plano?: string; ciclo?: string } = {}) {
  if (internas[acao]) return { href: internas[acao], externo: false };
  const base = (settings.links as Record<string, string | null>)[acao] || '#';
  if (acao === 'contratar' && base !== '#') {
    const url = new URL(base);
    if (opts.plano) url.searchParams.set('plan', opts.plano);
    url.searchParams.set('billing', opts.ciclo || 'mensal');
    return { href: url.toString(), externo: true };
  }
  return { href: base, externo: true };
}

/** Quebra o título em linhas e destaca o trecho indicado. Retorna HTML seguro. */
export function tituloHtml(titulo: string, destaque?: string | null) {
  const esc = (t: string) =>
    t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  let html = esc(titulo || '');
  if (destaque) {
    const d = esc(destaque);
    const i = html.lastIndexOf(d);
    if (i >= 0) html = html.slice(0, i) + `<mark>${d}</mark>` + html.slice(i + d.length);
  }
  return html.replace(/\n/g, '<br />');
}
