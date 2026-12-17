import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { etapasPlanta, materiaisPlanta, montarPlanta } from '../planta.js';
import { imagem, porProduto } from '../site.js';
import { Icon } from './Icons.jsx';
import { BotaoAdicionar } from './Lista.jsx';
import { evento } from './Privacy.jsx';

const consultaMovimento = '(prefers-reduced-motion: reduce)';
const duracaoMaterial = 700;
const fimObra = materiaisPlanta.length;
const ultimaEtapa = etapasPlanta.length - 1;

export function PlantaViva({ adicionar, entradaLiberada }) {
  const [reduzido, setReduzido] = useState(() => matchMedia(consultaMovimento).matches);
  const [visivel, setVisivel] = useState(false);
  const [painel, setPainel] = useState(() => ({
    etapa: reduzido ? ultimaEtapa : 0, material: null,
  }));
  const cena = useRef(null);
  const desenhar = useRef(null);
  const abas = useRef([]);
  const toque = useRef(null);
  const execucao = useRef(null);
  const abriu = useRef(false);
  const id = useId().replace(/[^a-z0-9_-]/gi, '');

  useLayoutEffect(() => {
    desenhar.current = montarPlanta(cena.current, `planta-${id}`);
    desenhar.current(matchMedia(consultaMovimento).matches ? fimObra : 0);
    return () => {
      cancelAnimationFrame(execucao.current?.quadro);
      execucao.current = null;
    };
  }, [id]);

  const concluirEm = useCallback((tempo, etapa) => {
    cancelAnimationFrame(execucao.current?.quadro);
    execucao.current = null;
    desenhar.current(tempo);
    setPainel({ etapa, material: null });
  }, []);

  const reproduzir = useCallback((inicio, fim, automatico = false) => {
    abriu.current = true;
    const ultima = materiaisPlanta[fim - 1].etapa;
    if (reduzido) {
      concluirEm(fim, ultima);
      return;
    }

    cancelAnimationFrame(execucao.current?.quadro);
    const atual = { automatico, fim, quadro: null };
    execucao.current = atual;
    let anterior;
    let tempo = inicio;
    let indice = inicio;
    desenhar.current(inicio);
    setPainel({ etapa: materiaisPlanta[inicio].etapa, material: inicio });

    function avancar(agora) {
      const decorrido = anterior === undefined ? 0 : Math.min(50, agora - anterior);
      anterior = agora;
      tempo = Math.min(fim, tempo + decorrido / duracaoMaterial);
      if (tempo >= fim - 0.0001) {
        concluirEm(fim, ultima);
        return;
      }

      desenhar.current(tempo);
      const material = Math.floor(tempo);
      if (material !== indice) {
        indice = material;
        setPainel({ etapa: materiaisPlanta[material].etapa, material });
      }
      atual.quadro = requestAnimationFrame(avancar);
    }

    atual.quadro = requestAnimationFrame(avancar);
  }, [concluirEm, reduzido]);

  useEffect(() => {
    const preferencia = matchMedia(consultaMovimento);
    function atualizar(e) {
      setReduzido(e.matches);
      if (e.matches) concluirEm(fimObra, ultimaEtapa);
    }
    preferencia.addEventListener('change', atualizar);
    return () => preferencia.removeEventListener('change', atualizar);
  }, [concluirEm]);

  useEffect(() => {
    const observador = new IntersectionObserver(([entrada]) => setVisivel(entrada.isIntersecting), { threshold: .32 });
    observador.observe(cena.current);
    return () => observador.disconnect();
  }, []);

  useEffect(() => {
    if (entradaLiberada && visivel && !reduzido && !abriu.current) reproduzir(0, fimObra, true);
  }, [entradaLiberada, visivel, reduzido, reproduzir]);

  function selecionar(indice, origem) {
    const etapa = etapasPlanta[indice];
    reproduzir(etapa.inicio, etapa.fim);
    evento('stage_tab_click', { fase: etapa.id, origem });
  }

  function navegar(e, indice) {
    const total = etapasPlanta.length;
    const proximo = {
      ArrowLeft: (indice + total - 1) % total,
      ArrowRight: (indice + 1) % total,
      Home: 0,
      End: total - 1,
    }[e.key];
    if (proximo === undefined) return;
    e.preventDefault();
    selecionar(proximo, 'teclado');
    abas.current[proximo]?.focus();
  }

  function finalizarToque(e) {
    const inicio = toque.current;
    toque.current = null;
    if (!inicio || !e.changedTouches.length) return;
    const fim = e.changedTouches[0];
    const dx = fim.clientX - inicio.clientX;
    const dy = fim.clientY - inicio.clientY;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      const total = etapasPlanta.length;
      selecionar((painel.etapa + (dx < 0 ? 1 : -1) + total) % total, 'swipe');
    }
  }

  function preservarFoco(e) {
    if (!execucao.current?.automatico || e.target.closest('.blueprint-replay')) return;
    concluirEm(etapasPlanta[painel.etapa].fim, painel.etapa);
  }

  function controlarAnimacao() {
    const ativa = execucao.current;
    if (ativa) concluirEm(ativa.fim, materiaisPlanta[ativa.fim - 1].etapa);
    else reproduzir(0, fimObra);
  }

  return <section className="blueprint" id="planta-viva" aria-labelledby="planta-titulo"
    data-stage={etapasPlanta[painel.etapa].id} onFocusCapture={preservarFoco}>
    <div className="blueprint-head">
      <h2 id="planta-titulo">Planta Viva</h2>
      <button type="button" className="blueprint-replay" onClick={controlarAnimacao}>
        {painel.material === null ? 'Ver obra completa' : 'Pular animação'}
      </button>
    </div>
    <div className="blueprint-visual" id="planta-visual"
      onTouchStart={(e) => { toque.current = e.touches.length === 1 ? e.touches[0] : null; }}
      onTouchEnd={finalizarToque} onTouchCancel={() => { toque.current = null; }}>
      <svg ref={cena} className="blueprint-svg" viewBox="-405 -140 890 545" role="img"
        aria-label="Ilustração em corte da construção da casa" />
    </div>
    <div className="blueprint-controls">
      <div className="blueprint-tabs" role="tablist" aria-label="Etapas da obra">
        {etapasPlanta.map((etapa, indice) => <button key={etapa.id} type="button" role="tab"
          ref={(elemento) => { abas.current[indice] = elemento; }}
          id={`aba-${etapa.id}`} aria-controls={`fase-${etapa.id}`}
          aria-selected={indice === painel.etapa} tabIndex={indice === painel.etapa ? 0 : -1}
          onClick={() => selecionar(indice, 'aba')} onKeyDown={(e) => navegar(e, indice)}>
          <b aria-hidden="true">{String(indice + 1).padStart(2, '0')}</b><span>{etapa.nome}</span>
        </button>)}
      </div>
    </div>
    <div className="stage-materials">
      {etapasPlanta.map((etapa) => <div key={etapa.id} className="stage-panel"
        id={`fase-${etapa.id}`} role="tabpanel" aria-labelledby={`aba-${etapa.id}`} hidden={etapa.indice !== painel.etapa}>
        <p className="stage-caption mono">{etapa.nome} · {etapa.texto}</p>
        <div className="stage-tags">
          {etapa.produtos.map((id, indice) => {
            const produto = porProduto.get(id);
            const ativo = painel.material === etapa.inicio + indice;
            return <article className={`stage-product${ativo ? ' stage-product-active' : ''}`} key={id}>
              {produto.foto ? <img src={imagem(produto.foto)} alt="" width="56" height="56" loading="lazy" /> :
                <span className="no-product-photo"><Icon name="grid" /></span>}
              <div><strong>{produto.nome}</strong><span className="mono">{produto.specs[0]}</span></div>
              <BotaoAdicionar id={id} classe="button button-outline" origem="hero" adicionar={adicionar}>
                <span>Lista</span>
              </BotaoAdicionar>
            </article>;
          })}
        </div>
      </div>)}
    </div>
  </section>;
}
