'use strict';

(() => {
  const site = window.Caboclo;
  if (!site) return;
  const movimento = matchMedia('(prefers-reduced-motion: no-preference)');
  const planta = document.querySelector('#planta-viva');
  const palco = document.querySelector('#planta-visual');
  const grid = document.querySelector('.hero-grid');
  const controles = document.querySelector('#planta-controles');
  const abas = [...planta.querySelectorAll('[role="tab"]')];
  const faixa = document.querySelector('.material-ribbon');
  const duracao = 3500;
  const barra = planta.querySelector('.stage-progress span');
  let fase = 3;
  let ponteiro = false;
  let plantaVisivel = true;
  let progresso;
  let inicioToque;

  function atualizarPlanta() {
    if (!progresso) return;
    const animar = movimento.matches && !document.hidden && plantaVisivel && !ponteiro && !planta.matches(':focus-within');
    planta.classList.toggle('is-playing', animar);
    if (animar) progresso.play();
    else progresso.pause();
  }

  function encerrarAbertura() {
    progresso?.cancel();
    progresso = null;
    planta.classList.remove('is-playing');
  }

  function mostrar(indice, origem) {
    encerrarAbertura();
    fase = indice;
    planta.dataset.stage = fases[indice].id;
    for (const [i, aba] of abas.entries()) {
      aba.setAttribute('aria-selected', String(i === indice));
      aba.tabIndex = i === indice ? 0 : -1;
      const painel = document.getElementById(aba.getAttribute('aria-controls'));
      painel.hidden = i !== indice;
      painel.classList.toggle('stage-enter', i === indice && movimento.matches);
    }
    if (origem) site.evento('stage_tab_click', { fase: fases[indice].id, origem });
  }

  for (const [indice, aba] of abas.entries()) {
    aba.addEventListener('click', () => {
      if (indice === fase) {
        encerrarAbertura();
        site.evento('stage_tab_click', { fase: fases[indice].id, origem: 'aba' });
        return;
      }
      mostrar(indice, 'aba');
    });
    aba.addEventListener('keydown', (e) => {
      const proximo = {
        ArrowLeft: (fase + fases.length - 1) % fases.length,
        ArrowRight: (fase + 1) % fases.length,
        Home: 0,
        End: fases.length - 1
      }[e.key];
      if (proximo === undefined) return;
      e.preventDefault();
      mostrar(proximo, 'teclado');
      abas[proximo].focus();
    });
  }
  planta.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') { ponteiro = true; atualizarPlanta(); }
  });
  planta.addEventListener('pointerleave', () => { ponteiro = false; atualizarPlanta(); });
  planta.addEventListener('focusin', atualizarPlanta);
  planta.addEventListener('focusout', () => requestAnimationFrame(atualizarPlanta));
  palco.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) { inicioToque = null; return; }
    inicioToque = e.touches[0];
  }, { passive: true });
  palco.addEventListener('touchend', (e) => {
    if (!inicioToque || !e.changedTouches.length) return;
    const fim = e.changedTouches[0];
    const dx = fim.clientX - inicioToque.clientX;
    const dy = fim.clientY - inicioToque.clientY;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      mostrar((fase + (dx < 0 ? 1 : -1) + fases.length) % fases.length, 'swipe');
    }
    inicioToque = null;
  });
  palco.addEventListener('touchcancel', () => { inicioToque = null; });

  let quadroGrid = 0;
  window.addEventListener('scroll', () => {
    if (quadroGrid || !plantaVisivel || !movimento.matches) return;
    quadroGrid = requestAnimationFrame(() => {
      grid.style.setProperty('--grid-y', `${Math.min(8, window.scrollY * .022)}px`);
      quadroGrid = 0;
    });
  }, { passive: true });

  function confirmarPreferencia() {
    if (!movimento.matches) {
      mostrar(3);
      grid.style.removeProperty('--grid-y');
    }
    atualizarPlanta();
  }
  movimento.addEventListener('change', confirmarPreferencia);
  document.addEventListener('visibilitychange', atualizarPlanta);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entrada]) => {
      plantaVisivel = entrada.isIntersecting;
      atualizarPlanta();
    }, { threshold: .08 }).observe(planta);

    if (movimento.matches) {
      const observarFaixa = new IntersectionObserver(([entrada]) => {
        if (!entrada.isIntersecting) return;
        faixa.classList.add('ribbon-enter');
        observarFaixa.disconnect();
      }, { threshold: .25 });
      observarFaixa.observe(faixa);
    }
  }

  function iniciar() {
    planta.classList.add('is-live');
    controles.hidden = false;
    for (const botao of planta.querySelectorAll('[data-add]')) botao.hidden = false;
    mostrar(movimento.matches ? 0 : 3);
    if (!movimento.matches || typeof barra.animate !== 'function') return;
    progresso = barra.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: duracao, fill: 'both' });
    progresso.onfinish = () => mostrar(1);
    atualizarPlanta();
  }

  if ('requestIdleCallback' in window) requestIdleCallback(iniciar, { timeout: 1200 });
  else window.setTimeout(iniciar, 0);

  const ano = Number(new Intl.DateTimeFormat('pt-BR', { year: 'numeric', timeZone: configuracao.fuso }).format(new Date()));
  const numeros = new Map([['anos', ano - configuracao.anoFundacao], ['lojas', lojas.length], ['categorias', categorias.length]]);
  const contadores = [...document.querySelectorAll('[data-counter]')];
  for (const el of contadores) el.textContent = numeros.get(el.dataset.counter);
  if (movimento.matches && 'IntersectionObserver' in window) {
    const observar = new IntersectionObserver(([entrada]) => {
      if (!entrada.isIntersecting) return;
      observar.disconnect();
      const inicio = performance.now();
      const reduzir = (agora) => {
        const fracao = Math.min(1, (agora - inicio) / 1200);
        for (const el of contadores) {
          const alvo = numeros.get(el.dataset.counter);
          const valor = String(movimento.matches ? Math.round(alvo * (1 - (1 - fracao) ** 3)) : alvo);
          if (el.textContent !== valor) el.textContent = valor;
        }
        if (fracao < 1 && movimento.matches) window.setTimeout(() => requestAnimationFrame(reduzir), 45);
      };
      requestAnimationFrame(reduzir);
    }, { threshold: .25 });
    observar.observe(document.querySelector('.benefits'));
  }
})();
