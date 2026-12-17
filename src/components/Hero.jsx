import { categorias, configuracao, lojas } from '../data.js';
import { anoAtual, modos, paginaCategoria } from '../site.js';
import { PlantaViva } from './PlantaViva.jsx';
import { Icon } from './Icons.jsx';
import { evento } from './Privacy.jsx';
import { WhatsAppLink } from './Shared.jsx';

function AvaliacoesGoogle() {
  const { nota, total } = configuracao.avaliacoes;
  const valor = Number(nota.replace(',', '.'));
  const totalFormatado = total.toLocaleString('pt-BR');

  return <a className="hero-proof" href="#titulo-provas"
    aria-label={`Avaliações no Google, ${nota} de 5 em ${totalFormatado} avaliações`}>
    <span className="hero-proof-brand" aria-hidden="true">
      <svg viewBox="0 0 48 48" className="google-icon" focusable="false">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.97-2.25 5.49-4.78 7.19l7.73 6C44.4 38.04 46.98 31.88 46.98 24.55Z" />
        <path fill="#FBBC05" d="M10.54 28.59a14.3 14.3 0 0 1 0-9.18l-7.98-6.19a24 24 0 0 0 0 21.56l7.98-6.19Z" />
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.79l-7.74-6C30 37.66 27.24 38.5 24 38.5c-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
      </svg>
    </span>
    <span className="hero-proof-content" aria-hidden="true">
      <span className="hero-proof-rating">{nota}
        <span className="hero-proof-stars">
          {[0, 1, 2, 3, 4].map((estrela) => <span className="hero-proof-star" key={estrela}>
            ★<span style={{ width: `${Math.min(1, Math.max(0, valor - estrela)) * 100}%` }}>★</span>
          </span>)}
        </span>
      </span>
      <span className="hero-proof-count">{totalFormatado} avaliações</span>
    </span>
  </a>;
}

export function Hero({ perfil, abrirLista, adicionar, entradaLiberada }) {
  const modo = modos[perfil] ?? modos.construindo;

  return <section className="hero" id="inicio" aria-labelledby="titulo-inicio">
    <div className="hero-grid" aria-hidden="true" />
    <div className="shell hero-inner">
      <div className="hero-content">
        <p className="kicker"><span /> Desde {configuracao.anoFundacao} · Parnaíba, PI</p>
        <h1 id="titulo-inicio">{modo.titulo}<span className="dot">.</span></h1>
        <p className="hero-description">{modo.texto}</p>
        <div className="hero-actions">
          <a className="button button-primary" href="#orcamento" onClick={(e) => abrirLista(e, 'hero')}>
            {modo.cta} <Icon name="arrow" />
          </a>
          <WhatsAppLink className="button button-outline" origem="hero" onClick={() => {
            evento('whatsapp_open', { origem: 'hero' });
            evento('hero_cta_click', { acao: 'whatsapp' });
          }}><Icon name="chat" /> Falar no WhatsApp</WhatsAppLink>
        </div>
        <a className="text-link pro-link" href="#profissionais">Sou construtor ou engenheiro <Icon name="up" /></a>
        <AvaliacoesGoogle />
      </div>
      <PlantaViva adicionar={adicionar} entradaLiberada={entradaLiberada} />
    </div>
  </section>;
}

export function Beneficios() {
  return <section className="benefits" aria-label="A Caboclo em Parnaíba">
    <div className="shell benefits-inner">
      <a href="#sobre"><Icon name="clock" /><span><strong className="mono">{anoAtual - configuracao.anoFundacao}</strong><small>Anos de história · desde {configuracao.anoFundacao}</small></span></a>
      <a href="#lojas"><Icon name="shop" /><span><strong className="mono">{lojas.length}</strong><small>Lojas em Parnaíba</small></span></a>
      <a href="#entrega"><Icon name="truck" /><span><strong>Frota própria</strong><small>Da loja à sua obra</small></span></a>
      <a href="#catalogo"><Icon name="grid" /><span><strong className="mono">{categorias.length}</strong><small>Categorias no catálogo</small></span></a>
    </div>
  </section>;
}

export function FaixaCategorias({ abrirCategoria }) {
  return <nav className="material-ribbon" aria-label="Atalhos de materiais">
    <div className="material-strip">
      <div className="material-track">
        <ul className="material-list">
          {categorias.map(({ id, nome }) => <li key={id}><a href={paginaCategoria(id)}
            onClick={(e) => abrirCategoria(e, id)}>{nome}</a></li>)}
        </ul>
        <ul className="material-list material-list-copy" aria-hidden="true">
          {categorias.map(({ id, nome }) => <li key={id}><a href={paginaCategoria(id)} tabIndex={-1}
            onClick={(e) => abrirCategoria(e, id)}>{nome}</a></li>)}
        </ul>
      </div>
    </div>
  </nav>;
}
