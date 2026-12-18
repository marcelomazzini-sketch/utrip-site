# Site Utrip (v1)

Site institucional e comercial do SaaS Utrip. Ele não tem área logada: **Entrar**, **Testar grátis**, **Contratar** e **Falar com vendas** são links de redirecionamento para o sistema, configurados no CMS.

- **Site:** [Astro](https://astro.build), com páginas estáticas
- **CMS:** [Keystatic](https://keystatic.com), que guarda o conteúdo como JSON/Markdoc dentro deste repositório
- **Hospedagem:** Vercel, com um link de preview para cada Pull Request

## Rodar localmente

```bash
npm install
npm run dev
```

- Site: http://localhost:4321
- CMS: http://localhost:4321/keystatic. Em modo local, as edições gravam direto nos arquivos de `src/content/`.

## Estrutura

```
keystatic.config.ts      # schema do CMS: tudo o que é editável
src/content/             # conteúdo (editado pelo CMS)
  configuracoes.json     # links de redirecionamento, CTA do cabeçalho, rodapé, SEO padrão, GTM
  home.json · produto.json · planos.json · faq.json · contato.json
  funcionalidades/*.json # grupos de funcionalidades
  rotinas/*.json         # rotinas do hotel
  legal/*.mdoc           # Política de Privacidade e Termos de Uso (cookies estão na Política)
src/pages/               # páginas: /, /produto, /funcionalidades/[slug], /rotinas/[slug], /planos, /faq, /contato, /legal/[slug]
src/components/          # cabeçalho, rodapé, botões, molduras de mídia, planos, FAQ
src/styles/global.css    # tokens visuais (cores, tipografia, botões)
public/brand/            # logos (PNG oficiais + SVGs vetorizados)
public/images/           # imagens enviadas pelo CMS
```

## Navegação do produto

O produto pode ser explorado de duas formas, ambas gerenciadas pelo CMS na seção **Produto**:

| Navegação | Coleção no CMS | Páginas |
|---|---|---|
| **Por funcionalidade:** grupos como Vendas, Pagamentos, Financeiro, Dashboards, Gestão e Integrações | `src/content/funcionalidades/*.json` | `/funcionalidades/<slug>` |
| **Por rotina do hotel:** tarefas do dia a dia organizadas por momento e numeradas (01 Manhã, 02 Ao longo do dia, 03 Fim do dia, 04 Fim do mês). O site não usa horários. | `src/content/rotinas/*.json` | `/rotinas/<slug>` |

- No cabeçalho, "Funcionalidades" e "Rotinas" abrem um mega menu cada um. No celular, viram listas expansíveis.
- A página `/produto` reúne as duas visões em abas. O endereço `/produto#rotinas` abre direto a aba de rotinas.
- Cada rotina indica as **funcionalidades usadas**, e a página de cada funcionalidade lista automaticamente **as rotinas em que ela aparece**.
- A Home tem a faixa "Um dia no hotel", com as rotinas agrupadas por momento.
- A ordem é definida pelo campo **Ordem**. Nas rotinas, ela vale dentro de cada momento do dia.

## Links de redirecionamento

Os CTAs usam as URLs definidas em **CMS → Configurações e links**:

| Ação | Comportamento |
|---|---|
| `login` | Link direto |
| `trial` | Link direto |
| `contratar` | Recebe `?plan=<slug>&billing=anual` (o slug é definido em cada plano). Os planos são anuais, pagos à vista ou em 12x |
| `vendas` | Link direto (WhatsApp, agenda, formulário) |

Se a opção **Repassar UTMs** estiver ligada, as UTMs da visita (`utm_*`, `gclid`, `fbclid`) ficam guardadas na sessão e são anexadas a todos os links externos.

**Medição:** cada clique em CTA envia `cta_click` para o `dataLayer`, com `cta_evento` (`click_trial`, `click_login`, `click_vendas`, `click_contratar_<plano>`), `cta_plano` e `pagina`. Para ativar o GTM, informe o ID em Configurações.

## Direção visual

Estilo minimalista: preto `#0A0A0A`, cinzas (`#6B6B6B`, `#D9D9D9`, `#F4F4F4`) e amarelo `#FFD400`, que aparece **só em destaques**. A tipografia é Manrope e funciona como elemento gráfico: numerais grandes, números vazados e índices `01 / 03`. **O site não usa ícones.**

- **Bento grids assimétricos:** grid de 12 colunas, com células `.cel` e tamanhos `.s-3` a `.s-12` (largura) e `.r-2`/`.r-3` (altura). As variantes de cor são `branca`, `preta`, `grafite` e `amarela`. Abaixo de 1000px o grid passa a 6 colunas, e abaixo de 640px a 1.
- **Grafismos geométricos:** o componente `src/components/Grafismo.astro` desenha `arcos`, `aneis`, `grade`, `pontos`, `listras`, `circulo`, `meio-circulo` e `quarto`, sempre na cor do texto (`currentColor`).

Os tokens ficam em `src/styles/global.css`.

Molduras de mídia (selecionáveis no CMS):
- `browser`: print desktop em janela de navegador (PNG/WebP com largura ≥ 1600px)
- `phone`: print mobile em moldura de celular
- `video`: YouTube, Vimeo ou .mp4, com capa opcional. Só carrega depois do clique.
- `image`: imagem livre

Quando uma mídia ainda não tem imagem, aparece um placeholder quadriculado.

## Publicar na Vercel (uma vez)

1. Em vercel.com, use **Add New → Project** e importe `marcelomazzini-sketch/utrip-site`. O framework (Astro) é detectado automaticamente.
2. Depois do deploy, cada push na `main` atualiza o site e cada PR ganha uma URL de preview para validação.

## Editar conteúdo online (CMS no modo GitHub)

Em produção, o CMS grava no GitHub: cada edição vira um commit numa branch `conteudo/...`, que é revisada por Pull Request e tem preview na Vercel.

1. Rode localmente com `PUBLIC_KEYSTATIC_STORAGE=github npm run dev` e acesse `/keystatic`. O assistente cria o **GitHub App** e gera um `.env` com as chaves.
2. Copie essas variáveis, junto com `PUBLIC_KEYSTATIC_STORAGE=github`, para **Vercel → Settings → Environment Variables**.
3. No GitHub App criado, adicione a callback de produção: `https://SEU-DOMINIO/api/keystatic/github/oauth/callback`.
4. Quem for editar precisa ter acesso de escrita ao repositório.

## Como começar (passo a passo)

A página `/como-comecar` mostra o caminho do teste grátis até a publicação. Ela aparece no menu, no rodapé e num bloco da Home.

No CMS, em **Páginas → Como começar**, dá para adicionar, remover e arrastar passos. A numeração é automática, e `{n}` nos títulos vira o número de passos. Cada passo pode ser marcado como **marco** (início do teste, site no ar ou contratação), o que o destaca na trilha, e pode ter um print opcional.

## Rascunho, prévia e publicação

| Etapa | Onde | O que acontece |
|---|---|---|
| 1. Criar rascunho | `/publicar` → **Novo rascunho** | Cria a branch `conteudo/<nome>` a partir da `main` e abre o CMS nela |
| 2. Editar | CMS (`/keystatic/branch/conteudo%2F<nome>`) | Cada **Save** vira um commit no rascunho. O site publicado não muda |
| 3. Ver prévia | Botão **Preview** (no topo de cada página do CMS) ou **Ver prévia** no painel | `/previa` espera o deploy de prévia da Vercel com o último commit e abre a página. Uma faixa preta indica que é uma prévia |
| 4. Publicar | `/publicar` → **Publicar no site** (ou **Revisar e publicar**, na faixa da prévia) | Faz o merge do rascunho na `main` e apaga a branch. A Vercel publica em 1 a 2 minutos |

- O painel `/publicar` usa o login do CMS (cookie do Keystatic) para chamar a API do GitHub em nome de quem está editando.
- Editar direto na `main`, sem rascunho, publica na hora.
- **Endereço da prévia:** é calculado a partir de `VERCEL_BRANCH_URL`. Se a conta da Vercel usar outro padrão, defina `PREVIA_URL_MODELO`, por exemplo `https://utrip-site-git-{branch}-minha-conta.vercel.app`.
- **Proteção de deploy da Vercel:** por padrão, as prévias exigem login na Vercel. Para que editores sem conta na Vercel vejam as prévias, desative em *Settings → Deployment Protection → Vercel Authentication* (ou deixe ativo, se todos tiverem acesso ao time).

## Páginas legais e FAQ

- `/legal/politica-de-privacidade` e `/legal/termos-de-uso` são linkadas **apenas no rodapé**. Cada página tem um sumário fixo, gerado a partir dos títulos `## N. Título`.
- As duas são **minutas** e precisam de revisão jurídica. Os campos entre colchetes, como `[RAZÃO SOCIAL]`, `[CNPJ]` e `[PARCEIRO DE PAGAMENTOS]`, ainda precisam ser preenchidos. O aviso "Versão preliminar" some quando a opção *Documento em revisão jurídica* é desmarcada no CMS.
- O FAQ (`/faq`) é organizado em 6 categorias. Cada pergunta pode aparecer também na Home ou na página de Planos, conforme as opções marcadas no CMS.

## Pendências de conteúdo

Os números, preços, depoimentos, logos de clientes, integrações e textos legais são **provisórios**, servem para validar o layout e estão marcados como "00", "000" ou "a definir". Para a lista de decisões em aberto, veja o planejamento no projeto.
