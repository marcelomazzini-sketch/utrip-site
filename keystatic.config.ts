import { createElement } from 'react';
import { config, fields, singleton, collection } from '@keystatic/core';

/**
 * Armazenamento do CMS
 * - Site publicado (build de produção, ex.: Vercel): GitHub. Cada edição vira commit no repositório.
 *   Requer as variáveis do GitHub App (ver README).
 * - `npm run dev`: local. As edições gravam direto nos arquivos.
 * Para forçar um modo, defina PUBLIC_KEYSTATIC_STORAGE=local ou =github.
 */
const modo = String(import.meta.env.PUBLIC_KEYSTATIC_STORAGE ?? '').trim().toLowerCase();
const usarGithub = modo === 'github' || (modo !== 'local' && import.meta.env.PROD);
const storage = usarGithub
  ? ({
      kind: 'github',
      repo: 'marcelomazzini-sketch/utrip-site',
      branchPrefix: 'conteudo/',
    } as const)
  : ({ kind: 'local' } as const);

/** Botão "Preview" do CMS: abre a prévia do rascunho (ou a página publicada, na main). */
const previa = (pagina: string) => `/previa?branch={branch}&to=${pagina}`;

/* ---------- campos reutilizáveis ---------- */

const imagem = (label: string, dir: string) =>
  fields.image({
    label,
    directory: `public/images/${dir}`,
    publicPath: `/images/${dir}/`,
    description: 'Prints do sistema: PNG/WebP, largura mínima de 1600px.',
  });

const midia = (label: string, dir: string) =>
  fields.object(
    {
      tipo: fields.select({
        label: 'Tipo de mídia',
        options: [
          { label: 'Print em janela de navegador (desktop)', value: 'browser' },
          { label: 'Print em celular', value: 'phone' },
          { label: 'Vídeo', value: 'video' },
          { label: 'Imagem livre', value: 'image' },
          { label: 'Sem mídia', value: 'nenhuma' },
        ],
        defaultValue: 'browser',
      }),
      imagem: imagem('Imagem / print (ou capa do vídeo)', dir),
      videoUrl: fields.url({
        label: 'URL do vídeo',
        description: 'YouTube, Vimeo ou arquivo .mp4. Usado apenas quando o tipo é Vídeo.',
      }),
      legenda: fields.text({ label: 'Texto alternativo / legenda', description: 'Descreve a imagem para leitores de tela e buscadores.' }),
    },
    { label, layout: [12, 12, 6, 6] }
  );

const cta = (label: string, defaultAcao: string) =>
  fields.object(
    {
      texto: fields.text({ label: 'Texto do botão' }),
      acao: fields.select({
        label: 'Destino',
        options: [
          { label: 'Testar grátis (trial)', value: 'trial' },
          { label: 'Contratar', value: 'contratar' },
          { label: 'Falar com vendas', value: 'vendas' },
          { label: 'Entrar', value: 'login' },
          { label: 'Ver planos (página interna)', value: 'planos' },
          { label: 'Ver produto (página interna)', value: 'produto' },
        ],
        defaultValue: defaultAcao,
      }),
    },
    { label, layout: [6, 6] }
  );

const seo = fields.object(
  {
    titulo: fields.text({ label: 'Título SEO (até 60 caracteres)' }),
    descricao: fields.text({ label: 'Descrição SEO (até 160 caracteres)', multiline: true }),
  },
  { label: 'SEO · como a página aparece no Google', layout: [12, 12] }
);

/* ---------- configuração ---------- */

