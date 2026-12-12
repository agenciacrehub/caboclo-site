'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { categorias, produtos, lojas, fases, configuracao, promocoes } = require('../catalogo.js');

const raiz = path.join(__dirname, '..');
const arquivo = path.join(raiz, 'index.html');
const original = fs.readFileSync(arquivo, 'utf8');
const porCategoria = new Map(categorias.map((categoria) => [categoria.id, categoria]));
const porProduto = new Map(produtos.map((produto) => [produto.id, produto]));
const icon = (id) => `<svg aria-hidden="true" focusable="false"><use href="#i-${id}"/></svg>`;
const escapar = (valor) => String(valor).replace(/[&<>"']/g, (sinal) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[sinal]);
const zap = (numero, mensagem) => escapar(`https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`);
const caminhoCategoria = (id, prefixo = './') => `${prefixo}catalogo/${escapar(id)}/index.html`;
const foto = (produto, prefixo = './') => `${prefixo}assets/img/${escapar(produto.foto)}`;

function imagemProduto(produto, { prefixo = './', miniatura = false } = {}) {
  if (!produto.foto) return `<span class="no-product-photo"${miniatura ? ' aria-hidden="true"' : ''}>${icon('grid')}${miniatura ? '' : 'Foto indisponível'}</span>`;
  const alternativo = miniatura ? '' : escapar(produto.nome);
  const dimensoes = miniatura ? 'width="56" height="56"' : 'width="360" height="240"';
  return `<img src="${foto(produto, prefixo)}" alt="${alternativo}" ${dimensoes} fetchpriority="low">`;
}

function categoriaHTML(categoria) {
  return `<a class="category-card" href="${caminhoCategoria(categoria.id)}" data-category="${escapar(categoria.id)}">
  <img src="${foto(categoria)}" alt="" width="480" height="290" fetchpriority="low">
  <div><h3>${escapar(categoria.nome)}</h3><p>${escapar(categoria.resumo)}</p></div>
  <span class="category-arrow">${icon('up')}</span>
</a>`;
}

function produtoHTML(produto, { prefixo = './', controles = true } = {}) {
  const categoria = porCategoria.get(produto.categoria);
  const id = escapar(produto.id);
  const nome = escapar(produto.nome);
  return `<article class="product-card" data-product="${id}">
  <div class="product-photo">${imagemProduto(produto, { prefixo })}</div>
  <div class="product-info">
    <div class="product-category">${escapar(categoria.nome)}</div>
    <h4>${nome}</h4>
    <ul class="specs mono" aria-label="Especificações">${produto.specs.map((spec) => `<li>${escapar(spec)}</li>`).join('')}</ul>
    ${controles ? `<div class="card-controls" hidden>
      <div class="quantity card-quantity">
        <button type="button" class="icon-button" data-card-delta="-1" aria-label="Diminuir quantidade de ${nome}">${icon('minus')}</button>
        <input data-card-quant type="number" min="1" max="999" value="1" step="1" inputmode="numeric" aria-label="Quantidade de ${nome}">
        <button type="button" class="icon-button" data-card-delta="1" aria-label="Aumentar quantidade de ${nome}">${icon('plus')}</button>
      </div>
      <button type="button" class="button button-ink product-add" data-add="${id}" aria-label="Adicionar à lista o item ${nome}">
        Adicionar à lista ${icon('plus')}
      </button>
    </div>` : `<a class="button button-ink product-add" href="${zap(configuracao.whatsappGeral, `Olá! Quero um orçamento de ${produto.nome}.`)}" target="_blank" rel="noopener">Pedir orçamento</a>`}
  </div>
</article>`;
}

function lojaHTML(loja) {
  const destino = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(loja.mapa)}`;
  const mensagem = `Olá! Vim pelo site e quero falar com a unidade ${loja.nome}.`;
  return `<article class="store-card" id="loja-${escapar(loja.id)}" data-loja="${escapar(loja.id)}">
  <a class="store-photo" href="${escapar(destino)}" target="_blank" rel="noopener" aria-label="${escapar(loja.bairro)}, como chegar à unidade ${escapar(loja.nome)}" data-rota="${escapar(loja.id)}">
    <img src="${foto(loja)}" style="object-position:${escapar(loja.enquadramento)}" alt="" width="520" height="270" fetchpriority="low">
    <span>${escapar(loja.bairro)}</span>
  </a>
  <div class="store-info">
    <h3>${escapar(loja.nome)}</h3>
    <p class="store-status mono" hidden></p>
    <p>${icon('pin')} ${escapar(loja.endereco)}</p>
    <p>${icon('clock')} ${escapar(loja.horario)}</p>
    <p>${icon('phone')} <a href="tel:+55${escapar(loja.fixo ?? loja.whatsapp.slice(2))}">${escapar(loja.textoFixo ?? loja.textoWhatsApp)}</a></p>
    <p class="store-note">${escapar(loja.detalhe)}</p>
    <div class="store-actions">
      <a class="button button-outline" href="${zap(loja.whatsapp, mensagem)}" data-whatsapp="loja-${escapar(loja.id)}" target="_blank" rel="noopener">${icon('chat')} WhatsApp</a>
      <a class="button button-outline" href="${escapar(destino)}" target="_blank" rel="noopener" data-rota="${escapar(loja.id)}">Como chegar ${icon('up')}</a>
    </div>
  </div>
</article>`;
}

function tagProduto(id) {
  const produto = porProduto.get(id);
  const nome = escapar(produto.nome);
  return `<article class="stage-product">
  ${imagemProduto(produto, { miniatura: true })}
  <div><strong>${nome}</strong><span class="mono">${escapar(produto.specs[0])}</span></div>
  <button type="button" class="button button-outline" data-add="${escapar(id)}" aria-label="+ Lista: ${nome}" hidden>${icon('plus')}<span aria-hidden="true">Lista</span></button>
</article>`;
}

function etapaHTML(fase) {
  const id = escapar(fase.id);
  return `<div class="stage-panel" id="fase-${id}" role="tabpanel" aria-labelledby="etiqueta-fase-${id}"${id === 'acabamento' ? '' : ' hidden'}>
  <p class="stage-caption mono" id="etiqueta-fase-${id}">${escapar(fase.nome)} · ${escapar(fase.texto)}</p>
  <div class="stage-tags">${fase.produtos.map(tagProduto).join('\n')}</div>
</div>`;
}

function campanhaHTML(campanha) {
  const titulo = escapar(campanha.titulo);
  const produto = campanha.produto ? porProduto.get(campanha.produto) : null;
  if (campanha.produto && !produto) throw new Error(`Produto de oferta não cadastrado: ${campanha.produto}`);
  const imagem = campanha.imagem
    ? `<img class="campaign-art" src="./assets/img/${escapar(campanha.imagem)}" alt="${escapar(campanha.alt || '')}" width="640" height="800" fetchpriority="low">`
    : '';
  const preco = campanha.preco ? `<p class="campaign-price mono">R$ ${escapar(campanha.preco)}</p>` : '';
  const mensagem = zap(configuracao.whatsappGeral, `Olá! Vi a oferta de ${campanha.titulo} no site da Caboclo. Podem confirmar a vigência e as condições?`);
  return `<article class="campaign-card">
    ${imagem}
    <div class="campaign-content">
      <h3>${titulo}</h3><p>${escapar(campanha.texto)}</p>${preco}
      <div class="campaign-actions">
        ${produto ? `<button type="button" class="button button-ink campaign-add" data-add="${escapar(produto.id)}" data-offer-add aria-label="Adicionar à lista a oferta de ${titulo}" hidden>Adicionar à lista ${icon('plus')}</button>` : ''}
        <a class="text-link" href="${mensagem}" aria-label="Consultar oferta de ${titulo}" data-whatsapp="promocao" target="_blank" rel="noopener">Consultar oferta ${icon('up')}</a>
      </div>
    </div>
  </article>`;
}

const publicadas = promocoes.filter((campanha) => campanha.publicar === true);
const promos = publicadas.length ? [`<section id="promocoes" class="campaigns section-light" aria-labelledby="titulo-promocoes">
  <div class="shell">
    <header class="section-heading">
      <h2 id="titulo-promocoes">Ofertas em destaque<span class="dot">.</span></h2>
      <p class="section-intro">Valores das artes promocionais em Pix ou espécie. Confirme a vigência pelo WhatsApp.</p>
    </header>
    <div class="campaign-grid">${publicadas.map(campanhaHTML).join('\n')}</div>
    ${publicadas.some((campanha) => campanha.produto) ? '<a class="button button-accent campaign-list" href="#orcamento" data-open-list="ofertas">Abrir minha lista ' + icon('arrow') + '</a>' : ''}
  </div>
</section>`] : [];

const avaliacao = configuracao.avaliacoes;
const preenchimento = avaliacao ? Math.max(0, Math.min(100, Number(String(avaliacao.nota).replace(',', '.')) * 20)) : 0;
const provas = [
  ...(avaliacao ? [`<div class="rating-summary"><p class="rating-number mono">${escapar(avaliacao.nota)}<span> / 5</span></p><div><p class="rating-stars" style="--rating-fill:${preenchimento}%" aria-hidden="true">★★★★★</p><p>${escapar(avaliacao.total)} avaliações no Google</p></div></div>`] : []),
  ...(configuracao.depoimentos.length ? [`<div class="review-grid">${configuracao.depoimentos.map((item) =>
    `<figure class="review-card"><blockquote><p>${escapar(item.texto)}</p></blockquote><figcaption><a href="${escapar(item.url)}" target="_blank" rel="noopener" aria-label="${escapar(item.nome)} · perfil de avaliações no Google">${escapar(item.nome)} ${icon('up')}</a><span>Google Maps</span></figcaption></figure>`
  ).join('\n')}</div>`] : []),
  ...configuracao.obras.map((item) => `<article><h3>${escapar(item.nome)}</h3><p>${escapar(item.texto)}</p></article>`)
];

function estruturadoLoja(loja) {
  const telefone = loja.fixo ? '+55' + loja.fixo : '+' + loja.whatsapp;
  return {
    '@type': 'HardwareStore',
    ...(configuracao.urlPublica && { '@id': new URL(`#loja-${loja.id}`, configuracao.urlPublica).href, url: configuracao.urlPublica }),
    name: `Caboclo Construções · ${loja.nome}`,
    telephone: telefone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: loja.endereco,
      addressLocality: 'Parnaíba',
      addressRegion: 'PI',
      addressCountry: 'BR'
    },
    openingHoursSpecification: [
      ...loja.semana.map(([opens, closes]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens, closes })),
      ...loja.sabado.map(([opens, closes]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens, closes }))
    ]
  };
}

