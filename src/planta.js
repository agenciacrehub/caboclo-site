import { fases } from './data.js';

const largura = 10;
const profundidade = 8;
const eixoX = 40;
const eixoY = 19;
const altura = 40;
const svgNamespace = 'http://www.w3.org/2000/svg';
const limitar = (valor) => Math.min(1, Math.max(0, valor));
const suavizar = (valor) => 1 - (1 - valor) ** 3;
const projetar = (x, y, z = 0) => [(x - y) * eixoX, (x + y) * eixoY - z * altura];

let inicio = 0;
export const etapasPlanta = fases.map((fase, indice) => {
  const etapa = { ...fase, indice, inicio, fim: inicio + fase.produtos.length };
  inicio = etapa.fim;
  return etapa;
});
export const materiaisPlanta = etapasPlanta.flatMap((etapa) =>
  etapa.produtos.map((id) => ({ id, etapa: etapa.indice })));
const passos = new Map(materiaisPlanta.map(({ id }, indice) => [id, indice]));

function pontos(geometria) {
  return geometria.map((ponto) => projetar(...ponto).join(',')).join(' ');
}

// A geometria e a sequência vêm do protótipo da Planta Viva enviado pela Caboclo.
export function montarPlanta(cena, prefixo) {
  const animacoes = [];
  cena.replaceChildren();

  function criar(tag, atributos = {}, pai = cena) {
    const elemento = document.createElementNS(svgNamespace, tag);
    for (const [nome, valor] of Object.entries(atributos)) elemento.setAttribute(nome, valor);
    pai.append(elemento);
    return elemento;
  }

  const poligono = (geometria, atributos, pai) => criar('polygon', { points: pontos(geometria), ...atributos }, pai);
  const retangulo = (x, y, width, height, fill, pai, atributos) => criar('rect', { x, y, width, height, fill, ...atributos }, pai);
  const linha = (d, stroke, peso, pai, atributos) => criar('path', {
    d, stroke, 'stroke-width': peso, fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...atributos,
  }, pai);
  const piso = (z) => criar('g', { transform: `matrix(${eixoX},${eixoY},${-eixoX},${eixoY},${projetar(0, 0, z)})` });
  const paredeX = () => criar('g', { transform: `matrix(${-eixoX},${eixoY},0,${-altura},0,0)` });
  const paredeY = () => criar('g', { transform: `matrix(${eixoX},${eixoY},0,${-altura},0,0)` });

  function durante(material, inicio, fim, aplicar) {
    const passo = passos.get(material);
    let anterior;
    animacoes.push((tempo) => {
      const progresso = limitar((tempo - passo - inicio) / (fim - inicio));
      if (progresso === anterior) return;
      anterior = progresso;
      aplicar(progresso);
    });
  }

  function exibir(elemento, progresso, opacidade = progresso) {
    elemento.style.visibility = progresso > 0 ? 'visible' : 'hidden';
    elemento.style.opacity = opacidade;
  }

  function surgir(elemento, material, inicio, fim) {
    durante(material, inicio, fim, (p) => exibir(elemento, p));
  }

  function descer(elemento, material, inicio, fim, distancia = 60) {
    durante(material, inicio, fim, (p) => {
      exibir(elemento, p, limitar(p * 3));
      elemento.style.transform = `translateY(${-(1 - suavizar(p)) * distancia}px)`;
    });
  }

  function crescer(elemento, propriedade, material, inicio, fim) {
    const tamanho = Number(elemento.getAttribute(propriedade));
    durante(material, inicio, fim, (p) => elemento.setAttribute(propriedade, tamanho * suavizar(p)));
  }

  function desenhar(elemento, material, inicio, fim) {
    elemento.setAttribute('pathLength', 1);
    elemento.style.strokeDasharray = '1 1';
    durante(material, inicio, fim, (p) => {
      elemento.style.strokeDashoffset = 1 - p;
      elemento.style.visibility = p > 0 ? 'visible' : 'hidden';
    });
  }

  function faces(x, y, z, w, d, h) {
    return [
      [[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]],
      [[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]],
      [[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]],
    ];
  }

  function bloco(x, y, z, w, d, h, cores, pai = cena) {
    const grupo = criar('g', {}, pai);
    const geometria = faces(x, y, z, w, d, h);
    for (const face of [1, 2, 0]) poligono(geometria[face], { fill: cores[face] }, grupo);
    return grupo;
  }

  // Terreno e fundação.
  poligono([[-.65, -.65, -.55], [largura + .65, -.65, -.55],
    [largura + .65, profundidade + .65, -.55], [-.65, profundidade + .65, -.55]],
  { fill: '#253b30', stroke: '#516b55', 'stroke-width': 1.75 });

  const areia = bloco(0, 0, -.5, largura, profundidade, .14, ['#d9b877', '#b7955a', '#a5844c']);
  for (let indice = 0; indice < 150; indice++) {
    const [cx, cy] = projetar((indice * 3.71) % largura, (indice * 5.33) % profundidade, -.36);
    criar('circle', { cx, cy, r: 1.3, fill: '#8d6e38' }, areia);
  }
  descer(areia, 'areia', .05, .83, 40);

  const concreto = bloco(0, 0, -.36, largura, profundidade, .36, ['#2a3f33', '#1f2e26', '#263930']);
  concreto.lastElementChild.setAttribute('stroke', '#a9c9a8');
  concreto.lastElementChild.setAttribute('stroke-width', '1.6');
  durante('cimento-poty', .02, .9, (p) => {
    concreto.style.visibility = p > 0 ? 'visible' : 'hidden';
    const geometria = faces(0, 0, -.36, largura, profundidade, .36 * suavizar(p));
    [1, 2, 0].forEach((face, indice) => concreto.children[indice].setAttribute('points', pontos(geometria[face])));
  });

  const impermeabilizante = piso(.005);
  const pintarBorda = (x, y, w, h, propriedade, inicio, fim) =>
    crescer(retangulo(x, y, w, h, '#111916', impermeabilizante), propriedade, 'impermeabilizante', inicio, fim);
  pintarBorda(0, 0, largura, .42, 'width', 0, .55);
  pintarBorda(0, 0, .42, profundidade, 'height', .1, .6);
  pintarBorda(largura - .42, 0, .42, profundidade, 'height', .3, .85);
  pintarBorda(0, profundidade - .42, largura, .42, 'width', .45, .95);

  // O piso está atrás das paredes no plano da ilustração.
  const chao = piso(.01);
  const espalhar = (y, h, cor, inicio, fim) =>
    crescer(retangulo(0, y, largura, h, cor, chao), 'width', 'argamassa-kolamassa', inicio, fim);
  espalhar(0, profundidade, '#8c968c', .1, .9);
  for (let y = .2; y < profundidade; y += .25) espalhar(y, .07, '#6f7a71', .15, .95);
  for (let x = 0; x < 5; x++) {
    for (let y = 0; y < 4; y++) {
      const placa = criar('g', {}, chao);
      retangulo(x * 2 + .03, y * 2 + .03, 1.94, 1.94, (x + y) % 2 ? '#e7e1d2' : '#f6f5ee', placa);
      linha(`M${x * 2 + .3} ${y * 2 + 1.5}q.5-.7 1.3-1.1`, '#cbc2ac', .035, placa);
      const atraso = (x + y) * .075 + y / 40;
      durante('piso-cercamp-branco', atraso, atraso + .22, (p) => {
        exibir(placa, p);
        const deslocamento = -(1 - suavizar(p)) * .6;
        placa.style.transform = `translate(${deslocamento}px,${deslocamento}px)`;
      });
    }
  }

  const fundoX = paredeX();
  const fundoY = paredeY();
  const janelaX = [2.6, 5.2, 1, 2.3];
  const janelaY = [2.2, 4.8, 1, 2.3];
  const paredes = [
    { grupo: fundoX, tamanho: profundidade, janela: janelaX, cores: ['#b25b35', '#ece9dd', '#6f9a7a'], atraso: .05 },
    { grupo: fundoY, tamanho: largura, janela: janelaY, cores: ['#c96f45', '#f6f4ea', '#8db595'], atraso: .38 },
  ];

  function erguerParede({ grupo, tamanho, janela: [esquerda, direita, base, topo], cores }) {
    const alturaTijolo = .25;
    const larguraTijolo = .8;
    const fiadas = 12;
    for (let fiada = 0; fiada < fiadas; fiada++) {
      const z = fiada * alturaTijolo;
      const deslocamento = fiada % 2 ? larguraTijolo / 2 : 0;
      for (let cursor = -deslocamento; cursor < tamanho; cursor += larguraTijolo) {
        const a = Math.max(0, cursor);
        const b = Math.min(tamanho, cursor + larguraTijolo);
        const atravessaJanela = z + alturaTijolo > base + .01 && z < topo - .01;
        const trechos = atravessaJanela ? [[a, Math.min(b, esquerda)], [Math.max(a, direita), b]] : [[a, b]];
        for (const [inicio, fim] of trechos) {
          if (fim - inicio < .05) continue;
          const tijolo = retangulo(inicio, z, fim - inicio, alturaTijolo, cores[0], grupo, { stroke: '#e6d3bd', 'stroke-width': .03 });
          const atraso = fiada / fiadas * .82 + inicio / tamanho * .09;
          durante('tijolos', atraso, atraso + .09, (p) => {
            exibir(tijolo, p);
            tijolo.style.transform = `translateY(${(1 - suavizar(p)) * .7}px)`;
          });
        }
      }
    }
  }

  paredes.forEach(erguerParede);

  const dutos = ['M7.4 3V2.6H5.8V.5', 'M5.8 2.6H1.6V.5', 'M1.6 2.6H.6V1.3'];
  const tomadas = [[5.8, .5], [1.6, .5], [.6, 1.3]];
  dutos.forEach((trajeto, indice) => {
    desenhar(linha(trajeto, '#eab22b', .17, fundoX), 'eletroduto', .08 + indice * .2, .5 + indice * .2);
    surgir(linha(trajeto, '#8a620a', .17, fundoX, { 'stroke-dasharray': '.04 .09', 'stroke-linecap': 'butt' }),
      'eletroduto', .5 + indice * .2, .6 + indice * .2);
    desenhar(linha(trajeto, '#d32f27', .06, fundoX), 'cabo', .05 + indice * .18, .52 + indice * .18);
    desenhar(linha(trajeto, '#2f6fd1', .045, fundoX, { transform: 'translate(.06 .06)' }),
      'cabo', .15 + indice * .16, .65 + indice * .16);
  });
  [...tomadas, [7.4, 2.8]].forEach(([u, z], indice) => {
    surgir(retangulo(u - .22, z - .2, .44, .4, '#2c3a33', fundoX), 'eletroduto', .55 + indice * .08, .7 + indice * .08);
  });

  ['M8.2 2.95V.45H1.2', 'M5.9 .45V.95', 'M1.2 .45V.95'].forEach((trajeto, indice) => {
    const inicio = indice ? .55 + indice * .1 : .1;
    const fim = inicio + (indice ? .2 : .6);
    desenhar(linha(trajeto, '#8d542b', .2, fundoY, { 'stroke-linecap': 'butt' }), 'tubos-conexoes', inicio, fim);
    desenhar(linha(trajeto, '#d29a68', .09, fundoY, { 'stroke-linecap': 'butt' }), 'tubos-conexoes', inicio, fim);
  });
  [[8.2, .45], [5.9, .45], [1.2, .45], [5.9, .95], [1.2, .95]].forEach(([x, z], indice) => {
    surgir(retangulo(x - .15, z - .15, .3, .3, '#a5693a', fundoY), 'tubos-conexoes', .6 + indice * .06, .7 + indice * .06);
  });
  desenhar(linha(`M${projetar(8.2, 1.6, 3.5)}L${projetar(8.2, 0, 2.95)}`, '#a5693a', 7), 'fortlev', .8, 1);

  // Acabamento das paredes e aberturas.
  function revestir({ grupo, tamanho, janela: [a, b, c, d], atraso }, cor, material) {
    const id = `${prefixo}-${material}-${tamanho}`;
    const recorte = criar('clipPath', { id }, grupo);
    const mascara = retangulo(0, 0, tamanho, 3, '#000', recorte);
    crescer(mascara, 'width', material, atraso, atraso + .57);
    criar('path', {
      d: `M0 0H${tamanho}V3H0ZM${a} ${c}V${d}H${b}V${c}Z`,
      fill: cor, 'fill-rule': 'evenodd', 'clip-path': `url(#${id})`,
    }, grupo);
  }

  for (const parede of paredes) {
    revestir(parede, parede.cores[1], 'massa-corrida');
    revestir(parede, parede.cores[2], 'verbras-standard');
    const [a, b, c, d] = parede.janela;
    const vidro = criar('g', {}, parede.grupo);
    retangulo(a, c, b - a, d - c, '#a9d3e6', vidro, { stroke: '#fbfbf7', 'stroke-width': .14 });
    linha(`M${(a + b) / 2} ${c}V${d}`, '#fbfbf7', .1, vidro);
    linha(`M${a + .3} ${c + .3}l.6 .7`, '#fff', .06, vidro);
    surgir(vidro, 'piso-cercamp-branco', .75, .95);
  }

  for (const [u, z] of tomadas) {
    const tomada = criar('g', {}, fundoX);
    retangulo(u - .22, z - .2, .44, .4, '#fbfbf7', tomada);
    retangulo(u - .1, z - .04, .06, .08, '#444', tomada);
    retangulo(u + .05, z - .04, .06, .08, '#444', tomada);
    surgir(tomada, 'verbras-standard', .78, 1);
  }

  const topos = criar('g');
  const coresTopo = ['#e8efe2', '#9fb59f', '#86a089'];
  bloco(-.2, -.2, 3, .2, profundidade + .2, .08, coresTopo, topos);
  bloco(0, -.2, 3, largura, .2, .08, coresTopo, topos);
  surgir(topos, 'tijolos', .93, 1);

  // Laje, reservatório e paredes cortadas na frente.
  const coresLaje = ['#c9cec5', '#9aa398', '#7f8a7e'];
  for (const y of [2.95, 0]) {
    descer(bloco(9.75, y, 0, .25, .25, 3, coresLaje), 'trelica', 0, .22);
  }
  const vigas = criar('g');
  for (const x of [6.4, 9.75]) bloco(x, 0, 3, .22, 3.2, .16, coresLaje, vigas);
  descer(vigas, 'trelica', .15, .35);
  for (let indice = 0; indice < 6; indice++) {
    const y = .15 + indice * .57;
    const vigota = bloco(6.4, y, 3.16, 3.57, .2, .07, ['#b9bdb5', '#8f958c', '#80867d']);
    let nervura = `M${projetar(6.5, y + .1, 3.23)}`;
    for (let k = 1; k <= 12; k++) nervura += `L${projetar(6.5 + k * .28, y + .1, k % 2 ? 3.52 : 3.23)}`;
    linha(nervura, '#414a50', 1.6, vigota);
    linha(`M${projetar(6.78, y + .1, 3.52)}L${projetar(9.58, y + .1, 3.52)}`, '#414a50', 2, vigota);
    descer(vigota, 'trelica', .3 + indice * .09, .52 + indice * .09, 90);
  }

  const caixa = criar('g');
  const [cx, cy] = projetar(8.2, 1.6, 3.55);
  const topoCaixa = cy - 66;
  criar('ellipse', { cx, cy, rx: 42, ry: 19, fill: '#1d5289' }, caixa);
  criar('path', {
    d: `M${cx - 52} ${topoCaixa}L${cx - 42} ${cy}A42 19 0 0 0 ${cx + 42} ${cy}L${cx + 52} ${topoCaixa}Z`,
    fill: '#2f78c4',
  }, caixa);
  for (const y of [20, 42]) linha(`M${cx - 52 + y * .15} ${topoCaixa + y}q${52 - y * .15} 30 ${104 - y * .3} 0`, '#1d5289', 1.5, caixa);
  criar('ellipse', { cx, cy: topoCaixa, rx: 54, ry: 23, fill: '#4a93dc', stroke: '#1d5289', 'stroke-width': 2 }, caixa);
  criar('ellipse', { cx, cy: topoCaixa - 6, rx: 25, ry: 11, fill: '#2f78c4', stroke: '#1d5289', 'stroke-width': 2 }, caixa);
  criar('text', { x: cx, y: cy - 16, 'text-anchor': 'middle', fill: '#fff', 'font-size': 17, 'font-weight': 800 }, caixa).textContent = '500 L';
  descer(caixa, 'fortlev', .15, .85, 105);

  function paredeBaixa(x, y, w, d, inicio) {
    const parede = bloco(x, y, 0, w, d, .5, ['#e3c7a8', '#c96f45', '#b25b35']);
    const pintura = bloco(x, y, 0, w, d, .5, ['#eef3e9', '#8db595', '#6f9a7a'], parede);
    descer(parede, 'tijolos', inicio, inicio + .2, 40);
    surgir(pintura, 'verbras-standard', .6, .95);
  }
  paredeBaixa(largura - .2, 0, .2, profundidade, .1);
  paredeBaixa(0, profundidade - .2, 3.8, .2, .2);
  paredeBaixa(6, profundidade - .2, 4, .2, .25);
  surgir(bloco(3.8, profundidade - .2, 0, 2.2, .2, .06, ['#b9b2a2', '#8d8677', '#7d776a']),
    'piso-cercamp-branco', .8, 1);

  return (tempo) => animacoes.forEach((animar) => animar(tempo));
}
