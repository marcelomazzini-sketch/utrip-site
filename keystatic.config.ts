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
      legenda: fields.text({ label: 'Texto alternativo / legenda' }),
    },
    { label }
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
    { label }
  );

const seo = fields.object(
  {
    titulo: fields.text({ label: 'Título SEO (até 60 caracteres)' }),
    descricao: fields.text({ label: 'Descrição SEO (até 160 caracteres)', multiline: true }),
  },
  { label: 'SEO da página' }
);

/* ---------- configuração ---------- */

export default config({
  storage,
  ui: {
    brand: { name: 'Utrip — Site' },
    navigation: {
      Geral: ['configuracoes'],
      Páginas: ['home', 'produto', 'planos', 'faq', 'contato'],
      Produto: ['funcionalidades', 'rotinas'],
      Legal: ['legal'],
    },
  },
  singletons: {
    configuracoes: singleton({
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
              description: 'O site acrescenta ?plan=<slug>&billing=<mensal|anual> + UTMs automaticamente.',
            }),
            vendas: fields.url({ label: 'Falar com vendas (WhatsApp, agenda ou formulário)' }),
          },
          { label: 'Links de redirecionamento' }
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
          { label: 'Rodapé' }
        ),
        seoPadrao: seo,
        gtmId: fields.text({ label: 'ID do Google Tag Manager (GTM-XXXX)', description: 'Opcional.' }),
      },
    }),

    home: singleton({
      label: 'Home',
      path: 'src/content/home',
      format: { data: 'json' },
      schema: {
        seo,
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
          { label: 'Hero (topo)' }
        ),
        numeros: fields.array(
          fields.object({
            valor: fields.text({ label: 'Valor' }),
            rotulo: fields.text({ label: 'Rótulo' }),
          }),
          { label: 'Números', itemLabel: (p) => `${p.fields.valor.value} — ${p.fields.rotulo.value}` }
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
          { label: 'Clientes' }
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
          { label: 'Seção Problema' }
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
          { label: 'Seção Solução' }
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
          { label: 'Como funciona' }
        ),
        demo: fields.object(
          {
            titulo: fields.text({ label: 'Título' }),
            texto: fields.text({ label: 'Texto', multiline: true }),
            midia: midia('Vídeo/demo', 'home'),
          },
          { label: 'Demo em vídeo' }
        ),
        depoimentos: fields.array(
          fields.object({
            texto: fields.text({ label: 'Depoimento', multiline: true }),
            nome: fields.text({ label: 'Nome' }),
            cargo: fields.text({ label: 'Cargo e hotel' }),
            foto: imagem('Foto', 'depoimentos'),
          }),
          { label: 'Depoimentos', itemLabel: (p) => p.fields.nome.value }
        ),
        ctaFinal: fields.object(
          {
            titulo: fields.text({ label: 'Título', multiline: true }),
            texto: fields.text({ label: 'Texto' }),
            ctaPrimario: cta('Botão principal', 'trial'),
            ctaSecundario: cta('Botão secundário', 'vendas'),
          },
          { label: 'Chamada final' }
        ),
      },
    }),

    produto: singleton({
      label: 'Produto',
      path: 'src/content/produto',
      format: { data: 'json' },
      schema: {
        seo,
        selo: fields.text({ label: 'Selo' }),
        titulo: fields.text({ label: 'Título', multiline: true }),
        subtitulo: fields.text({ label: 'Subtítulo', multiline: true }),
        rotuloFuncionalidades: fields.text({ label: 'Aba 1 (rótulo)', defaultValue: 'Por funcionalidade' }),
        rotuloRotinas: fields.text({ label: 'Aba 2 (rótulo)', defaultValue: 'Por rotina do hotel' }),
        introRotinas: fields.text({ label: 'Texto de introdução das rotinas', multiline: true }),
      },
    }),

    planos: singleton({
      label: 'Planos e preços',
      path: 'src/content/planos',
      format: { data: 'json' },
      schema: {
        seo,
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
        mostrarAnual: fields.checkbox({ label: 'Mostrar opção mensal/anual', defaultValue: true }),
        rotuloDescontoAnual: fields.text({ label: 'Selo do anual (ex.: 2 meses grátis)' }),
        planos: fields.array(
          fields.object({
            nome: fields.text({ label: 'Nome' }),
            slug: fields.text({ label: 'Identificador enviado ao checkout (plan=)' }),
            descricao: fields.text({ label: 'Para quem é', multiline: true }),
            precoMensal: fields.text({ label: 'Preço mensal (ex.: 299 ou "Sob consulta")' }),
            precoAnual: fields.text({ label: 'Preço mensal no plano anual' }),
            sufixo: fields.text({ label: 'Sufixo do preço', defaultValue: '/mês' }),
            destaque: fields.checkbox({ label: 'Plano em destaque' }),
            seloDestaque: fields.text({ label: 'Selo do destaque', defaultValue: 'Mais escolhido' }),
            recursos: fields.array(fields.text({ label: 'Recurso' }), {
              label: 'Recursos',
              itemLabel: (p) => p.value,
            }),
            cta: cta('Botão', 'contratar'),
          }),
          { label: 'Planos', itemLabel: (p) => p.fields.nome.value }
        ),
        nota: fields.text({ label: 'Nota abaixo dos planos', multiline: true }),
      },
    }),

    faq: singleton({
      label: 'FAQ',
      path: 'src/content/faq',
      format: { data: 'json' },
      schema: {
        seo,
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
      },
    }),

    contato: singleton({
      label: 'Contato / Vendas',
      path: 'src/content/contato',
      format: { data: 'json' },
      schema: {
        seo,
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
      },
    }),
  },

  collections: {
    funcionalidades: collection({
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