const estruturado = JSON.stringify({ '@context': 'https://schema.org', '@graph': lojas.map(estruturadoLoja) }, null, 2).replace(/</g,'\\u003c');
const blocos = {
  'dados-lojas': [`<script type="application/ld+json">\n${estruturado}\n</script>`],
  'prova-hero': [avaliacao
    ? `<a class="hero-proof" href="#titulo-provas">Google · ${escapar(avaliacao.nota)} de 5 em ${escapar(avaliacao.total)} avaliações</a>`
    : ''],
  fases: fases.map(etapaHTML),
  faixa: categorias.map((categoria) => `<li><a href="${caminhoCategoria(categoria.id)}">${escapar(categoria.nome)}</a></li>`),
  promocoes: promos,
  categorias: categorias.map(categoriaHTML),
  produtos: produtos.map((produto) => produtoHTML(produto)),
  filtros: [{ id: '', nome: 'Todos' }, ...categorias].map(({ id, nome }) =>
    `<button type="button" class="chip" data-filter="${escapar(id)}" aria-pressed="false">${escapar(nome)}</button>`
  ),
  lojas: lojas.map(lojaHTML),
  'selecao-mapa': lojas.map(({ id, nome }) => `<button class="button button-outline" type="button" data-mapa="${escapar(id)}" aria-pressed="false">${escapar(nome)}</button>`),
  unidades: lojas.map(({ id, nome }) => `<option value="${escapar(id)}">${escapar(nome)}</option>`),
  provas,
  marcas: configuracao.marcas.map((marca) => `<li><img src="${foto(marca)}" alt="${escapar(marca.nome)}" width="145" height="56" fetchpriority="low"></li>`)
};

