/**
 * Fluxo de rascunho → prévia → publicação.
 *
 * - Rascunho = branch `conteudo/<nome>` no GitHub (o Keystatic grava as edições nela).
 * - Prévia   = deploy de preview da Vercel para essa branch.
 * - Publicar = merge da branch na `main` (a Vercel publica o site em seguida).
 *
 * As chamadas ao GitHub usam o token de quem está logado no CMS (cookie do Keystatic),
 * então só quem tem permissão de escrita no repositório consegue publicar.
 */
import type { AstroCookies } from 'astro';

export const REPO = 'marcelomazzini-sketch/utrip-site';
export const BRANCH_PRINCIPAL = 'main';
export const PREFIXO = 'conteudo/';
const API = `https://api.github.com/repos/${REPO}`;

const env = (k: string) => (typeof process !== 'undefined' ? process.env[k] : undefined) ?? (import.meta.env as any)[k];

/** Slug usado pela Vercel nos endereços de branch (git-<slug>). */
export function slugBranch(branch: string) {
  return branch.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

/** Endereço do site publicado (produção). */
export function urlProducao(fallback?: string) {
  const p = env('VERCEL_PROJECT_PRODUCTION_URL');
  return p ? `https://${p}` : fallback ?? '';
}

/**
 * Endereço de prévia de uma branch.
 * A Vercel usa <projeto>-git-<branch>-<conta>.vercel.app. Derivamos o padrão do endereço
 * da branch atual (VERCEL_BRANCH_URL + VERCEL_GIT_COMMIT_REF) ou de PREVIA_URL_MODELO,
 * ex.: https://utrip-site-git-{branch}-minha-conta.vercel.app
 */
export function urlPrevia(branch: string) {
  const modelo = env('PREVIA_URL_MODELO');
  if (modelo) return modelo.replace('{branch}', slugBranch(branch));
  const atual = env('VERCEL_BRANCH_URL');
  const ref = env('VERCEL_GIT_COMMIT_REF');
  if (atual && ref) {
    const marcador = `-git-${slugBranch(ref)}-`;
    if (atual.includes(marcador)) return `https://${atual.replace(marcador, `-git-${slugBranch(branch)}-`)}`;
  }
  return null;
}

export function tokenDoCms(cookies: AstroCookies) {
  return cookies.get('keystatic-gh-access-token')?.value ?? null;
}

export async function gh(token: string, caminho: string, init: RequestInit = {}) {
  const r = await fetch(caminho.startsWith('http') ? caminho : `${API}${caminho}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'utrip-site-publicacao',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init.headers ?? {}),
    },
  });
  const texto = await r.text();
  let dados: any = null;
  try { dados = texto ? JSON.parse(texto) : null; } catch { dados = texto; }
  return { ok: r.ok, status: r.status, dados };
}

/** Nome amigável para os arquivos alterados num rascunho. */
export function nomeAmigavel(arquivo: string) {
  const fixos: Record<string, string> = {
    'src/content/home.json': 'Home',
    'src/content/produto.json': 'Produto (visão geral)',
    'src/content/planos.json': 'Planos e preços',
    'src/content/faq.json': 'FAQ',
    'src/content/contato.json': 'Contato',
    'src/content/como-comecar.json': 'Como começar',
    'src/content/configuracoes.json': 'Configurações e links',
  };
  if (fixos[arquivo]) return { nome: fixos[arquivo], pagina: paginaDoArquivo(arquivo) };
  let m = arquivo.match(/^src\/content\/funcionalidades\/(.+)\.json$/);
  if (m) return { nome: `Funcionalidade: ${m[1].replace(/-/g, ' ')}`, pagina: `/funcionalidades/${m[1]}` };
  m = arquivo.match(/^src\/content\/rotinas\/(.+)\.json$/);
  if (m) return { nome: `Rotina: ${m[1].replace(/-/g, ' ')}`, pagina: `/rotinas/${m[1]}` };
  m = arquivo.match(/^src\/content\/legal\/(.+)\.mdoc$/);
  if (m) return { nome: `Legal: ${m[1].replace(/-/g, ' ')}`, pagina: `/legal/${m[1]}` };
  if (arquivo.startsWith('public/images/')) return { nome: `Imagem: ${arquivo.split('/').pop()}`, pagina: null };
  return { nome: arquivo, pagina: null };
}

function paginaDoArquivo(arquivo: string) {
  const mapa: Record<string, string> = {
    'src/content/home.json': '/',
    'src/content/produto.json': '/produto',
    'src/content/planos.json': '/planos',
    'src/content/faq.json': '/faq',
    'src/content/contato.json': '/contato',
    'src/content/como-comecar.json': '/como-comecar',
    'src/content/configuracoes.json': '/',
  };
  return mapa[arquivo] ?? null;
}

/** Normaliza o nome digitado para virar parte da branch. */
export function nomeParaBranch(nome: string) {
  const base = nome
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return base ? `${PREFIXO}${base}` : null;
}

export function mesmaOrigem(request: Request) {
  const origem = request.headers.get('origin');
  if (!origem) return true; // navegadores antigos não enviam em formulários same-origin
  return origem === new URL(request.url).origin;
}
