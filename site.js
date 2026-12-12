'use strict';

(() => {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const raiz = document.documentElement;
  const movimento = matchMedia('(prefers-reduced-motion: no-preference)');
  const chaveLista = 'caboclo-orcamento-v1';
  const porProduto = new Map(produtos.map((produto) => [produto.id, produto]));
  const porCategoria = new Map(categorias.map((categoria) => [categoria.id, categoria]));
  const porLoja = new Map(lojas.map((loja) => [loja.id, loja]));
  const taxa = /^[A-Za-z0-9_-]+$/;
  const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const escapar = (texto) => texto.replace(/[<>&"]/g, (sinal) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[sinal]);
  const normalizar = (texto) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const palavras = (texto) => normalizar(texto).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const whatsapp = (numero, mensagem, origem) => {
    const url = new URL(`https://wa.me/${numero}`);
    if (mensagem) url.searchParams.set('text', mensagem);
    if (origem && taxa.test(origem)) {
      url.searchParams.set('utm_source', 'site');
      url.searchParams.set('utm_medium', 'whatsapp');
      url.searchParams.set('utm_campaign', 'orcamento');
      url.searchParams.set('utm_content', origem);
    }
    return url.href;
  };

  function lerLocal(chave) {
    try { return localStorage.getItem(chave); } catch { return null; }
  }

  function gravarLocal(chave, valor) {
    try { localStorage.setItem(chave, valor); } catch { /* A sessão continua em memória. */ }
  }

  function lerLista(valor) {
    try {
      return new Map(JSON.parse(valor ?? '[]').filter(([id, quantidade]) =>
        porProduto.has(id) && Number.isInteger(quantidade) && quantidade > 0 && quantidade <= 999
      ));
    } catch { return new Map(); }
  }

  function montarAnalytics() {
    const id = configuracao.analyticsId.trim();
    if (!/^G-[A-Z0-9]+$/.test(id)) return () => {};
    const chave = 'caboclo-medicao-v1';
    const painel = $('#preferencias-medicao');
    const abrir = $('#abrir-preferencias');
    let permitido = lerLocal(chave) === 'sim';
    let iniciado = false;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }

    function iniciar() {
      window[`ga-disable-${id}`] = false;
      gtag('consent', 'update', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
      if (iniciado) return;
      iniciado = true;
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
      document.head.append(script);
      gtag('js', new Date());
      gtag('config', id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
    }

    abrir.hidden = false;
    painel.hidden = lerLocal(chave) !== null;
    abrir.addEventListener('click', () => {
      painel.hidden = false;
      $('#recusar-medicao').focus();
    });
    for (const [seletor, aceitar] of [['#aceitar-medicao', true], ['#recusar-medicao', false]]) {
      $(seletor).addEventListener('click', () => {
        permitido = aceitar;
        gravarLocal(chave, aceitar ? 'sim' : 'nao');
        if (aceitar) iniciar();
        else {
          window[`ga-disable-${id}`] = true;
          if (iniciado) gtag('consent', 'update', { analytics_storage: 'denied' });
        }
        painel.hidden = true;
      });
    }
    if (permitido) iniciar();
    return (nome, parametros) => { if (permitido) gtag('event', nome, parametros); };
  }

  const evento = montarAnalytics();
  let lista = lerLista(lerLocal(chaveLista));
  let canalOrcamento = 'formulario';
  let passo = 1;
  let mensagemAtual = '';
  let origemGaveta = '';
  let abrirCom = null;
  let timerAviso;
  let categoriaAtiva = '';
  let termo = '';
  let destaque = true;
  let perfil = '';
  const grade = $('#lista-produtos');
  const cartoes = new Map($$('[data-product]').map((cartao) => [cartao.dataset.product, cartao]));
  const campoBusca = $('#termo');
  const painelBusca = $('#sugestoes-busca');
  const filtros = $('#filtros');
  const tituloProdutos = $('#titulo-produtos');
  const aviso = $('#aviso');
  const gaveta = $('#minha-lista');
  const form = $('#form-orcamento');
  const entrada = form.elements;
  const statusGaveta = $('#estado-gaveta');
  let sugestoes = [];
  let indiceSugestao = -1;
  const ordemDestaques = ['cimento-poty', 'trelica', 'fortlev', 'verbras-standard'];
  const modos = {
    construindo: { titulo: 'Obra sem faltar material', texto: 'Materiais em três lojas de Parnaíba e entrega com frota própria, perto da sua obra.', cta: 'Montar minha lista', itens: ['cimento-poty', 'trelica', 'fortlev', 'piso'] },
    reformando: { titulo: 'Sua obra começa aqui', texto: 'Do piso à pintura, planeje as quantidades da reforma e peça seu orçamento à equipe da Caboclo.', cta: 'Montar lista da reforma', itens: ['piso', 'verbras-standard', 'massa-corrida', 'argamassa-kolamassa'] },
    profissional: { titulo: 'Material para cada etapa', texto: 'Planeje as quantidades, organize os materiais e compartilhe a lista com a equipe da obra.', cta: 'Montar lista da obra', itens: ['cimento-mizu', 'cimento-apodi', 'trelica', 'tijolos'] }
  };

  function distanciaUm(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    let j = 0;
    let diferencas = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (!diferencas && a.length === b.length && a[i] === b[j + 1] && a[i + 1] === b[j]) {
        return a.slice(i + 2) === b.slice(j + 2);
      }
      if (++diferencas > 1) return false;
      if (a.length >= b.length) i++;
      if (b.length >= a.length) j++;
    }
    return diferencas + (a.length - i) + (b.length - j) <= 1;
  }

  const indiceProdutos = new Map(produtos.map((produto) => {
    const grupo = porCategoria.get(produto.categoria);
    return [produto.id, {
      nome: normalizar(produto.nome),
      termos: palavras([produto.nome, produto.detalhe, grupo.nome, grupo.resumo, ...produto.specs].join(' '))
    }];
  }));

  function buscarProdutos(busca, categoria = '') {
    const termos = palavras(busca);
    const trecho = normalizar(busca.trim());
    return produtos.flatMap((produto) => {
      if (categoria && produto.categoria !== categoria) return [];
      const dados = indiceProdutos.get(produto.id);
      if (!termos.every((item) => dados.termos.some((palavra) =>
        palavra.includes(item) || (item.length >= 4 && distanciaUm(item, palavra))
      ))) return [];
      const peso = trecho && dados.nome.startsWith(trecho) ? 2 : trecho && dados.nome.includes(trecho) ? 1 : 0;
      return [{ produto, peso }];
    }).sort((a, b) => b.peso - a.peso).map(({ produto }) => produto);
  }

  function renderProdutos() {
    const categoria = porCategoria.get(categoriaAtiva);
    const filtrados = buscarProdutos(termo, categoriaAtiva);
    const ordem = modos[perfil]?.itens || ordemDestaques;
    const ids = destaque ? ordem : filtrados.map((produto) => produto.id);
    const visiveis = new Set(ids);
    const titulo = categoria?.nome ?? (termo ? 'Resultados da busca' : destaque ? 'Materiais em destaque' : 'Todos os produtos');
    const ponto = document.createElement('span');
    ponto.className = 'dot';
    ponto.textContent = '.';
    tituloProdutos.replaceChildren(titulo, ponto);
    $('#descricao-produtos').textContent = termo
      ? `Busca por “${termo}”.`
      : categoria?.descricao ?? 'Adicione os materiais que deseja incluir no orçamento.';
    $('#ver-todos').hidden = !destaque && !termo && !categoriaAtiva;
    for (const chip of filtros.querySelectorAll('button')) {
      chip.setAttribute('aria-pressed', String(!destaque && chip.dataset.filter === categoriaAtiva));
    }
    for (const [id, cartao] of cartoes) cartao.hidden = !visiveis.has(id);
    const vazio = $('.empty-results');
    vazio.hidden = ids.length > 0;
    for (const id of ids) grade.insertBefore(cartoes.get(id), vazio);
    $('#pedir-busca').href = whatsapp(configuracao.whatsappGeral, termo
      ? `Olá, Caboclo! Quero um orçamento de: ${termo}`
      : 'Olá, Caboclo! Quero ajuda para encontrar um material.', 'busca');
    $('#resultado-busca').textContent = ids.length === 1 ? '1 produto encontrado.' : `${ids.length} produtos encontrados.`;
  }

  function filtrar(categoria, busca = '', focar = true) {
    categoriaAtiva = categoria;
    termo = busca;
    destaque = false;
    campoBusca.value = busca;
    fecharSugestoes();
    renderProdutos();
    if (focar) {
      tituloProdutos.focus({ preventScroll: true });
      $('#produtos').scrollIntoView({ block: 'start' });
    }
  }

  function fecharSugestoes() {
    indiceSugestao = -1;
    painelBusca.hidden = true;
    campoBusca.setAttribute('aria-expanded', 'false');
    campoBusca.removeAttribute('aria-activedescendant');
  }

  function renderSugestoes() {
    const busca = campoBusca.value.trim();
    sugestoes = busca.length >= 2 ? buscarProdutos(busca).slice(0, 5) : [];
    fecharSugestoes();
    painelBusca.replaceChildren();
    for (const [indice, produto] of sugestoes.entries()) {
      const sugestao = document.createElement('li');
      sugestao.className = 'suggestion';
      sugestao.id = `sugestao-${indice}`;
      sugestao.dataset.sugestao = String(indice);
      sugestao.setAttribute('role', 'option');
      sugestao.setAttribute('aria-selected', 'false');
      const miniatura = produto.foto
        ? `<img src="./assets/img/${escapar(produto.foto)}" alt="" width="37" height="37">`
        : `<span class="no-product-photo" aria-hidden="true">${icon('grid')}</span>`;
      sugestao.innerHTML = `${miniatura}<span><strong>${escapar(produto.nome)}</strong><small>${escapar(porCategoria.get(produto.categoria).nome)}</small></span>`;
      painelBusca.append(sugestao);
    }
    painelBusca.hidden = sugestoes.length === 0;
    campoBusca.setAttribute('aria-expanded', String(sugestoes.length > 0));
  }

  campoBusca.addEventListener('input', renderSugestoes);
  campoBusca.addEventListener('focus', renderSugestoes);
  campoBusca.addEventListener('blur', fecharSugestoes);
  campoBusca.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!painelBusca.hidden) e.preventDefault();
      fecharSugestoes();
    }
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
    if (painelBusca.hidden) renderSugestoes();
    if (painelBusca.hidden) return;
    e.preventDefault();
    const direcao = e.key === 'ArrowDown' ? 1 : -1;
    indiceSugestao = indiceSugestao === -1 ? (direcao > 0 ? 0 : sugestoes.length - 1) : (indiceSugestao + direcao + sugestoes.length) % sugestoes.length;
    for (const [indice, node] of [...painelBusca.children].entries()) node.setAttribute('aria-selected', String(indice === indiceSugestao));
    campoBusca.setAttribute('aria-activedescendant', painelBusca.children[indiceSugestao].id);
  });
  painelBusca.addEventListener('pointerdown', (e) => e.preventDefault());
  painelBusca.addEventListener('click', (e) => {
    const item = e.target.closest('[data-sugestao]');
    if (item) filtrar('', sugestoes[Number(item.dataset.sugestao)].nome);
  });
  $('#busca').addEventListener('submit', (e) => {
    e.preventDefault();
    filtrar('', sugestoes[indiceSugestao]?.nome ?? campoBusca.value.trim());
  });
  for (const link of $$('a[data-category]')) {
    link.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      filtrar(link.dataset.category);
    });
  }
  $('#ver-todos').addEventListener('click', () => filtrar(''));
  filtros.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-filter]');
    if (chip) filtrar(chip.dataset.filter, termo, false);
  });

  function mostrarAviso(texto) {
    clearTimeout(timerAviso);
    aviso.hidden = false;
    $('#aviso-texto').textContent = texto;
    timerAviso = setTimeout(() => { if (!aviso.matches(':focus-within,:hover')) aviso.hidden = true; }, 3800);
  }

  let origemAviso;
  aviso.querySelector('button').addEventListener('click', () => {
    aviso.hidden = true;
    origemAviso?.focus({ preventScroll: true });
  });
  aviso.addEventListener('focusout', (e) => {
    if (!aviso.contains(e.relatedTarget)) {
      clearTimeout(timerAviso);
      timerAviso = setTimeout(() => { aviso.hidden = true; }, 900);
    }
  });
  aviso.addEventListener('mouseleave', () => {
    if (!aviso.matches(':focus-within')) {
      clearTimeout(timerAviso);
      timerAviso = setTimeout(() => { aviso.hidden = true; }, 900);
    }
  });

  function anuncioLista() {
    const quantidade = totalItens();
    $('#contador-anuncio').textContent = quantidade === 1 ? '1 item na lista.' : `${quantidade} itens na lista.`;
  }

  function totalItens() {
    return [...lista.values()].reduce((soma, quantidade) => soma + quantidade, 0);
  }

  function descricaoItem(id, quantidade) {
    const produto = porProduto.get(id);
    const unidade = produto.unidade[quantidade === 1 ? 0 : 1];
    return `${quantidade}${unidade ? ' ' + unidade : ''} · ${produto.nomeOrcamento ?? produto.nome}`;
  }

  function itensTexto() {
    return [...lista].map(([id, quantidade]) => '- ' + descricaoItem(id, quantidade)).join('\n');
  }

  function renderLista(animar = false) {
    const total = totalItens();
    for (const contador of $$('[data-count]')) {
      contador.textContent = total;
      contador.hidden = total === 0;
      contador.classList.remove('count-pop');
      if (animar && movimento.matches && total) requestAnimationFrame(() => contador.classList.add('count-pop'));
    }
    const html = lista.size ? `<ul class="selection-list" aria-label="Materiais adicionados">${[...lista].map(([id, quantidade]) => {
      const produto = porProduto.get(id);
      const nome = escapar(produto.nome);
      const unidade = escapar(produto.unidade[quantidade === 1 ? 0 : 1]);
      return `<li><span><strong>${nome}</strong>${unidade ? `<small>${unidade}</small>` : ''}</span><div class="quantity" data-quantity="${escapar(id)}">
        <button type="button" class="icon-button" data-delta="-1" aria-label="Diminuir quantidade de ${nome}" ${quantidade <= 1 ? 'disabled' : ''}>${icon('minus')}</button>
        <output aria-label="Quantidade de ${nome}">${quantidade}</output>
        <button type="button" class="icon-button" data-delta="1" aria-label="Aumentar quantidade de ${nome}" ${quantidade >= 999 ? 'disabled' : ''}>${icon('plus')}</button>
        <button type="button" class="icon-button remove-item" data-delta="remover" aria-label="Remover ${nome}">${icon('close')}</button>
      </div></li>`;
    }).join('')}</ul>` : '<p class="selection-empty">Sua lista está vazia. Adicione materiais do catálogo ou escreva o que precisa no orçamento.</p>';
    $('#itens-gaveta').innerHTML = html;
    $('#selecao-orcamento').innerHTML = html;
    $('#copiar-lista').disabled = total === 0;
    $('#compartilhar-lista').disabled = total === 0;
    $('#escolhas-orcamento').hidden = total > 0;
    if (passo === 3) atualizarMensagem();
  }

  function salvarLista() {
    gravarLocal(chaveLista, JSON.stringify([...lista]));
  }

  function adicionar(id, quantidade, origem, botao = null) {
    if (!porProduto.has(id) || !Number.isInteger(quantidade) || quantidade < 1) return false;
    const novo = (lista.get(id) ?? 0) + quantidade;
    if (novo > 999) {
      mostrarAviso('O limite é de 999 unidades do mesmo material por lista.');
      return false;
    }
    lista.set(id, novo);
    salvarLista();
    renderLista(true);
    anuncioLista();
    origemAviso = botao;
    mostrarAviso(`${descricaoItem(id, quantidade)} na lista.`);
    evento('list_add', { origem, material: id, quantidade });
    return true;
  }

  const botoesRestaurar = new WeakMap();
  document.addEventListener('click', (e) => {
    const botao = e.target.closest('button[data-add]');
    if (!botao) return;
    const cartao = botao.closest('[data-product]');
    const quantidade = cartao ? cartao.querySelector('[data-card-quant]').valueAsNumber : 1;
    if (cartao && !cartao.querySelector('input').reportValidity()) return;
    const origem = botao.hasAttribute('data-offer-add') ? 'ofertas' : cartao ? 'catalogo' : 'hero';
    if (adicionar(botao.dataset.add, quantidade, origem, botao)) {
      botao.dataset.added = '';
      botao.querySelector('use')?.setAttribute('href', '#i-check');
      clearTimeout(botoesRestaurar.get(botao));
      botoesRestaurar.set(botao, setTimeout(() => {
        delete botao.dataset.added;
        botao.querySelector('use')?.setAttribute('href', '#i-plus');
      }, 1500));
    }
  });
  grade.addEventListener('click', (e) => {
    if (e.target.closest('[data-reset]')) filtrar('');
    const botao = e.target.closest('[data-card-delta]');
    if (!botao) return;
    const campo = botao.closest('.card-quantity').querySelector('input');
    const anterior = campo.valueAsNumber;
    campo.value = Math.max(1, Math.min(999, (Number.isFinite(anterior) ? Math.trunc(anterior) : 1) + Number(botao.dataset.cardDelta)));
  });

  for (const container of [$('#itens-gaveta'), $('#selecao-orcamento')]) {
    container.addEventListener('click', (e) => {
      const botao = e.target.closest('[data-delta]');
      if (!botao) return;
      const id = botao.closest('[data-quantity]').dataset.quantity;
      if (botao.dataset.delta === 'remover') lista.delete(id);
      else lista.set(id, (lista.get(id) || 1) + Number(botao.dataset.delta));
      salvarLista();
      renderLista();
      anuncioLista();
      const grupo = [...container.querySelectorAll('[data-quantity]')].find((item) => item.dataset.quantity === id);
      const novoFoco = grupo?.querySelector(`[data-delta="${botao.dataset.delta}"]:enabled`)
        ?? grupo?.querySelector('button:enabled') ?? container.querySelector('button:enabled')
        ?? (gaveta.open ? gaveta.querySelector('button') : entrada.materiais);
      novoFoco.focus({ preventScroll: true });
    });
  }
  window.addEventListener('storage', (e) => {
    if (e.key !== chaveLista && e.key !== null) return;
    lista = lerLista(e.newValue);
    renderLista();
    anuncioLista();
  });

  let abrindoLista = false;
  for (const atalho of $$('[data-open-list]')) {
    atalho.addEventListener('click', (e) => {
      if (typeof gaveta.showModal !== 'function' || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      e.preventDefault();
      if (abrindoLista || gaveta.open) return;
      abrindoLista = true;
      atalho.dataset.abrindo = '';
      origemGaveta = atalho.dataset.openList;
      abrirCom = atalho;
      statusGaveta.textContent = '';
      requestAnimationFrame(() => window.setTimeout(() => {
        abrindoLista = false;
        delete atalho.dataset.abrindo;
        if (atalho.closest('#aviso')) aviso.hidden = true;
        gaveta.showModal();
        evento('list_open', { origem: origemGaveta });
        if (origemGaveta === 'hero') evento('hero_cta_click', { acao: 'lista' });
      }, 0));
    });
  }
  gaveta.addEventListener('close', () => {
    if (abrirCom && !abrirCom.closest('#aviso')) abrirCom.focus({ preventScroll: true });
    abrirCom = null;
  });
  gaveta.addEventListener('click', (e) => {
    if (e.target === gaveta && e.clientX < gaveta.getBoundingClientRect().left) gaveta.close();
  });
  gaveta.querySelector('[data-close-list]').addEventListener('click', () => {
    abrirCom = null;
    gaveta.close();
  });
  gaveta.querySelector('[data-to-quote]').addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    canalOrcamento = origemGaveta || 'lista';
    abrirCom = null;
    gaveta.close();
    requestAnimationFrame(() => {
      if (location.hash !== '#orcamento') history.pushState(null, '', '#orcamento');
      selecionarPasso(1, true);
      $('#orcamento').scrollIntoView({ block: 'start' });
    });
  });

  async function copiar(texto) {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(texto);
        return true;
      }
    } catch { /* O modo local pode bloquear a API da área de transferência. */ }
    const campo = document.createElement('textarea');
    campo.value = texto;
    campo.readOnly = true;
    campo.setAttribute('aria-label', 'Texto para copiar');
    Object.assign(campo.style, { position: 'fixed', top: '0', left: '-10000px' });
    const anterior = document.activeElement;
    (gaveta.open ? gaveta : form).append(campo);
    campo.select();
    let ok;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    campo.remove();
    anterior?.focus({ preventScroll: true });
    return ok;
  }

  $('#copiar-lista').addEventListener('click', async () => {
    statusGaveta.textContent = await copiar(itensTexto()) ? 'Lista copiada.' : 'Use Compartilhar para abrir a lista em outro serviço.';
  });
  $('#compartilhar-lista').addEventListener('click', async () => {
    const texto = `Minha lista · Caboclo Construções\n${itensTexto()}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Minha lista', text: texto });
        return;
      } catch (erro) {
        if (erro.name === 'AbortError') return;
      }
    }
    statusGaveta.textContent = await copiar(texto) ? 'Lista copiada para compartilhar.' : texto;
  });

  const dias = new Map([['Mon', 1], ['Tue', 2], ['Wed', 3], ['Thu', 4], ['Fri', 5], ['Sat', 6], ['Sun', 0]]);
  const relogio = new Intl.DateTimeFormat('en-GB', {
    timeZone: configuracao.fuso, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  const formatoMensagem = new Intl.DateTimeFormat('pt-BR', {
    timeZone: configuracao.fuso, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });

  function textoHorario(loja) {
    const partes = Object.fromEntries(relogio.formatToParts(new Date()).map(({ type, value }) => [type, value]));
    const dia = dias.get(partes.weekday);
    const agora = `${partes.hour}:${partes.minute}`;
    const faixas = dia === 6 ? loja.sabado : dia >= 1 && dia <= 5 ? loja.semana : [];
    return faixas.some(([abre, fecha]) => agora >= abre && agora < fecha);
  }

  function atualizarHorarios() {
    for (const card of $$('[data-loja]')) {
      const status = card.querySelector('.store-status');
      const aberta = textoHorario(porLoja.get(card.dataset.loja));
      status.dataset.aberta = String(aberta);
      status.textContent = aberta ? 'Aberto agora' : 'Fechado agora';
      status.hidden = false;
    }
    atualizarRecebimento();
  }

  function atualizarRecebimento() {
    const retirada = entrada.recebimento.selectedIndex === 1;
    $('#campo-local').hidden = retirada;
    entrada.local.disabled = retirada;
    entrada.local.required = !retirada;
    const status = $('#status-retirada');
    status.hidden = !retirada;
    status.textContent = retirada
      ? `${porLoja.get(entrada.unidade.value).nome} · ${textoHorario(porLoja.get(entrada.unidade.value)) ? 'aberto agora' : 'fechado agora'} pelo horário habitual.`
      : '';
  }

  let instanteDaMensagem;
  function atualizarMensagem() {
    const loja = porLoja.get(entrada.unidade.value) || lojas[0];
    const retirada = entrada.recebimento.selectedIndex === 1;
    const camposData = Object.fromEntries(formatoMensagem.formatToParts(instanteDaMensagem || new Date()).map(({ type, value }) => [type, value]));
    const outros = entrada.materiais.value.trim();
    mensagemAtual = [
      'Olá, Caboclo! Quero um orçamento.',
      entrada.nome.value.trim() && `Nome: ${entrada.nome.value.trim()}`,
      `Receber: ${retirada ? 'Retirar na loja ' + loja.nome : 'Entrega na obra'}`,
      !retirada && entrada.local.value.trim() && `Local: ${entrada.local.value.trim()}`,
      'Lista:',
      itensTexto(),
      outros && `- ${outros}`,
      `Enviado pelo site em ${camposData.day}/${camposData.month} ${camposData.hour}:${camposData.minute}`
    ].filter(Boolean).join('\n');
    $('#mensagem-orcamento').textContent = mensagemAtual;
    $('#enviar-orcamento').href = whatsapp(loja.whatsapp, mensagemAtual, canalOrcamento);
    $('#ligar-orcamento').href = loja.fixo ? `tel:+55${loja.fixo}` : `tel:+${loja.whatsapp}`;
  }

  function selecionarPasso(proximo, focar = false) {
    passo = proximo;
    for (const painel of form.querySelectorAll('[data-step]')) painel.hidden = Number(painel.dataset.step) !== passo;
    for (const [i, item] of $$('.quote-steps li').entries()) {
      if (i + 1 === passo) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    }
    $('#contador-etapa').textContent = `${passo} / 3`;
    $('#etapa-voltar').hidden = passo === 1;
    $('#etapa-avancar').hidden = passo === 3;
    if (passo === 2) atualizarRecebimento();
    if (passo === 3) { instanteDaMensagem = new Date(); atualizarMensagem(); }
    if (focar) $('#titulo-formulario').focus({ preventScroll: true });
    evento('quote_step', { etapa: passo, origem: canalOrcamento });
  }

  function avancar() {
    if (passo === 1) {
      entrada.materiais.setCustomValidity(lista.size || entrada.materiais.value.trim() ? '' : 'Informe ao menos um material para continuar.');
      if (!entrada.materiais.reportValidity()) return;
    } else if (passo === 2) {
      entrada.local.setCustomValidity(!entrada.local.disabled && !entrada.local.value.trim() ? 'Informe a cidade e o bairro da obra.' : '');
      if (!entrada.unidade.reportValidity() || !entrada.local.reportValidity()) return;
    } else return;
    selecionarPasso(passo + 1, true);
  }

  form.noValidate = true;
  form.addEventListener('submit', (e) => { e.preventDefault(); avancar(); });
  $('#etapa-avancar').addEventListener('click', avancar);
  $('#etapa-voltar').addEventListener('click', () => selecionarPasso(passo - 1, true));
  entrada.recebimento.addEventListener('change', atualizarRecebimento);
  entrada.unidade.addEventListener('change', atualizarRecebimento);
  entrada.local.addEventListener('input', () => entrada.local.setCustomValidity(''));
  entrada.materiais.addEventListener('input', () => entrada.materiais.setCustomValidity(''));
  entrada.nome.addEventListener('input', atualizarMensagem);
  $('#copiar-mensagem').addEventListener('click', async () => {
    mostrarAviso(await copiar(mensagemAtual) ? 'Mensagem copiada.' : 'Selecione o texto do resumo para copiar.');
  });
  $('#enviar-orcamento').addEventListener('click', () => evento('whatsapp_open', { origem: canalOrcamento, unidade: entrada.unidade.value }));

  for (const link of $$('[data-whatsapp]')) {
    const url = new URL(link.href);
    link.href = whatsapp(url.pathname.slice(1), url.searchParams.get('text'), link.dataset.whatsapp);
    link.addEventListener('click', () => {
      evento('whatsapp_open', { origem: link.dataset.whatsapp });
      if (link.dataset.whatsapp === 'hero') evento('hero_cta_click', { acao: 'whatsapp' });
    });
  }
  for (const link of $$('[data-rota]')) {
    link.addEventListener('click', () => evento('store_route_click', { unidade: link.dataset.rota }));
  }

  const mapa = $('#mapa-unidade');
  $('#mapas-lojas').addEventListener('click', (e) => {
    const botao = e.target.closest('[data-mapa]');
    if (!botao) return;
    const loja = porLoja.get(botao.dataset.mapa);
    for (const opcao of $$('.map-controls button')) opcao.setAttribute('aria-pressed', String(opcao === botao));
    const frame = document.createElement('iframe');
    frame.title = `Mapa da unidade ${loja.nome}`;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = `https://maps.google.com/maps?q=${encodeURIComponent(loja.mapa)}&output=embed`;
    mapa.replaceChildren(frame);
  });
  $('#mapas-lojas').hidden = false;

  const seletorPerfil = $('#perfil-obra');
  function trocarPerfil(valor) {
    perfil = valor;
    seletorPerfil.value = valor;
    const modo = modos[valor] ?? modos.construindo;
    $('#hero-headline').textContent = modo.titulo;
    $('#hero-description').textContent = modo.texto;
    $('#hero-cta').textContent = modo.cta;
    if (destaque) renderProdutos();
  }
  seletorPerfil.addEventListener('change', () => trocarPerfil(seletorPerfil.value));
  for (const link of $$('[data-intencao]')) link.addEventListener('click', () => trocarPerfil(link.dataset.intencao));
  seletorPerfil.closest('label').hidden = false;

  const botaoMenu = $('.menu-toggle');
  const menu = $('.primary-nav');
  const perfilMovel = matchMedia('(max-width: 520px)');
  const rotuloPerfil = seletorPerfil.closest('label');
  function posicionarPerfil() {
    if (perfilMovel.matches) menu.append(rotuloPerfil);
    else $('.header-actions').prepend(rotuloPerfil);
  }
  posicionarPerfil();
  perfilMovel.addEventListener('change', posicionarPerfil);
  function alternarMenu(aberto) {
    botaoMenu.setAttribute('aria-expanded', String(aberto));
    botaoMenu.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
    botaoMenu.querySelector('use').setAttribute('href', aberto ? '#i-close' : '#i-menu');
    menu.classList.toggle('is-open', aberto);
  }
  botaoMenu.addEventListener('click', () => {
    const aberto = !menu.classList.contains('is-open');
    alternarMenu(aberto);
    if (aberto) menu.querySelector('a').focus();
  });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) alternarMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      alternarMenu(false);
      botaoMenu.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (menu.classList.contains('is-open') && !e.composedPath().includes(menu) && !e.composedPath().includes(botaoMenu)) alternarMenu(false);
    if (e.target.closest('a[href="#privacidade"]')) $('#privacidade').open = true;
  });
  if (location.hash === '#privacidade') $('#privacidade').open = true;
  matchMedia('(max-width: 750px)').addEventListener('change', () => alternarMenu(false));

  const mobile = $('.mobile-actions');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entrada]) => {
      mobile.hidden = entrada.isIntersecting;
      document.body.classList.toggle('quote-in-view', entrada.isIntersecting);
    }, { threshold: .12 }).observe($('#orcamento'));

    if (movimento.matches && raiz.classList.contains('reveal-awaiting')) {
      const observador = new IntersectionObserver((entradas) => {
        if (!raiz.classList.contains('reveal-ready') && !raiz.classList.replace('reveal-awaiting', 'reveal-ready')) {
          observador.disconnect();
          return;
        }
        for (const entrada of entradas) {
          if (!entrada.isIntersecting) continue;
          entrada.target.classList.add('in-view');
          observador.unobserve(entrada.target);
        }
      }, { rootMargin: '0px 0px -10% 0px' });
      for (const alvo of $$('.reveal')) observador.observe(alvo);
    }
  }

  renderProdutos();
  renderLista();
  atualizarHorarios();
  setInterval(atualizarHorarios, 60000);
  $('#ano').textContent = new Intl.DateTimeFormat('pt-BR', { year: 'numeric', timeZone: configuracao.fuso }).format(new Date());
  for (const controle of [campoBusca.form, filtros, form, botaoMenu, ...$$('.card-controls, [data-offer-add]')]) controle.hidden = false;
  $('#orcamento-direto').hidden = true;
  raiz.classList.add('site-ready');

  window.Caboclo = Object.freeze({ adicionar, evento });
})();
