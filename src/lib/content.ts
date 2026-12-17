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

/* ---------- navegação por funcionalidade e por rotina ---------- */

export const MOMENTOS = [
  { valor: 'manha', rotulo: 'Manhã' },
  { valor: 'dia', rotulo: 'Ao longo do dia' },
  { valor: 'fim-dia', rotulo: 'Fim do dia' },
  { valor: 'mensal', rotulo: 'Fim do mês' },
] as const;

export async function getFuncionalidades() {
  const todas = await reader.collections.funcionalidades.all();
  return todas.sort((a, b) => (a.entry.ordem ?? 99) - (b.entry.ordem ?? 99));
}

export async function getRotinas() {
  const todas = await reader.collections.rotinas.all();
  const ordemMomento = (m: string) => MOMENTOS.findIndex((x) => x.valor === m);
  return todas.sort(
    (a, b) => ordemMomento(a.entry.momento) - ordemMomento(b.entry.momento) || (a.entry.ordem ?? 99) - (b.entry.ordem ?? 99)
  );
}

export async function getRotinasPorMomento() {
  const rotinas = await getRotinas();
  return MOMENTOS.map((m) => ({ ...m, rotinas: rotinas.filter((r) => r.entry.momento === m.valor) }))
    .filter((g) => g.rotinas.length > 0)
    .map((g, i) => ({ ...g, numero: String(i + 1).padStart(2, '0') }));
}

export const momentoDe = (valor: string) => MOMENTOS.find((m) => m.valor === valor) ?? MOMENTOS[1];

/* ---------- FAQ ---------- */
export const FAQ_CATEGORIAS = [
  { valor: 'contratacao', rotulo: 'Teste grátis e contratação' },
  { valor: 'produto', rotulo: 'Produto e funcionalidades' },
  { valor: 'pagamentos', rotulo: 'Pagamentos e financeiro' },
  { valor: 'implantacao', rotulo: 'Implantação e integrações' },
  { valor: 'seguranca', rotulo: 'Segurança e dados' },
  { valor: 'suporte', rotulo: 'Suporte' },
] as const;

/* ---------- Como começar ---------- */
export const MARCOS: Record<string, string> = {
  inicio: 'Teste grátis começa',
  publicacao: 'Seu hotel no ar',
  contratacao: 'Plano contratado',
};
