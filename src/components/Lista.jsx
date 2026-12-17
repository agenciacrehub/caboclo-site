import { useEffect, useRef, useState } from 'react';
import { copiarTexto, descreverItem, porProduto, textoLista } from '../site.js';
import { Icon } from './Icons.jsx';
import { evento } from './Privacy.jsx';

const chaveLista = 'caboclo-orcamento-v1';

function lerLista(valor) {
  try {
    return new Map(JSON.parse(valor ?? '[]').filter(([id, quantidade]) =>
      porProduto.has(id) && Number.isInteger(quantidade) && quantidade > 0 && quantidade <= 999));
  } catch {
    return new Map();
  }
}

export function useLista(avisar) {
  const [lista, setLista] = useState(() => {
    try {
      return lerLista(localStorage.getItem(chaveLista));
    } catch {
      return new Map();
    }
  });
  const atual = useRef(lista);

  useEffect(() => {
    function atualizar(e) {
      if (e.key !== chaveLista && e.key !== null) return;
      atual.current = lerLista(e.newValue);
      setLista(atual.current);
    }
    window.addEventListener('storage', atualizar);
    return () => window.removeEventListener('storage', atualizar);
  }, []);

  function alterar(id, quantidade) {
    const nova = new Map(atual.current);
    if (quantidade === 0) nova.delete(id);
    else nova.set(id, quantidade);
    atual.current = nova;
    setLista(nova);
    try { localStorage.setItem(chaveLista, JSON.stringify([...nova])); } catch { /* Mantém a lista em memória. */ }
  }

  function adicionar(id, quantidade, origem) {
    if (!porProduto.has(id) || !Number.isInteger(quantidade) || quantidade < 1) return false;
    const novaQuantidade = (atual.current.get(id) ?? 0) + quantidade;
    if (novaQuantidade > 999) {
      avisar('O limite é de 999 unidades do mesmo material por lista.');
      return false;
    }

    alterar(id, novaQuantidade);
    avisar(`${descreverItem(id, quantidade)} na lista.`);
    evento('list_add', { origem, material: id, quantidade });
    return true;
  }

  return { lista, alterar, adicionar, total: [...lista.values()].reduce((soma, quantidade) => soma + quantidade, 0) };
}

export function BotaoAdicionar({ id, classe, adicionar, origem, rotulo, quantidade = 1, children }) {
  const [adicionado, setAdicionado] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  function confirmar() {
    const valor = typeof quantidade === 'function' ? quantidade() : quantidade;
    if (!adicionar(id, valor, origem)) return;
    setAdicionado(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdicionado(false), 1500);
  }

  return <button className={classe} type="button" aria-label={rotulo ?? `Adicionar à lista o item ${porProduto.get(id).nome}`}
    data-added={adicionado ? '' : undefined} onClick={confirmar}>
    {children} <Icon name={adicionado ? 'check' : 'plus'} />
  </button>;
}

export function ItensLista({ lista, alterar, focoVazio }) {
  const painel = useRef(null);
  if (!lista.size) return <p className="selection-empty">Sua lista está vazia. Adicione materiais do catálogo ou escreva o que precisa no orçamento.</p>;

  function mudar(e, id, quantidade) {
    const botao = e.currentTarget;
    const grupo = botao.parentElement;
    alterar(id, quantidade);
    requestAnimationFrame(() => {
      if (botao.isConnected && !botao.disabled) return;
      const proximo = (grupo.isConnected && grupo.querySelector('button:enabled')) ||
        painel.current?.querySelector('button:enabled') || focoVazio.current;
      proximo?.focus({ preventScroll: true });
    });
  }

  return <ul ref={painel} className="selection-list" aria-label="Materiais adicionados">
    {[...lista].map(([id, quantidade]) => {
      const { nome, unidade } = porProduto.get(id);
      return <li key={id}>
        <span><strong>{nome}</strong><small>{unidade[quantidade === 1 ? 0 : 1]}</small></span>
        <div className="quantity">
          <button type="button" className="icon-button" aria-label={`Diminuir quantidade de ${nome}`}
            disabled={quantidade <= 1} onClick={(e) => mudar(e, id, quantidade - 1)}><Icon name="minus" /></button>
          <output aria-label={`Quantidade de ${nome}`}>{quantidade}</output>
          <button type="button" className="icon-button" aria-label={`Aumentar quantidade de ${nome}`}
            disabled={quantidade >= 999} onClick={(e) => mudar(e, id, quantidade + 1)}><Icon name="plus" /></button>
          <button type="button" className="icon-button remove-item" aria-label={`Remover ${nome}`}
            onClick={(e) => mudar(e, id, 0)}><Icon name="close" /></button>
        </div>
      </li>;
    })}
  </ul>;
}

export function GavetaLista({ dialogo, lista, alterar, continuar, onClose }) {
  const fechar = useRef(null);
  const [status, setStatus] = useState('');

  async function copiar() {
    setStatus(await copiarTexto(textoLista(lista), dialogo.current) ? 'Lista copiada.' : 'Use Compartilhar para abrir a lista em outro serviço.');
  }

  async function compartilhar() {
    const texto = `Minha lista · Caboclo Construções\n${textoLista(lista)}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Minha lista', text: texto });
        return;
      } catch (erro) {
        if (erro.name === 'AbortError') return;
      }
    }
    setStatus(await copiarTexto(texto, dialogo.current) ? 'Lista copiada para compartilhar.' : texto);
  }

  return <dialog className="list-drawer" ref={dialogo} aria-labelledby="titulo-minha-lista"
    onClose={() => { setStatus(''); onClose(); }}
    onClick={(e) => {
      if (e.target === dialogo.current && e.clientX < dialogo.current.getBoundingClientRect().left) dialogo.current.close();
    }}>
    <header>
      <div><p className="kicker"><span /> Orçamento</p><h2 id="titulo-minha-lista">Minha lista<span className="dot">.</span></h2></div>
      <button type="button" className="icon-button" ref={fechar} aria-label="Fechar minha lista"
        onClick={() => dialogo.current.close()}><Icon name="close" /></button>
    </header>
    <ItensLista lista={lista} alterar={alterar} focoVazio={fechar} />
    <a className="text-link" href="#catalogo" onClick={() => dialogo.current.close()}>Buscar mais materiais <Icon name="up" /></a>
    <footer>
      <a className="button button-accent" href="#orcamento" onClick={continuar}>Continuar para o WhatsApp <Icon name="arrow" /></a>
      <div className="drawer-actions">
        <button type="button" className="button button-ink" disabled={!lista.size} onClick={copiar}>Copiar lista</button>
        <button type="button" className="button button-ink" disabled={!lista.size} onClick={compartilhar}>Compartilhar</button>
      </div>
      <p className="form-caption" role="status">{status}</p>
    </footer>
  </dialog>;
}
