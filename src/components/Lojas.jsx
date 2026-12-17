import { useState } from 'react';
import { lojas } from '../data.js';
import { imagem, lojaAberta, rotaLoja, telefoneLoja } from '../site.js';
import { Icon } from './Icons.jsx';
import { evento } from './Privacy.jsx';
import { TituloSecao, WhatsAppLink } from './Shared.jsx';

export function Lojas({ preferencia, agora }) {
  const [unidade, setUnidade] = useState('matriz');
  const [mapaAvulso, setMapaAvulso] = useState(false);
  const loja = lojas.find(({ id }) => id === unidade);
  const aberta = lojaAberta(loja, agora);
  const rota = rotaLoja(loja);
  const origem = `loja-${loja.id}`;
  const mapaPermitido = preferencia === 'opcionais' || mapaAvulso;

  function registrarRota() {
    evento('store_route_click', { unidade: loja.id });
  }

  return <section className="stores section-dark" id="lojas" aria-labelledby="titulo-lojas">
    <div className="shell">
      <TituloSecao id="titulo-lojas" legenda="Nossas lojas"
        descricao="Escolha sua unidade em Parnaíba para ver horários, traçar a rota ou falar direto com a loja.">Perto de você</TituloSecao>
      <div className="map-controls" role="group" aria-label="Selecionar unidade">
        {lojas.map(({ id, nome }) => <button key={id} className="button button-outline" type="button"
          aria-pressed={unidade === id} aria-controls="painel-loja" onClick={() => setUnidade(id)}>{nome}</button>)}
      </div>
      <div className="store-panel" id="painel-loja">
        <article className="store-card" aria-labelledby="nome-unidade">
          <a className="store-photo" href={rota} target="_blank" rel="noopener" onClick={registrarRota}
            aria-label={`${loja.bairro}, como chegar à unidade ${loja.nome}`}>
            <img src={imagem(loja.foto)} alt="" width="520" height="270" loading="lazy" style={{ objectPosition: loja.enquadramento }} />
            <span>{loja.bairro}</span>
          </a>
          <div className="store-info">
            <h3 id="nome-unidade">{loja.nome}</h3>
            <p className="store-status mono" data-aberta={aberta}>{aberta ? 'Aberto agora' : 'Fechado agora'}</p>
            <p><Icon name="pin" /> {loja.endereco}</p>
            <p><Icon name="clock" /> {loja.horario}</p>
            <p><Icon name="phone" /> <a href={telefoneLoja(loja)}>{loja.textoFixo ?? loja.textoWhatsApp}</a></p>
            <p className="store-note">{loja.detalhe}</p>
            <div className="store-actions">
              <WhatsAppLink className="button button-outline" numero={loja.whatsapp} origem={origem}
                mensagem={`Olá! Vim pelo site e quero falar com a unidade ${loja.nome}.`}
                onClick={() => evento('whatsapp_open', { origem, unidade: loja.id })}><Icon name="chat" /> WhatsApp</WhatsAppLink>
              <a className="button button-outline" href={rota} target="_blank" rel="noopener" onClick={registrarRota}>Como chegar <Icon name="up" /></a>
            </div>
          </div>
        </article>
        <div className="stores-map">
          {mapaPermitido
            ? <iframe key={loja.id} loading="lazy" title={`Mapa da unidade ${loja.nome}`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(loja.mapa)}&output=embed`}
                referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
            : <div className="map-placeholder">
                <Icon name="pin" />
                <h3>{loja.nome} no mapa</h3>
                <button type="button" className="button button-ink" onClick={() => setMapaAvulso(true)}>Carregar mapa do Google</button>
              </div>}
        </div>
      </div>
    </div>
  </section>;
}
