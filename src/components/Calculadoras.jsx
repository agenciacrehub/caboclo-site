import { useState } from 'react';
import { cercampPorCaixa as piso, formatarNumero, porProduto } from '../site.js';
import { Icon } from './Icons.jsx';
import { evento } from './Privacy.jsx';
import { TituloSecao } from './Shared.jsx';

const tinta = porProduto.get('vertex');
const argamassa = porProduto.get('argamassa-kolamassa');
const areaMinima = 0.01;
const areaMaxima = 100000;
const inteiroAcima = (valor) => Math.max(1, Math.ceil(valor - Number.EPSILON * Math.max(valor, 1) * 4));

function FormCalculo({ tipo, adicionar }) {
  const calcularPiso = tipo === 'piso';
  const [area, setArea] = useState('');
  const [demaoPerda, setDemaoPerda] = useState(calcularPiso ? '10' : '3');
  const [rendimento, setRendimento] = useState(tinta.areaFinalizada * tinta.demaosReferencia / tinta.volumeL);
  const valorArea = Number(area);
  const valorRendimento = Number(rendimento);
  const taxa = Number(demaoPerda);
  const areaValida = valorArea >= areaMinima && valorArea <= areaMaxima;
  const rendimentoValido = valorRendimento >= 0.01 && valorRendimento <= 1000;
  const valido = areaValida && (calcularPiso || rendimentoValido);
  const volume = calcularPiso ? valorArea * (1 + taxa / 100) : valorArea * taxa / valorRendimento;
  const quantidade = inteiroAcima(volume / (calcularPiso ? piso.caixaM2 : tinta.volumeL));
  const estimativa = calcularPiso
    ? `${formatarNumero(volume)} m² com perda de ${taxa}% · ${quantidade} ${quantidade === 1 ? 'caixa' : 'caixas'}`
    : `${formatarNumero(volume)} L estimados · ${quantidade} ${quantidade === 1 ? 'balde' : 'baldes'} de ${tinta.volumeL} L`;
  const excedeu = quantidade > 999;
  let resultado = 'Informe a área para calcular.';
  if (area) {
    resultado = valido ? estimativa : 'Confira os valores informados.';
    if (valido && excedeu) resultado += ' · Para esse volume, fale com a equipe pelo WhatsApp.';
  }

  function incluir(e) {
    e.preventDefault();
    if (!valido || excedeu) return;
    evento('calc_use', { tipo });
    adicionar(calcularPiso ? piso.id : tinta.id, quantidade, `calculadora-${tipo}`);
  }

  return <form onSubmit={incluir}>
    <div className="calc-fields">
      <label>{calcularPiso ? 'Área a revestir (m²)' : 'Área a pintar (m²)'}
        <input name="area" type="number" inputMode="decimal" min={areaMinima} max={areaMaxima} step="any" required
          placeholder={calcularPiso ? 'Ex. 25' : 'Ex. 60'} value={area}
          onChange={(e) => setArea(e.target.value)} />
      </label>
      <label>{calcularPiso ? 'Paginação' : 'Demãos'}
        <select name={calcularPiso ? 'perda' : 'demaos'} value={demaoPerda} onChange={(e) => setDemaoPerda(e.target.value)}>
          {calcularPiso ? <><option value="10">Reta · +10%</option><option value="15">Diagonal · +15%</option></> :
            <><option>1</option><option>2</option><option>3</option></>}
        </select>
      </label>
      {calcularPiso ?
        <label>Área por caixa (m²)<input name="embalagem" type="number" value={piso.caixaM2} readOnly /></label> :
        <label>Rendimento (m²/L)
          <input name="rendimento" type="number" inputMode="decimal" min=".01" max="1000" step="any" required
            aria-describedby="rendimento-nota" value={rendimento} onChange={(e) => setRendimento(e.target.value)} />
        </label>}
    </div>
    {!calcularPiso && <p className="calc-note" id="rendimento-nota">Rendimento por demão. A referência equivale a 75 m² de pintura finalizada em 3 demãos por balde de 15 L.</p>}
    <output className="calc-result mono" aria-live="polite">{resultado}</output>
    <button type="submit" className="button button-outline" disabled={!valido || excedeu}>Adicionar tudo à lista <Icon name="plus" /></button>
  </form>;
}

