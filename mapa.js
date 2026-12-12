'use strict';

(() => {
  const localizacoes = lojas.filter(({ coordenadas }) =>
    Array.isArray(coordenadas) && coordenadas.length === 2 && coordenadas.every(Number.isFinite)
    && Math.abs(coordenadas[0]) < 85 && Math.abs(coordenadas[1]) <= 180
  );
  if (localizacoes.length !== lojas.length || !/^https?:$/.test(location.protocol) || !window.Caboclo) return;

  const abrir = document.querySelector('#mapa-conjunto');
  const caixa = document.querySelector('#mapa-unidade');
  const controles = [...document.querySelectorAll('.map-controls button')];
  const margem = 52;
  const lado = 256;
  abrir.hidden = false;
  document.querySelector('#mapa-pendente').hidden = true;

  function projetar([latitude, longitude], zoom) {
    const tamanho = lado * 2 ** zoom;
    const seno = Math.sin(latitude * Math.PI / 180);
    return [(longitude + 180) / 360 * tamanho, (0.5 - Math.log((1 + seno) / (1 - seno)) / (4 * Math.PI)) * tamanho];
  }

  function renderizar(mapa) {
    const { clientWidth: largura, clientHeight: altura } = mapa;
    if (!largura || !altura) return;
    let zoom = 16;
    let pontos;
    let xs;
    let ys;
    do {
      pontos = localizacoes.map((loja) => projetar(loja.coordenadas, zoom));
      xs = pontos.map(([x]) => x);
      ys = pontos.map(([, y]) => y);
      if (Math.max(...xs) - Math.min(...xs) <= largura - margem && Math.max(...ys) - Math.min(...ys) <= altura - margem) break;
      zoom--;
    } while (zoom >= 0);
    if (zoom < 0) return;

    const esquerda = (Math.max(...xs) + Math.min(...xs) - largura) / 2;
    const topo = (Math.max(...ys) + Math.min(...ys) - altura) / 2;
    const minX = Math.max(0, Math.floor(esquerda / lado));
    const minY = Math.max(0, Math.floor(topo / lado));
    const maxX = Math.min(2 ** zoom - 1, Math.floor((esquerda + largura) / lado));
    const maxY = Math.min(2 ** zoom - 1, Math.floor((topo + altura) / lado));
    const frag = document.createDocumentFragment();
    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        const foto = new Image(lado, lado);
        foto.className = 'osm-tile';
        foto.alt = '';
        foto.referrerPolicy = 'strict-origin-when-cross-origin';
        foto.style.left = `${x * lado - esquerda}px`;
        foto.style.top = `${y * lado - topo}px`;
        foto.src = configuracao.mosaicoMapa.replace('{z}', zoom).replace('{x}', x).replace('{y}', y);
        frag.append(foto);
      }
    }
    for (const [i, loja] of localizacoes.entries()) {
      const [x, y] = pontos[i];
      const pin = document.createElement('a');
      pin.className = 'osm-pin';
      pin.textContent = String(i + 1);
      pin.setAttribute('aria-label', `Traçar rota até ${loja.nome}`);
      pin.title = loja.nome;
      pin.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(loja.mapa)}`;
      pin.target = '_blank';
      pin.rel = 'noopener';
      pin.style.left = `${x - esquerda}px`;
      pin.style.top = `${y - topo}px`;
      pin.addEventListener('click', () => window.Caboclo.evento('store_route_click', { unidade: loja.id }));
      frag.append(pin);
    }
    const credito = document.createElement('a');
    credito.className = 'osm-attribution';
    credito.href = 'https://www.openstreetmap.org/copyright';
    credito.target = '_blank';
    credito.rel = 'noopener';
    credito.textContent = '© OpenStreetMap';
    frag.append(credito);
    mapa.replaceChildren(frag);
  }

  let redimensionar;
  abrir.addEventListener('click', () => {
    if (caixa.querySelector('.osm-map')) return;
    for (const botao of controles) botao.setAttribute('aria-pressed', String(botao === abrir));
    const mapa = document.createElement('div');
    mapa.className = 'osm-map';
    mapa.setAttribute('role', 'group');
    mapa.setAttribute('aria-label', 'Mapa das lojas da Caboclo em Parnaíba');
    caixa.replaceChildren(mapa);
    redimensionar?.disconnect();
    if ('ResizeObserver' in window) {
      redimensionar = new ResizeObserver(() => {
        if (!mapa.isConnected) redimensionar.disconnect();
        else renderizar(mapa);
      });
      redimensionar.observe(mapa);
    } else renderizar(mapa);
  });
})();
