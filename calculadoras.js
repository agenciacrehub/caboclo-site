'use strict';

(() => {
  const site = window.Caboclo;
  if (!site) return;
  const pt = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
  const inteiroAcima = (valor) => Math.max(1, Math.ceil(valor - Number.EPSILON * Math.max(valor, 1) * 4));
  const produtoPiso = produtos.find(({ id }) => id === 'piso');
  const produtoTinta = produtos.find(({ id }) => id === 'vertex');

  function ativar(tipo, produto, configurar, calcular) {
    const form = document.querySelector(`#form-${tipo}`);
    const resultado = form.querySelector('output');
    const adicionar = form.querySelector('button[type="submit"]');
    const pendente = configurar(form.elements);
    let atual = null;
    let ultimo = '';

    function atualizar() {
      atual = null;
      const area = form.elements.area.valueAsNumber;
      const medida = Number.isFinite(area) && area > 0 ? calcular(form.elements, area) : null;
      if (!medida && pendente) resultado.textContent = pendente;
      else if (!medida) resultado.textContent = 'Informe valores válidos para calcular.';
      else if (medida.quantidade > 999) resultado.textContent = `${medida.texto} · Para esse volume, fale com a equipe pelo WhatsApp.`;
      else if (form.checkValidity()) {
        atual = medida;
        resultado.textContent = medida.texto;
      } else resultado.textContent = 'Confira os valores informados.';
      adicionar.disabled = !atual;
    }

    function registrar() {
      const chave = atual?.texto;
      if (chave && chave !== ultimo) {
        ultimo = chave;
        site.evento('calc_use', { tipo });
      }
    }

    form.addEventListener('input', atualizar);
    form.addEventListener('change', registrar);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!atual) return;
      registrar();
      site.adicionar(produto.id, atual.quantidade, `calculadora-${tipo}`, adicionar);
    });
    form.hidden = false;
    form.parentElement.querySelector('.calc-fallback').hidden = true;
    if (pendente) resultado.textContent = pendente;
  }

  ativar('piso', produtoPiso, (campos) => {
    if (!produtoPiso.caixaM2) return '[DADO PENDENTE: metragem por caixa. Informe a metragem indicada na embalagem.]';
    campos.embalagem.value = produtoPiso.caixaM2;
    campos.embalagem.readOnly = true;
    return '';
  }, (campos, area) => {
    const perda = Number(campos.perda.value);
    const metragem = campos.embalagem.valueAsNumber;
    if (!Number.isFinite(metragem) || metragem <= 0) return null;
    const total = area * (1 + perda / 100);
    const quantidade = inteiroAcima(total / metragem);
    return { quantidade, texto: `${pt.format(total)} m² com perda de ${perda}% · ${quantidade} ${quantidade === 1 ? 'caixa' : 'caixas'}` };
  });

  ativar('tinta', produtoTinta, (campos) => {
    if (!produtoTinta.areaFinalizada || !produtoTinta.volumeL || !produtoTinta.demaosReferencia) {
      return '[DADO PENDENTE: rendimento da tinta. Use o rendimento por demão da ficha do fabricante.]';
    }
    campos.rendimento.value = produtoTinta.areaFinalizada * produtoTinta.demaosReferencia / produtoTinta.volumeL;
    return '';
  }, (campos, area) => {
    const rendimento = campos.rendimento.valueAsNumber;
    const litrosBalde = produtoTinta.volumeL;
    if (!Number.isFinite(rendimento) || rendimento <= 0 || !litrosBalde) return null;
    const liquido = area * Number(campos.demaos.value) / rendimento;
    const quantidade = inteiroAcima(liquido / litrosBalde);
    return { quantidade, texto: `${pt.format(liquido)} L estimados · ${quantidade} ${quantidade === 1 ? 'balde' : 'baldes'} de ${litrosBalde} L` };
  });
})();