const faixasArgamassa = [
  { id: '46', rotulo: '46 × 46 a menos de 60 × 60 cm', rendimento: 3 },
  { id: '60', rotulo: 'A partir de 60 × 60 cm', rendimento: 2.5 },
];

function FormArgamassa({ adicionar }) {
  const [area, setArea] = useState('');
  const [faixa, setFaixa] = useState(faixasArgamassa[0].id);
  const { rendimento } = faixasArgamassa.find(({ id }) => id === faixa);
  const areaNumerica = Number(area);
  const valida = areaNumerica >= areaMinima && areaNumerica <= areaMaxima;
  const pacotes = inteiroAcima(areaNumerica / rendimento);
  const excedeu = pacotes > 999;

  let resultado = 'Informe a área para calcular.';
  if (area) {
    resultado = valida ? `${pacotes} ${pacotes === 1 ? 'pacote' : 'pacotes'} de argamassa` : 'Confira a área informada.';
    if (valida && excedeu) resultado += ' · Para esse volume, fale com a equipe pelo WhatsApp.';
  }

  function incluir(e) {
    e.preventDefault();
    if (!valida || excedeu) return;
    evento('calc_use', { tipo: 'argamassa' });
    adicionar(argamassa.id, pacotes, 'calculadora-argamassa');
  }

  return <form onSubmit={incluir}>
    <div className="calc-fields calc-fields-argamassa">
      <label>Área de assentamento (m²)
        <input name="area" type="number" inputMode="decimal" min={areaMinima} max={areaMaxima} step="any" required
          placeholder="Ex. 30" value={area} onChange={(e) => setArea(e.target.value)} />
      </label>
      <label>Formato das peças
        <select name="formato" value={faixa} onChange={(e) => setFaixa(e.target.value)}>
          {faixasArgamassa.map(({ id, rotulo }) => <option key={id} value={id}>{rotulo}</option>)}
        </select>
      </label>
    </div>
    <p className="calc-note">Rendimento estimado de {formatarNumero(rendimento)} m² por pacote.</p>
    <output className="calc-result mono" aria-live="polite">{resultado}</output>
    <button type="submit" className="button button-outline" disabled={!valida || excedeu}>Adicionar tudo à lista <Icon name="plus" /></button>
  </form>;
}

export function Calculadoras({ adicionar }) {
  return <section className="calculators section-dark" id="calculadoras" aria-labelledby="titulo-calculos">
    <div className="shell">
      <TituloSecao id="titulo-calculos" legenda="Planeje as quantidades"
        descricao="Informe as medidas da sua obra e leve a estimativa de piso, tinta ou argamassa para o orçamento.">Faça as contas</TituloSecao>
      <div className="calc-grid">
        <article className="calc-card" id="calculo-piso">
          <header><Icon name="grid" /><div><h3>Quantas caixas de piso?</h3><p>Cercamp Branco 4600 <span className="mono">46 × 46 cm</span></p></div></header>
          <FormCalculo tipo="piso" adicionar={adicionar} />
          <p className="calc-source">Área por caixa conforme o <a href="https://maxmatexpress.com.br/acerto?product_id=46115" target="_blank" rel="noopener">cadastro do Cercamp 4600</a>.</p>
        </article>
        <article className="calc-card" id="calculo-tinta">
          <header><Icon name="ruler" /><div><h3>Quanta tinta usar?</h3><p>Verbras Vertex Fosco <span className="mono">15 L</span></p></div></header>
          <FormCalculo tipo="tinta" adicionar={adicionar} />
          <p className="calc-source">Estimativa pela ficha do fabricante. Confirmamos no atendimento. <a href="https://verbrascorp.com.br/home/produtos/vertex-acrilico-fosco/" target="_blank" rel="noopener">Ficha Verbras</a></p>
        </article>
        <article className="calc-card" id="calculo-argamassa">
          <header><Icon name="grid" /><div><h3>Quanta argamassa usar?</h3><p>{argamassa.nome}</p></div></header>
          <FormArgamassa adicionar={adicionar} />
        </article>
      </div>
    </div>
  </section>;
}