function atualizar(destino, conteudo) {
  if (fs.existsSync(destino) && fs.readFileSync(destino, 'utf8') === conteudo) return;
  if (process.argv.includes('--check')) {
    process.exitCode = 1;
    console.error(`${path.relative(raiz, destino)} está desatualizado. Execute node scripts/gerar-conteudo.cjs.`);
    return;
  }
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, conteudo);
}

let html = original;
for (const [nome, partes] of Object.entries(blocos)) {
  const regiao = new RegExp(`^( +)(<!-- início: ${nome} -->)\\n[\\s\\S]*?^ +(?:<!-- fim: ${nome} -->)`, 'm');
  if (!regiao.test(html)) throw new Error(`Marcadores do bloco "${nome}" ausentes em index.html.`);
  html = html.replace(regiao, (_, recuo, inicio) => {
    const conteudo = partes.join('\n').split('\n').filter(Boolean).map((linha) => recuo + linha).join('\n');
    return [recuo + inicio, conteudo, `${recuo}<!-- fim: ${nome} -->`].filter(Boolean).join('\n');
  });
}
atualizar(arquivo, html);

for (const categoria of categorias) {
  const nome = escapar(categoria.nome);
  const itens = produtos.filter((produto) => produto.categoria === categoria.id);
  const canonical = configuracao.urlPublica
    ? `<link rel="canonical" href="${escapar(new URL(`catalogo/${categoria.id}/`, configuracao.urlPublica).href)}">`
    : '';
  const mensagem = zap(configuracao.whatsappGeral, `Olá! Quero pedir um orçamento de ${categoria.nome.toLowerCase()}.`);
  atualizar(path.join(raiz, 'catalogo', categoria.id, 'index.html'), `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="description" content="${nome} em Parnaíba, Piauí. ${escapar(categoria.descricao)}">
  <title>${nome} em Parnaíba | Caboclo Construções</title>
  ${canonical}
  <link rel="icon" href="../../assets/img/favicon.png" type="image/png">
  <link rel="stylesheet" href="../../styles.css">
</head>
<body class="category-page">
  <header class="category-page-header"><div class="shell"><a class="brand" href="../../index.html"><img src="../../assets/img/logo-96.webp" width="44" height="44" alt=""><span><strong>Caboclo</strong> <small>Construções</small></span></a><a href="../../index.html#catalogo">Voltar ao catálogo</a></div></header>
  <main class="shell">
    <header class="category-page-intro"><p class="kicker"><span></span> Catálogo · Parnaíba, PI</p><h1>${nome}<span class="dot">.</span></h1><p>${escapar(categoria.descricao)}</p><a class="button button-accent" href="${mensagem}" target="_blank" rel="noopener">Pedir orçamento pelo WhatsApp</a></header>
    <section aria-label="Produtos da categoria" class="product-grid">${itens.map((produto) => produtoHTML(produto, { prefixo: '../../', controles: false })).join('\n')}</section>
    <nav class="category-page-nav" aria-label="Outras categorias">${categorias.filter((item) => item.id !== categoria.id).map((item) => `<a href="../${escapar(item.id)}/index.html">${escapar(item.nome)}</a>`).join('\n')}</nav>
  </main>
</body>
</html>\n`);
}
