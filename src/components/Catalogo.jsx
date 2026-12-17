import { useRef, useState } from 'react';
import { categorias, produtos } from '../data.js';
import { buscarProdutos, imagem, modos, paginaCategoria, porCategoria, porProduto } from '../site.js';
import { Icon } from './Icons.jsx';
import { BotaoAdicionar } from './Lista.jsx';
import { evento } from './Privacy.jsx';
import { Brand, WhatsAppLink } from './Shared.jsx';

const destaques = ['cimento-poty', 'trelica', 'fortlev', 'verbras-standard'];

function Pesquisa({ texto, editar, filtrar }) {
  const [foco, setFoco] = useState(false);
  const [ativo, setAtivo] = useState(-1);
  const sugestoes = texto.trim().length >= 2 ? buscarProdutos(texto).slice(0, 5) : [];
  const aberto = foco && sugestoes.length > 0;

  function escolher(termo) {
    setFoco(false);
    setAtivo(-1);
    filtrar(termo);
  }

  function teclado(e) {
    if (e.key === 'Escape' && aberto) {
      e.preventDefault();
      setFoco(false);
      setAtivo(-1);
    }
    if (!sugestoes.length || !['ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const direcao = e.key === 'ArrowDown' ? 1 : -1;
    setFoco(true);
    setAtivo(ativo < 0 ? (direcao > 0 ? 0 : sugestoes.length - 1) : (ativo + direcao + sugestoes.length) % sugestoes.length);
  }

  return <form className="search-form" role="search" id="busca"
    onSubmit={(e) => { e.preventDefault(); escolher((aberto && sugestoes[ativo]?.nome) || texto.trim()); }}>
    <label htmlFor="termo" className="sr-only">Buscar materiais no catálogo</label>
    <input id="termo" name="q" type="search" role="combobox" aria-autocomplete="list" aria-expanded={aberto}
      aria-controls="sugestoes-busca" aria-activedescendant={aberto && ativo >= 0 ? `sugestao-${ativo}` : undefined}
      placeholder="Buscar materiais" maxLength="100" autoComplete="off" required value={texto}
      onFocus={() => setFoco(true)} onBlur={() => { setFoco(false); setAtivo(-1); }} onKeyDown={teclado}
      onChange={(e) => { editar(e.target.value); setAtivo(-1); setFoco(true); }} />
    <ul className="search-suggestions" id="sugestoes-busca" role="listbox" aria-label="Sugestões de materiais" hidden={!aberto}>
      {sugestoes.map(({ id, foto, nome, categoria }, indice) => <li className="suggestion" role="option" key={id}
        id={`sugestao-${indice}`} aria-selected={ativo === indice}
        onPointerDown={(e) => e.preventDefault()} onClick={() => escolher(nome)}>
        {foto ? <img src={imagem(foto)} alt="" width="37" height="37" /> : <span className="no-product-photo"><Icon name="grid" /></span>}
        <span><strong>{nome}</strong><small>{porCategoria.get(categoria).nome}</small></span>
      </li>)}
    </ul>
    <button type="submit" aria-label="Buscar"><Icon name="search" /></button>
  </form>;
}

function Produto({ produto, adicionar, quantidade = '1', editarQuantidade, imprimir = false }) {
  const campo = useRef(null);
  const { id, nome, foto, categoria, specs } = produto;
  const Titulo = adicionar || imprimir ? 'h4' : 'h2';

  function ajustar(delta) {
    const atual = Number(quantidade) || 1;
    editarQuantidade(String(Math.max(1, Math.min(999, Math.trunc(atual) + delta))));
  }

  return <article className="product-card" data-product={id}>
    <div className="product-photo">
      {foto ? <img src={imagem(foto)} alt={nome} width="360" height="240" loading="lazy" /> :
        <div className="no-product-photo"><Icon name="grid" /><span>Foto indisponível</span></div>}
    </div>
    <div className="product-info">
      <div className="product-category">{porCategoria.get(categoria).nome}</div>
      <Titulo>{nome}</Titulo>
      <ul className="specs mono" aria-label="Especificações">{specs.map((spec) => <li key={spec}>{spec}</li>)}</ul>
      {adicionar && <div className="card-controls">
        <div className="quantity card-quantity">
          <button type="button" className="icon-button" aria-label={`Diminuir quantidade de ${nome}`} onClick={() => ajustar(-1)}><Icon name="minus" /></button>
          <input ref={campo} type="number" min="1" max="999" step="1" inputMode="numeric" required value={quantidade}
            aria-label={`Quantidade de ${nome}`} onChange={(e) => editarQuantidade(e.target.value)} />
          <button type="button" className="icon-button" aria-label={`Aumentar quantidade de ${nome}`} onClick={() => ajustar(1)}><Icon name="plus" /></button>
        </div>
        <BotaoAdicionar id={id} classe="button button-ink product-add" adicionar={adicionar} origem="catalogo"
          quantidade={() => campo.current.reportValidity() ? campo.current.valueAsNumber : NaN}>Adicionar</BotaoAdicionar>
      </div>}
      {!adicionar && !imprimir && <WhatsAppLink className="button button-ink product-add" origem="categoria"
        mensagem={`Olá! Quero um orçamento de ${produto.nomeOrcamento ?? nome}.`}>Pedir orçamento</WhatsAppLink>}
    </div>
  </article>;
}

export function Catalogo({ perfil, filtro, busca, setBusca, aplicarFiltro, abrirCategoria, abrirLista, adicionar }) {
  const [quantidades, setQuantidades] = useState({});
  const { categoria, termo, destaque } = filtro;

  const grupo = porCategoria.get(categoria);
  const resultados = destaque ? (modos[perfil]?.itens ?? destaques).map((id) => porProduto.get(id)) : buscarProdutos(termo, categoria);
  const titulo = grupo?.nome ?? (termo ? 'Resultados da busca' : destaque ? 'Materiais em destaque' : 'Todos os produtos');
  const mostrarTodos = destaque || termo || categoria;

  return <section className="catalog section-light" id="catalogo" aria-labelledby="titulo-catalogo">
    <div className="shell">
      <header className="section-heading">
        <div><p className="kicker"><span /> Catálogo</p><h2 id="titulo-catalogo">Da base ao<br className="desktop-break" /> acabamento<span className="dot">.</span></h2></div>
        <div className="section-intro">
          <p>Materiais para construir, reformar e finalizar. Escolha uma categoria ou busque o que precisa.</p>
          <Pesquisa texto={busca} editar={setBusca} filtrar={(termoBuscado) => aplicarFiltro('', termoBuscado)} />
        </div>
      </header>
      <div className="category-grid" id="categorias">
        {categorias.map(({ id, nome, resumo, foto }) => <a className="category-card" href={paginaCategoria(id)} key={id}
          onClick={(e) => abrirCategoria(e, id)}>
          <img src={imagem(foto)} alt="" width="480" height="290" loading="lazy" />
          <div><h3>{nome}</h3><p>{resumo}</p></div><span className="category-arrow"><Icon name="up" /></span>
        </a>)}
        <a className="category-card category-all" href="#produtos" onClick={(e) => { e.preventDefault(); aplicarFiltro(); }}>
          <Icon name="grid" /><div><h3>Todos os produtos</h3><p>Veja o catálogo completo</p></div><span className="category-arrow"><Icon name="up" /></span>
        </a>
      </div>
      <div className="products" id="produtos">
        <header className="products-heading">
          <div>
            <p className="kicker"><span /> Produtos</p>
            <h3 id="titulo-produtos" tabIndex={-1}>{titulo}<span className="dot">.</span></h3>
            <h3 className="print-only">Materiais do catálogo<span className="dot">.</span></h3>
            <p id="descricao-produtos">{termo ? `Busca por “${termo}”.` : grupo?.descricao ?? 'Adicione os materiais que deseja incluir no orçamento.'}</p>
          </div>
          {mostrarTodos && <button className="button button-ink" id="ver-todos" type="button" onClick={() => aplicarFiltro()}>Ver todos os produtos <Icon name="arrow" /></button>}
        </header>
        <div className="chips" aria-label="Filtrar por categoria" role="group">
          {[{ id: '', nome: 'Todos' }, ...categorias].map(({ id, nome }) => <button
            type="button" className="chip" key={id} aria-pressed={!destaque && id === categoria}
            onClick={() => aplicarFiltro(id, termo, false)}>{nome}</button>)}
        </div>
        <div className="product-grid screen-products" aria-labelledby="titulo-produtos">
          {resultados.map((produto) => <Produto key={produto.id} produto={produto} adicionar={adicionar}
            quantidade={quantidades[produto.id]} editarQuantidade={(valor) => setQuantidades((atual) => ({ ...atual, [produto.id]: valor }))} />)}
          {!resultados.length && <div className="empty-results">
            <h4>Nenhum produto encontrado.</h4>
            <p>Experimente outro termo ou fale com a equipe para encontrar o material.</p>
            <WhatsAppLink className="button button-ink" origem="busca" onClick={() => evento('whatsapp_open', { origem: 'busca' })}
              mensagem={termo ? `Olá, Caboclo! Quero um orçamento de: ${termo}` : 'Olá, Caboclo! Quero ajuda para encontrar um material.'}>
              Não achou? Peça pelo WhatsApp <Icon name="up" />
            </WhatsAppLink>
            <button className="button button-ink" type="button" onClick={() => aplicarFiltro()}>Ver todos os produtos <Icon name="arrow" /></button>
          </div>}
        </div>
        <div className="print-only"><div className="product-grid">{produtos.map((produto) => <Produto key={produto.id} produto={produto} imprimir />)}</div></div>
        <p className="sr-only" role="status">{resultados.length === 1 ? '1 produto encontrado.' : `${resultados.length} produtos encontrados.`}</p>
        <div className="catalog-quote">
          <p>Já sabe o que vai usar? Reúna os materiais para pedir seu orçamento.</p>
          <a className="button button-ink" href="#orcamento" onClick={(e) => abrirLista(e, 'catalogo')}>Abrir minha lista <Icon name="arrow" /></a>
        </div>
      </div>
    </div>
  </section>;
}

export function PaginaCategoria({ categoria }) {
  return <>
    <header className="category-page-header">
      <div className="shell"><Brand href="/" /><a href="/#catalogo">Voltar ao catálogo</a></div>
    </header>
    <main className="shell category-page">
      <header className="category-page-intro">
        <p className="kicker"><span /> Catálogo · Parnaíba, PI</p>
        <h1>{categoria.nome}<span className="dot">.</span></h1>
        <p>{categoria.descricao}</p>
        <WhatsAppLink className="button button-accent" origem="categoria"
          mensagem={`Olá! Quero pedir um orçamento de ${categoria.nome.toLocaleLowerCase('pt-BR')}.`}>
          Pedir orçamento pelo WhatsApp
        </WhatsAppLink>
      </header>
      <section aria-label="Produtos da categoria" className="product-grid">
        {produtos.filter((produto) => produto.categoria === categoria.id).map((produto) => <Produto key={produto.id} produto={produto} />)}
      </section>
      <nav className="category-page-nav" aria-label="Outras categorias">
        {categorias.filter(({ id }) => id !== categoria.id).map(({ id, nome }) => <a key={id} href={paginaCategoria(id)}>{nome}</a>)}
      </nav>
      <a className="text-link" href="/privacidade/">Privacidade e cookies</a>
    </main>
  </>;
}
