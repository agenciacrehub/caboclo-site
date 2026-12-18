import { useEffect, useState } from 'react';
import { configuracao, promocoes } from '../data.js';
import { anoAtual, imagem, whatsapp } from '../site.js';
import { Icon } from './Icons.jsx';

export function Brand({ href = '#inicio' }) {
  return (
    <a className="brand" href={href}>
      <img src={imagem('logo-96.webp')} width="44" height="44" alt="" />
      <span><strong>Caboclo</strong> <small>Construções</small></span>
    </a>
  );
}

export function WhatsAppLink({ numero = configuracao.whatsappGeral, mensagem, origem, children, ...props }) {
  return <a href={whatsapp(numero, mensagem, origem)} target="_blank" rel="noopener" {...props}>{children}</a>;
}

export function TituloSecao({ id, legenda, children, descricao }) {
  return (
    <header className="section-heading">
      <div>
        {legenda && <p className="kicker"><span /> {legenda}</p>}
        <h2 id={id}>{children}<span className="dot">.</span></h2>
      </div>
      {descricao && <p className="section-intro">{descricao}</p>}
    </header>
  );
}

function Perfil({ perfil, setPerfil, className }) {
  return <label className={`mode-select ${className}`}>
    <span className="sr-only">Seu perfil de obra</span>
    <select value={perfil} onChange={(e) => setPerfil(e.target.value)}>
      <option value="">Meu projeto</option>
      <option value="reformando">Reformando</option>
      <option value="construindo">Construindo</option>
      <option value="profissional">Sou profissional</option>
    </select>
  </label>;
}

export function Cabecalho({ perfil, setPerfil, abrirLista, total }) {
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    if (!menu) return;
    const fechar = (e) => {
      if (e.key === 'Escape') {
        setMenu(false);
        document.querySelector('.menu-toggle')?.focus();
      }
    };
    const clique = (e) => { if (!e.target.closest('#menu-principal, .menu-toggle')) setMenu(false); };
    const tela = matchMedia('(max-width: 750px)');
    const fecharAoRedimensionar = () => setMenu(false);
    window.addEventListener('keydown', fechar);
    window.addEventListener('click', clique);
    tela.addEventListener('change', fecharAoRedimensionar);
    return () => {
      window.removeEventListener('keydown', fechar);
      window.removeEventListener('click', clique);
      tela.removeEventListener('change', fecharAoRedimensionar);
    };
  }, [menu]);

  return <>
    <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
    <header className="site-header">
      <div className="shell header-inner">
        <Brand />
        <nav className={`primary-nav${menu ? ' is-open' : ''}`} id="menu-principal" aria-label="Navegação principal">
          {promocoes.some(({ publicar }) => publicar) && <a href="#ofertas" onClick={() => setMenu(false)}>Ofertas</a>}
          <a href="#catalogo" onClick={() => setMenu(false)}>Catálogo</a>
          <a href="#calculadoras" onClick={() => setMenu(false)}>Calculadoras</a>
          <a href="#lojas" onClick={() => setMenu(false)}>Lojas</a>
          <a href="#sobre" onClick={() => setMenu(false)}>Sobre</a>
          <Perfil perfil={perfil} setPerfil={setPerfil} className="perfil-mobile" />
        </nav>
        <div className="header-actions">
          <Perfil perfil={perfil} setPerfil={setPerfil} className="perfil-desktop" />
          <a className="button button-accent header-quote" href="#orcamento" onClick={(e) => abrirLista(e, 'cabecalho')}>
            <Icon name="list" /><span>Minha lista</span>{total > 0 && <span className="item-count">{total}</span>}
          </a>
          <button className="menu-toggle icon-button" aria-controls="menu-principal" aria-expanded={menu}
            aria-label={menu ? 'Fechar menu' : 'Abrir menu'} type="button" onClick={() => setMenu((aberto) => !aberto)}>
            <Icon name={menu ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
    </header>
  </>;
}

export function Rodape({ abrirLista }) {
  return <footer className="footer">
    <div className="shell">
      <div className="footer-main">
        <div className="footer-brand"><Brand /><p>Materiais de construção em Parnaíba, Piauí.</p></div>
        <nav aria-label="Links do rodapé">
          <h2>Explore</h2>
          <a href="#catalogo">Catálogo</a><a href="#lojas">Lojas</a><a href="#entrega">Entrega</a>
          <a href="#orcamento" onClick={(e) => abrirLista(e, 'rodape')}>Orçamento</a>
          <a href="/privacidade/">Privacidade e cookies</a>
        </nav>
        <div className="footer-contact">
          <h2>Fale com a gente</h2>
          <WhatsAppLink><Icon name="chat" /> (86) 99522-4254</WhatsAppLink>
          <a href="https://www.instagram.com/construcoes.caboclo/" target="_blank" rel="noopener"><Icon name="instagram" /> @construcoes.caboclo</a>
        </div>
      </div>
      <div className="footer-base">
        <p>© {anoAtual} Caboclo Construções</p><a href="#inicio">Voltar ao início <Icon name="up" /></a>
      </div>
    </div>
  </footer>;
}