export default config({
  storage,
  ui: {
    brand: {
      name: 'Utrip · Site',
      mark: ({ colorScheme }) =>
        createElement('img', {
          src: colorScheme === 'dark' ? '/brand/utrip-simbolo-branco.svg' : '/brand/utrip-simbolo-preto.svg',
          alt: '',
          height: 22,
          width: 22,
        }),
    },
    navigation: {
      Geral: ['configuracoes'],
      Páginas: ['home', 'produto', 'comoComecar', 'planos', 'faq', 'contato'],
      Produto: ['funcionalidades', 'rotinas'],
      Legal: ['legal'],
    },
  },
  singletons: {
    configuracoes: singleton({
      previewUrl: previa('/'),
      label: 'Configurações e links',
      path: 'src/content/configuracoes',
      format: { data: 'json' },
      schema: {
        nomeProduto: fields.text({ label: 'Nome do produto', defaultValue: 'Utrip' }),
        links: fields.object(
          {
            login: fields.url({ label: 'Entrar (login do sistema)' }),
            trial: fields.url({ label: 'Testar grátis (cadastro/trial)' }),
            contratar: fields.url({
              label: 'Contratar (checkout)',
              description: 'O site acrescenta ?plan=<slug>&billing=anual + UTMs automaticamente.',
            }),
            vendas: fields.url({ label: 'Falar com vendas (WhatsApp, agenda ou formulário)' }),
          },
          { label: 'Links de redirecionamento', description: 'Endereços do sistema usados pelos botões do site.', layout: [6, 6, 6, 6] }
        ),
        repassarUtm: fields.checkbox({
          label: 'Repassar UTMs da visita para os links do sistema',
          defaultValue: true,
        }),
        textoEntrar: fields.text({ label: 'Texto do link Entrar', defaultValue: 'Entrar' }),
        ctaCabecalho: cta('Botão do cabeçalho', 'trial'),
        rodape: fields.object(
          {
            descricao: fields.text({ label: 'Texto curto', multiline: true }),
            email: fields.text({ label: 'E-mail de contato' }),
            instagram: fields.url({ label: 'Instagram' }),
            linkedin: fields.url({ label: 'LinkedIn' }),
          },
          { label: 'Rodapé', layout: [12, 12, 6, 6] }
        ),
        seoPadrao: seo,
        gtmId: fields.text({ label: 'ID do Google Tag Manager (GTM-XXXX)', description: 'Opcional.' }),
      },
    }),

    home: singleton({
      previewUrl: previa('/'),
      label: 'Home',
      path: 'src/content/home',
      format: { data: 'json' },
      schema: {
        hero: fields.object(
          {
            selo: fields.text({ label: 'Selo acima do título' }),
            titulo: fields.text({ label: 'Título', multiline: true }),
            destaque: fields.text({
              label: 'Palavra/trecho em destaque amarelo',
              description: 'Precisa aparecer exatamente igual dentro do título.',
            }),
            subtitulo: fields.text({ label: 'Subtítulo', multiline: true }),
            ctaPrimario: cta('Botão principal', 'trial'),
            ctaSecundario: cta('Botão secundário', 'planos'),
            nota: fields.text({ label: 'Nota abaixo dos botões' }),
            midia: midia('Mídia do hero', 'home'),
          },
          { label: '01 · Topo da página (hero)', description: 'Primeira tela: título grande, botões e o print do sistema sobre a faixa preta.', layout: [12, 12, 12, 12, 6, 6, 12, 12] }
        ),
        numeros: fields.array(
          fields.object({
            valor: fields.text({ label: 'Valor', description: 'Curto: 120+, R$ 3 mi, 24/7' }),
            rotulo: fields.text({ label: 'Rótulo' }),
          }, { layout: [4, 8] }),
          { label: '02 · Números (faixa preta)', description: 'Blocos logo abaixo do print. O primeiro número aparece maior e também na seção de depoimentos.', itemLabel: (p) => `${p.fields.valor.value} — ${p.fields.rotulo.value}` }
        ),
        clientes: fields.object(
          {
            titulo: fields.text({ label: 'Título da faixa' }),
            logos: fields.array(
              fields.object({
                nome: fields.text({ label: 'Nome do cliente' }),
                logo: imagem('Logo (PNG/SVG)', 'clientes'),
              }),
              { label: 'Logos', itemLabel: (p) => p.fields.nome.value }
            ),
          },
          { label: '03 · Logos de clientes', description: 'Faixa com logos em cinza. Sem logos, aparecem espaços reservados.' }
        ),
        problema: fields.object(
          {
            titulo: fields.text({ label: 'Título', multiline: true }),
            itens: fields.array(
              fields.object({
                titulo: fields.text({ label: 'Título' }),
                texto: fields.text({ label: 'Texto', multiline: true }),
              }),
              { label: 'Dores', itemLabel: (p) => p.fields.titulo.value }
            ),
          },
          { label: '04 · Problema (fundo preto)', description: 'Título à esquerda e as dores numeradas 01, 02 e 03.' }
        ),
        solucao: fields.object(
          {
            selo: fields.text({ label: 'Selo' }),
            titulo: fields.text({ label: 'Título', multiline: true }),
            texto: fields.text({ label: 'Texto', multiline: true }),
            frase: fields.text({ label: 'Frase de destaque (bloco amarelo)', multiline: true }),
            modulos: fields.array(
              fields.object({
                nome: fields.text({ label: 'Nome do módulo' }),
                texto: fields.text({ label: 'Descrição', multiline: true }),
                midia: midia('Mídia', 'home'),
              }),
              { label: 'Módulos', itemLabel: (p) => p.fields.nome.value }
            ),
          },
          { label: '05 · Solução (blocos dos módulos)', description: 'Blocos com os módulos e o bloco amarelo com a frase de destaque. Em seguida vem a faixa "Um dia no hotel", montada automaticamente a partir das Rotinas.' }
        ),
        passos: fields.object(
          {
            titulo: fields.text({ label: 'Título' }),
            itens: fields.array(
              fields.object({
                titulo: fields.text({ label: 'Título' }),
                texto: fields.text({ label: 'Texto', multiline: true }),
              }),
              { label: 'Passos', itemLabel: (p) => p.fields.titulo.value }
            ),
          },
          { label: '07 · Como funciona (passos)', description: 'Passos numerados com números grandes.' }
        ),
        demo: fields.object(
          {
            titulo: fields.text({ label: 'Título' }),
            texto: fields.text({ label: 'Texto', multiline: true }),
            midia: midia('Vídeo/demo', 'home'),
          },
          { label: '08 · Demonstração em vídeo', description: 'Faixa preta com o vídeo. Escolha o tipo Vídeo e informe a URL.' }
        ),
        depoimentos: fields.array(
          fields.object({
            texto: fields.text({ label: 'Depoimento', multiline: true, description: 'Curto e com um resultado concreto. O primeiro aparece em destaque.' }),
            nome: fields.text({ label: 'Nome' }),
            cargo: fields.text({ label: 'Cargo e hotel' }),
            foto: imagem('Foto', 'depoimentos'),
          }),
          { label: '09 · Depoimentos', itemLabel: (p) => p.fields.nome.value }
        ),
        ctaFinal: fields.object(
          {
            titulo: fields.text({ label: 'Título', multiline: true }),
            texto: fields.text({ label: 'Texto' }),
            ctaPrimario: cta('Botão principal', 'trial'),
            ctaSecundario: cta('Botão secundário', 'vendas'),
          },
          { label: '12 · Chamada final', description: 'Última seção antes do rodapé. Antes dela aparecem Planos (10) e FAQ (11), editados nas páginas próprias.' }
        ),
        seo,
      },
    }),

    produto: singleton({
      previewUrl: previa('/produto'),
      label: 'Produto',
      path: 'src/content/produto',
      format: { data: 'json' },
      schema: {
        selo: fields.text({ label: 'Selo' }),
        titulo: fields.text({ label: 'Título', multiline: true }),
        subtitulo: fields.text({ label: 'Subtítulo', multiline: true }),
        rotuloFuncionalidades: fields.text({ label: 'Aba 1 (rótulo)', defaultValue: 'Por funcionalidade' }),
        rotuloRotinas: fields.text({ label: 'Aba 2 (rótulo)', defaultValue: 'Por rotina do hotel' }),
        introRotinas: fields.text({ label: 'Texto de introdução das rotinas', multiline: true }),
        seo,
      },
    }),

    comoComecar: singleton({
      label: 'Como começar (passo a passo)',
      path: 'src/content/como-comecar',
      format: { data: 'json' },
      previewUrl: previa('/como-comecar'),
      schema: {
        selo: fields.text({ label: 'Selo do topo', defaultValue: 'Como começar' }),
        titulo: fields.text({ label: 'Título', multiline: true }),
        destaque: fields.text({ label: 'Trecho em destaque amarelo', description: 'Precisa aparecer igual dentro do título.' }),
        subtitulo: fields.text({ label: 'Subtítulo (uma frase)', multiline: true, description: 'Use {n} para o número de passos, que se atualiza sozinho.' }),
        tempoTotal: fields.text({ label: 'Tempo total estimado (ex.: 30 min)', description: 'Deixe em branco para esconder.' }),
        passos: fields.array(
          fields.object(
            {
              titulo: fields.text({ label: 'Passo', description: 'Até 4 palavras. Ex.: Cadastre os quartos' }),
              texto: fields.text({ label: 'Explicação', multiline: true, description: 'Uma frase curta.' }),
              tempo: fields.text({ label: 'Tempo (opcional)', description: 'Ex.: 5 min' }),
              marco: fields.select({
                label: 'Marco',
                description: 'Marcos aparecem em destaque na trilha.',
                options: [
                  { label: 'Passo comum', value: 'nenhum' },
                  { label: 'Início do teste grátis', value: 'inicio' },
                  { label: 'Site no ar / publicação', value: 'publicacao' },
                  { label: 'Contratação do plano', value: 'contratacao' },
                ],
                defaultValue: 'nenhum',
              }),
              midia: midia('Print do passo (opcional)', 'como-comecar'),
            },
            { layout: [8, 4, 6, 6, 12] }
          ),
          {
            label: 'Passos',
            description: 'Arraste para mudar a ordem. A numeração é automática.',
            itemLabel: (p) => `${p.fields.titulo.value || 'Novo passo'}${p.fields.tempo.value ? ` · ${p.fields.tempo.value}` : ''}`,
          }
        ),
        chamadaFinal: fields.object(
          {
            titulo: fields.text({ label: 'Título', multiline: true }),
            texto: fields.text({ label: 'Texto' }),
            cta: cta('Botão', 'trial'),
          },
          { label: 'Chamada final' }
        ),
        home: fields.object(
          {
            mostrar: fields.checkbox({ label: 'Mostrar bloco na Home', defaultValue: true }),
            titulo: fields.text({ label: 'Título do bloco', multiline: true, description: 'Use {n} para o número de passos.' }),
            linkTexto: fields.text({ label: 'Texto do link para a página', defaultValue: 'Ver o passo a passo' }),
          },
          { label: 'Bloco na Home', description: 'Faixa com a trilha resumida, logo após "Um dia no hotel".' }
        ),
        seo,
      },
    }),

    planos: singleton({
      previewUrl: previa('/planos'),
      label: 'Planos e preços',
      path: 'src/content/planos',
      format: { data: 'json' },
      schema: {
        titulo: fields.text({ label: 'Título', multiline: true }),
        subtitulo: fields.text({ label: 'Subtítulo', multiline: true }),
        destaques: fields.array(fields.text({ label: 'Destaque' }), {
          label: 'Destaques do topo (3 frases curtas)',
          itemLabel: (p) => p.value,
        }),
        trial: fields.object(
          {
            mostrar: fields.checkbox({ label: 'Mostrar bloco de teste grátis', defaultValue: true }),
            titulo: fields.text({ label: 'Título (ex.: Teste grátis por 14 dias.)', multiline: true }),
            texto: fields.text({ label: 'Texto', multiline: true }),
            cta: fields.object(
              {
                texto: fields.text({ label: 'Texto do botão' }),
                acao: fields.select({ label: 'Destino', options: [{ label: 'Testar grátis (trial)', value: 'trial' }], defaultValue: 'trial' }),
              },
              { label: 'Botão' }
            ),
          },
          { label: 'Teste grátis (Free Trial)' }
        ),
        textoTrialNosPlanos: fields.text({ label: 'Link abaixo do botão de cada plano', defaultValue: 'ou comece pelo teste grátis' }),
        condicoes: fields.text({
          label: 'Condição de pagamento (acima dos planos)',
          description: 'Todos os planos são anuais, pagos à vista ou parcelados.',
          defaultValue: 'Plano anual · à vista ou em 12x',
        }),
        parcelas: fields.integer({ label: 'Número de parcelas', defaultValue: 12 }),
        planos: fields.array(
          fields.object({
            nome: fields.text({ label: 'Nome' }),
            slug: fields.text({ label: 'Identificador enviado ao checkout (plan=)' }),
            descricao: fields.text({ label: 'Para quem é', multiline: true }),
            valorParcela: fields.text({ label: 'Valor de cada parcela (ex.: 299 ou "Sob consulta")' }),
            valorAVista: fields.text({ label: 'Valor à vista, total do ano (ex.: 2.990)', description: 'Deixe em branco para não mostrar.' }),
            destaque: fields.checkbox({ label: 'Plano em destaque' }),
            seloDestaque: fields.text({ label: 'Selo do destaque', defaultValue: 'Mais escolhido' }),
            recursos: fields.array(fields.text({ label: 'Recurso' }), {
              label: 'Recursos',
              itemLabel: (p) => p.value,
            }),
            cta: cta('Botão', 'contratar'),
          }, { layout: [6, 6, 12, 6, 6, 6, 6, 12, 12] }),
          { label: 'Planos', itemLabel: (p) => p.fields.nome.value }
        ),
        nota: fields.text({ label: 'Nota abaixo dos planos', multiline: true }),
        seo,
      },
    }),

    faq: singleton({
      previewUrl: previa('/faq'),
      label: 'FAQ',
      path: 'src/content/faq',
      format: { data: 'json' },
      schema: {
        titulo: fields.text({ label: 'Título' }),
        subtitulo: fields.text({ label: 'Subtítulo', multiline: true }),
        perguntas: fields.array(
          fields.object({
            pergunta: fields.text({ label: 'Pergunta' }),
            resposta: fields.text({ label: 'Resposta', multiline: true }),
            categoria: fields.select({
              label: 'Categoria',
              options: [
                { label: 'Teste grátis e contratação', value: 'contratacao' },
                { label: 'Produto e funcionalidades', value: 'produto' },
                { label: 'Pagamentos e financeiro', value: 'pagamentos' },
                { label: 'Implantação e integrações', value: 'implantacao' },
                { label: 'Segurança e dados', value: 'seguranca' },
                { label: 'Suporte', value: 'suporte' },
              ],
              defaultValue: 'contratacao',
            }),
            naHome: fields.checkbox({ label: 'Mostrar também na Home', defaultValue: false }),
            naPaginaPlanos: fields.checkbox({ label: 'Mostrar também na página de Planos', defaultValue: false }),
          }),
          { label: 'Perguntas', itemLabel: (p) => `${p.fields.categoria.value} · ${p.fields.pergunta.value}` }
        ),
        seo,
      },
    }),

    contato: singleton({
      previewUrl: previa('/contato'),
      label: 'Contato / Vendas',
      path: 'src/content/contato',
      format: { data: 'json' },
      schema: {
        titulo: fields.text({ label: 'Título', multiline: true }),
        texto: fields.text({ label: 'Texto', multiline: true }),
        canais: fields.array(
          fields.object({
            rotulo: fields.text({ label: 'Rótulo (ex.: WhatsApp)' }),
            valor: fields.text({ label: 'Texto exibido' }),
            url: fields.url({ label: 'Link' }),
          }),
          { label: 'Canais', itemLabel: (p) => p.fields.rotulo.value }
        ),
        seo,
      },
    }),
  },

  collections: {
    funcionalidades: collection({
      previewUrl: previa('/funcionalidades/{slug}'),
      label: 'Funcionalidades (grupos)',
      slugField: 'nome',
      path: 'src/content/funcionalidades/*',
      format: { data: 'json' },
      columns: ['ordem'],
      schema: {
        nome: fields.slug({ name: { label: 'Nome do grupo' } }),
        ordem: fields.integer({ label: 'Ordem no menu', defaultValue: 1 }),
        resumo: fields.text({ label: 'Resumo curto (menu e cards)', multiline: true }),
        titulo: fields.text({ label: 'Título da página', multiline: true }),
        subtitulo: fields.text({ label: 'Subtítulo da página', multiline: true }),
        midia: midia('Mídia principal', 'funcionalidades'),
        recursos: fields.array(
          fields.object({
            titulo: fields.text({ label: 'Recurso' }),
            texto: fields.text({ label: 'Descrição', multiline: true }),
            midia: midia('Mídia (opcional)', 'funcionalidades'),
          }),
          { label: 'Recursos', itemLabel: (p) => p.fields.titulo.value }
        ),
        seo,
      },
    }),
    rotinas: collection({
      previewUrl: previa('/rotinas/{slug}'),
      label: 'Rotinas do hotel',
      slugField: 'nome',
      path: 'src/content/rotinas/*',
      format: { data: 'json' },
      columns: ['momento', 'ordem'],
      schema: {
        nome: fields.slug({ name: { label: 'Nome da rotina' } }),
        momento: fields.select({
          label: 'Momento do dia',
          options: [
            { label: 'Manhã', value: 'manha' },
            { label: 'Ao longo do dia', value: 'dia' },
            { label: 'Fim do dia', value: 'fim-dia' },
            { label: 'Fim do mês', value: 'mensal' },
          ],
          defaultValue: 'dia',
        }),
        ordem: fields.integer({ label: 'Ordem dentro do momento', defaultValue: 1 }),
        quem: fields.text({ label: 'Quem faz (ex.: Recepção, Financeiro)' }),
        resumo: fields.text({ label: 'Resumo curto (menu e cards)', multiline: true }),
        titulo: fields.text({ label: 'Título da página', multiline: true }),
        antes: fields.text({ label: 'Como é hoje (sem a Utrip)', multiline: true }),
        depois: fields.text({ label: 'Como fica com a Utrip', multiline: true }),
        passos: fields.array(
          fields.object({
            titulo: fields.text({ label: 'Passo' }),
            texto: fields.text({ label: 'Descrição', multiline: true }),
            midia: midia('Mídia (opcional)', 'rotinas'),
          }),
          { label: 'Passo a passo', itemLabel: (p) => p.fields.titulo.value }
        ),
        funcionalidades: fields.array(
          fields.relationship({ label: 'Funcionalidade', collection: 'funcionalidades' }),
          { label: 'Funcionalidades usadas', itemLabel: (p) => p.value ?? '' }
        ),
        seo,
      },
    }),
    legal: collection({
      previewUrl: previa('/legal/{slug}'),
      label: 'Páginas legais',
      slugField: 'titulo',
      path: 'src/content/legal/*',
      format: { contentField: 'conteudo' },
      schema: {
        titulo: fields.slug({ name: { label: 'Título' } }),
        atualizadoEm: fields.date({ label: 'Atualizado em' }),
        ordem: fields.integer({ label: 'Ordem no rodapé', defaultValue: 1 }),
        emRevisao: fields.checkbox({
          label: 'Documento em revisão jurídica',
          description: 'Exibe um aviso no topo da página. Desmarque após a aprovação do jurídico.',
          defaultValue: true,
        }),
        resumo: fields.text({ label: 'Resumo (topo da página)', multiline: true }),
        conteudo: fields.markdoc({ label: 'Conteúdo' }),
      },
    }),
  },
});
