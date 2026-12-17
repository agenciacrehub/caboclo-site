import { configuracao, promocoes } from '../data.js';
import { imagem } from '../site.js';
import { Icon } from './Icons.jsx';
import { BotaoAdicionar } from './Lista.jsx';
import { evento } from './Privacy.jsx';
import { TituloSecao, WhatsAppLink } from './Shared.jsx';

export function Ofertas({ adicionar }) {
  const publicadas = promocoes.filter(({ publicar }) => publicar);
  if (!publicadas.length) return null;

  return <section id="promocoes" className="campaigns section-light" aria-labelledby="titulo-promocoes">
    <div className="shell">
      <TituloSecao id="titulo-promocoes" descricao="Valores das artes promocionais em Pix ou espécie. Confirme a vigência pelo WhatsApp.">Ofertas em destaque</TituloSecao>
      <div className="campaign-grid">
        {publicadas.map(({ produto, titulo, texto, preco, imagem: arquivo, alt }) => <article key={titulo + texto} className="campaign-card">
          {arquivo && <img className="campaign-art" src={imagem(arquivo)} alt={alt ?? ''} width="640" height="800" loading="lazy" />}
          <div className="campaign-content">
            <h3>{titulo}</h3><p>{texto}</p>
            {preco && <p className="campaign-price mono">R$ {preco}</p>}
            <div className="campaign-actions">
              {produto && <BotaoAdicionar id={produto} classe="button button-ink campaign-add" origem="ofertas"
                adicionar={adicionar} rotulo={`Adicionar à lista a oferta de ${titulo}`}>Adicionar à lista</BotaoAdicionar>}
              <WhatsAppLink className="text-link" origem="promocao" aria-label={`Consultar oferta de ${titulo}`}
                mensagem={`Olá! Vi a oferta de ${titulo} no site da Caboclo. Podem confirmar a vigência e as condições?`}
                onClick={() => evento('whatsapp_open', { origem: 'promocao' })}>Consultar oferta <Icon name="up" /></WhatsAppLink>
            </div>
          </div>
        </article>)}
      </div>
    </div>
  </section>;
}

export function Entrega({ abrirLista }) {
  return <section className="delivery section-light" id="entrega" aria-labelledby="titulo-entrega">
    <div className="shell delivery-inner">
      <div className="delivery-copy">
        <p className="kicker"><span /> Entrega</p>
        <h2 id="titulo-entrega">Da loja direto<br /> para a obra<span className="dot">.</span></h2>
        <p>Nossa frota atende Parnaíba e cidades do Piauí, Ceará e Maranhão. Informe a localização da obra no orçamento para conversar com a equipe sobre a entrega.</p>
        <ul className="state-list" aria-label="Estados atendidos">
          <li><b>PI</b> Piauí</li><li><b>CE</b> Ceará</li><li><b>MA</b> Maranhão</li>
        </ul>
        <ol className="delivery-timeline" aria-label="Etapas da entrega">
          <li>Pedido</li><li>Separação</li><li>Rota</li><li>Na obra</li>
        </ol>
        <a className="button button-ink" href="#orcamento" onClick={(e) => abrirLista(e, 'entrega')}>Montar lista para entrega <Icon name="arrow" /></a>
      </div>
      <figure className="delivery-visual">
        <img src={imagem('frota.webp')} alt="Motorista no caminhão verde da Caboclo Construções" loading="lazy" width="540" height="700" />
        <figcaption><Icon name="truck" /> Frota Caboclo Construções</figcaption>
      </figure>
    </div>
  </section>;
}

export function Sobre({ abrirLista }) {
  const { nota, total } = configuracao.avaliacoes;
  return <>
    <section className="professionals section-light" id="profissionais" aria-labelledby="titulo-profissionais">
      <div className="shell service-panel">
        <p className="kicker"><span /> Atendimento profissional</p>
        <h2 id="titulo-profissionais">Para construtores e engenheiros<span className="dot">.</span></h2>
        <p>Organize os materiais por etapa e compartilhe a lista com a equipe da obra. A Caboclo recebe o pedido de orçamento pelo WhatsApp.</p>
        <a className="button button-ink" href="#orcamento" onClick={(e) => abrirLista(e, 'profissional')}>Montar lista da obra <Icon name="arrow" /></a>
      </div>
    </section>
    <section className="about section-light" id="sobre" aria-labelledby="titulo-sobre">
      <div className="shell about-inner">
        <figure className="about-photo">
          <img src={imagem('parnaiba-vista-aerea.png')} alt="Vista aérea de Parnaíba com a fachada da Caboclo Construções em primeiro plano" width="500" height="500" loading="lazy" />
          <figcaption>Caboclo Construções <span>Parnaíba, PI</span></figcaption>
        </figure>
        <div className="about-copy">
          <p className="kicker"><span /> Nossa história</p>
          <h2 id="titulo-sobre">Construindo Parnaíba desde <em>{configuracao.anoFundacao}</em><span className="dot">.</span></h2>
          <p>A Caboclo cresceu junto com a cidade. Hoje, nossa equipe atende em três lojas e leva materiais da base ao acabamento até a sua obra.</p>
          <a className="button button-ink" href="https://www.instagram.com/construcoes.caboclo/" target="_blank" rel="noopener">
            <Icon name="instagram" /> Siga a Caboclo <Icon name="up" />
          </a>
        </div>
      </div>
    </section>
    <section className="proof section-light" aria-labelledby="titulo-provas">
      <div className="shell">
        <h2 id="titulo-provas">Avaliações de clientes<span className="dot">.</span></h2>
        <div className="rating-summary">
          <p className="rating-number mono">{nota}<span> / 5</span></p>
          <div>
            <p className="rating-stars" style={{ '--rating-fill': `${Number(nota.replace(',', '.')) * 20}%` }} aria-hidden="true">★★★★★</p>
            <p>{total} avaliações no Google</p>
          </div>
        </div>
        <div className="review-grid">
          {configuracao.depoimentos.map(({ nome, texto, url }) => <figure className="review-card" key={url}>
            <blockquote><p>{texto}</p></blockquote>
            <figcaption><a href={url} target="_blank" rel="noopener" aria-label={`${nome} · perfil de avaliações no Google`}>{nome} <Icon name="up" /></a><span>Google Maps</span></figcaption>
          </figure>)}
        </div>
        <div className="catalog-brands">
          <h3>Marcas no catálogo</h3>
          <ul className="brand-row">
            {configuracao.marcas.map(({ nome, foto }) => <li key={nome}><img src={imagem(foto)} alt={nome} width="145" height="56" loading="lazy" /></li>)}
          </ul>
        </div>
      </div>
    </section>
  </>;
}
