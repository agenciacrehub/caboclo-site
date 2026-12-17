import { categorias, configuracao, lojas, produtos } from './data.js';

const cercamp = produtos.find(({ id }) => id === 'piso-cercamp-branco');
export const cercampPorCaixa = {
  ...cercamp,
  id: 'piso-cercamp-branco-caixa',
  nome: `${cercamp.nome} (por caixa)`,
  nomeOrcamento: cercamp.nome,
  unidade: ['caixa', 'caixas'],
};
export const porProduto = new Map([...produtos, cercampPorCaixa].map((produto) => [produto.id, produto]));
export const porCategoria = new Map(categorias.map((categoria) => [categoria.id, categoria]));
export const porLoja = new Map(lojas.map((loja) => [loja.id, loja]));

export const imagem = (arquivo) => `/assets/img/${arquivo}`;
export const paginaCategoria = (id) => `/catalogo/${id}/`;
export const anoAtual = Number(new Intl.DateTimeFormat('pt-BR', { year: 'numeric', timeZone: configuracao.fuso }).format());
export const formatarNumero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format;

export function whatsapp(numero, mensagem, origem) {
  const url = new URL(`https://wa.me/${numero}`);
  if (mensagem) url.searchParams.set('text', mensagem);
  if (origem) {
    url.searchParams.set('utm_source', 'site');
    url.searchParams.set('utm_medium', 'whatsapp');
    url.searchParams.set('utm_campaign', 'orcamento');
    url.searchParams.set('utm_content', origem);
  }
  return url.href;
}

export const rotaLoja = (loja) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(loja.mapa)}`;
export const telefoneLoja = (loja) => `tel:+${loja.fixo ? '55' + loja.fixo : loja.whatsapp}`;
export const cliqueModificado = (evento) => evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey;

const relogio = new Intl.DateTimeFormat('en-GB', {
  timeZone: configuracao.fuso, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export function lojaAberta(loja, data) {
  const partes = Object.fromEntries(relogio.formatToParts(data).map(({ type, value }) => [type, value]));
  const agora = `${partes.hour}:${partes.minute}`;
  const faixas = partes.weekday === 'Sat' ? loja.sabado : partes.weekday === 'Sun' ? [] : loja.semana;
  return faixas.some(([abre, fecha]) => agora >= abre && agora < fecha);
}

export function descreverItem(id, quantidade) {
  const produto = porProduto.get(id);
  const unidade = produto.unidade[quantidade === 1 ? 0 : 1];
  return `${quantidade}${unidade ? ' ' + unidade : ''} · ${produto.nomeOrcamento ?? produto.nome}`;
}

export const textoLista = (lista) => [...lista].map(([id, quantidade]) => '- ' + descreverItem(id, quantidade)).join('\n');

const normalizar = (texto) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const palavras = (texto) => normalizar(texto).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const indice = new Map(produtos.map((produto) => {
  const grupo = porCategoria.get(produto.categoria);
  return [produto.id, {
    nome: normalizar(produto.nome),
    termos: palavras([produto.nome, produto.detalhe, grupo.nome, grupo.resumo, ...produto.specs].join(' ')),
  }];
}));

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

export function buscarProdutos(busca, categoria = '') {
  const termos = palavras(busca);
  const trecho = normalizar(busca.trim());
  return produtos.flatMap((produto) => {
    if (categoria && produto.categoria !== categoria) return [];
    const dados = indice.get(produto.id);
    if (!termos.every((item) => dados.termos.some((palavra) =>
      palavra.includes(item) || (item.length >= 4 && distanciaUm(item, palavra))
    ))) return [];
    const peso = trecho && dados.nome.startsWith(trecho) ? 2 : trecho && dados.nome.includes(trecho) ? 1 : 0;
    return [{ produto, peso }];
  }).sort((a, b) => b.peso - a.peso).map(({ produto }) => produto);
}

export const modos = {
  construindo: { titulo: 'Obra sem faltar material', texto: 'Materiais em três lojas de Parnaíba e entrega com frota própria, perto da sua obra.', cta: 'Montar minha lista', itens: ['cimento-poty', 'trelica', 'fortlev', 'piso'] },
  reformando: { titulo: 'Sua obra começa aqui', texto: 'Do piso à pintura, planeje as quantidades da reforma e peça seu orçamento à equipe da Caboclo.', cta: 'Montar lista da reforma', itens: ['piso', 'verbras-standard', 'massa-corrida', 'argamassa-kolamassa'] },
  profissional: { titulo: 'Material para cada etapa', texto: 'Planeje as quantidades, organize os materiais e compartilhe a lista com a equipe da obra.', cta: 'Montar lista da obra', itens: ['cimento-mizu', 'cimento-apodi', 'trelica', 'tijolos'] },
};

export async function copiarTexto(texto, container) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const campo = document.createElement('textarea');
    const focoAnterior = document.activeElement;
    campo.value = texto;
    campo.readOnly = true;
    campo.className = 'sr-only';
    container.append(campo);
    campo.select();
    try {
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      campo.remove();
      focoAnterior?.focus({ preventScroll: true });
    }
  }
}
