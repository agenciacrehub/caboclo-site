import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { cliqueModificado, porCategoria } from './site.js';
import { Calculadoras } from './components/Calculadoras.jsx';
import { Catalogo, PaginaCategoria } from './components/Catalogo.jsx';
import { Beneficios, FaixaCategorias, Hero } from './components/Hero.jsx';
import { Icon, IconLibrary } from './components/Icons.jsx';
import { Entrega, Ofertas, Sobre } from './components/Institutional.jsx';
import { GavetaLista, useLista } from './components/Lista.jsx';
import { Lojas } from './components/Lojas.jsx';
import { Orcamento } from './components/Orcamento.jsx';
import { AvisoCookies, PaginaPrivacidade, evento, usePreferencias } from './components/Privacy.jsx';
import { Cabecalho, Rodape, WhatsAppLink } from './components/Shared.jsx';
import './styles.css';

function Home({ consentimento }) {
  const [perfil, setPerfil] = useState('');
  const [filtro, setFiltro] = useState({ categoria: '', termo: '', destaque: true });
  const [busca, setBusca] = useState('');
  const [aviso, setAviso] = useState('');
  const [pedido, setPedido] = useState(null);
  const [agora, setAgora] = useState(() => new Date());
  const [orcamentoVisivel, setOrcamentoVisivel] = useState(false);
  const secaoOrcamento = useRef(null);
  const dialogo = useRef(null);
  const origemGaveta = useRef(null);
  const timerAviso = useRef(null);
  const { lista, adicionar, alterar, total } = useLista(avisar);
  const entradaLiberada = Boolean(consentimento.preferencia);

  useEffect(() => {
    const relogio = setInterval(() => setAgora(new Date()), 60_000);
    const observador = new IntersectionObserver(([entrada]) => setOrcamentoVisivel(entrada.isIntersecting), { threshold: 0.12 });
    observador.observe(secaoOrcamento.current);
    if (location.hash) {
      const alvo = document.getElementById(location.hash.slice(1));
      alvo?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    return () => {
      clearInterval(relogio);
      clearTimeout(timerAviso.current);
      observador.disconnect();
    };
  }, []);

  function avisar(texto) {
    setAviso(texto);
    clearTimeout(timerAviso.current);
    if (texto) timerAviso.current = setTimeout(() => {
      if (!document.querySelector('.toast:focus-within, .toast:hover')) setAviso('');
    }, 3800);
  }

  function aplicarFiltro(categoria = '', termo = '', focar = true) {
    setFiltro({ categoria, termo, destaque: false });
    setBusca(termo);
    if (!focar) return;
    requestAnimationFrame(() => {
      document.getElementById('titulo-produtos')?.focus({ preventScroll: true });
      document.getElementById('produtos')?.scrollIntoView({ block: 'start' });
    });
  }

  function abrirCategoria(e, categoria) {
    if (cliqueModificado(e)) return;
    e.preventDefault();
    aplicarFiltro(categoria);
  }

  function abrirLista(e, origem) {
    if (cliqueModificado(e)) return;
    e.preventDefault();
    if (dialogo.current.open) return;
    origemGaveta.current = { origem, atalho: e.currentTarget };
    if (origem === 'aviso') avisar('');
    dialogo.current.showModal();
    evento('list_open', { origem });
    if (origem === 'hero') evento('hero_cta_click', { acao: 'lista' });
  }

  function continuar(e) {
    if (cliqueModificado(e)) return;
    e.preventDefault();
    setPedido({ origem: origemGaveta.current?.origem ?? 'lista' });
    origemGaveta.current = null;
    dialogo.current.close();
    if (location.hash !== '#orcamento') history.pushState(null, '', '#orcamento');
  }

  function restaurarFocoLista() {
    const anterior = origemGaveta.current?.atalho;
    origemGaveta.current = null;
    if (anterior?.isConnected) anterior.focus({ preventScroll: true });
  }

  return <>
    <Cabecalho perfil={perfil} setPerfil={setPerfil} abrirLista={abrirLista} total={total} />
    <main id="conteudo">
      <Hero perfil={perfil} abrirLista={abrirLista} adicionar={adicionar} entradaLiberada={entradaLiberada} />
      <Beneficios />
      <FaixaCategorias abrirCategoria={abrirCategoria} />
      <Ofertas adicionar={adicionar} />
      <Catalogo perfil={perfil} filtro={filtro} busca={busca} setBusca={setBusca} aplicarFiltro={aplicarFiltro}
        abrirCategoria={abrirCategoria} abrirLista={abrirLista} adicionar={adicionar} />
      <Calculadoras adicionar={adicionar} />
      <Entrega abrirLista={abrirLista} />
      <Lojas entradaLiberada={entradaLiberada} agora={agora} />
      <Orcamento secao={secaoOrcamento} pedido={pedido} agora={agora} lista={lista} alterar={alterar} avisar={avisar} />
      <Sobre abrirLista={abrirLista} />
    </main>
    <Rodape abrirLista={abrirLista} />
    <aside className="mobile-actions" aria-label="Atalhos de orçamento" hidden={orcamentoVisivel}>
      <a className="button button-accent" href="#orcamento" onClick={(e) => abrirLista(e, 'mobile')}>
        <Icon name="list" /> Montar lista {total > 0 && <span className="item-count">{total}</span>}
      </a>
      <WhatsAppLink className="button button-outline" origem="mobile" onClick={() => evento('whatsapp_open', { origem: 'mobile' })}>
        <Icon name="chat" /> WhatsApp
      </WhatsAppLink>
    </aside>
    <GavetaLista dialogo={dialogo} lista={lista} alterar={alterar} continuar={continuar} onClose={restaurarFocoLista} />
    <p className="sr-only" role="status">{total === 1 ? '1 item na lista.' : `${total} itens na lista.`}</p>
    <div className="toast" hidden={!aviso} onMouseLeave={() => {
      if (!document.querySelector('.toast:focus-within')) avisar(aviso);
    }} onBlur={(e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) avisar(aviso);
    }}>
      <span role="status">{aviso}</span>
      <a href="#orcamento" onClick={(e) => abrirLista(e, 'aviso')}>Ver lista <Icon name="up" /></a>
      <button type="button" aria-label="Fechar aviso" className="icon-button" onClick={() => avisar('')}><Icon name="close" /></button>
    </div>
    <AvisoCookies {...consentimento} obrigatorio />
  </>;
}

function App() {
  const consentimento = usePreferencias();
  const caminho = location.pathname.replace(/\/index\.html$/, '/').replace(/\/$/, '');
  const categoria = caminho.startsWith('/catalogo/') && porCategoria.get(caminho.slice('/catalogo/'.length));

  let pagina = <Home consentimento={consentimento} />;
  if (caminho === '/privacidade') pagina = <PaginaPrivacidade consentimento={consentimento} />;
  if (categoria) pagina = <PaginaCategoria categoria={categoria} />;

  return <><IconLibrary />{pagina}</>;
}

if (location.pathname === '/' && location.hash === '#privacidade') {
  location.replace('/privacidade/');
} else {
  createRoot(document.getElementById('root')).render(<App />);
}
