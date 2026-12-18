import { useEffect, useRef, useState } from 'react';
import { configuracao } from '../data.js';
import { Brand, WhatsAppLink } from './Shared.jsx';
import { Icon } from './Icons.jsx';

const cookie = 'caboclo-preferencias-v1';
const idMedicao = configuracao.analyticsId.trim();
const temMedicao = /^G-[A-Z0-9]+$/.test(idMedicao);
let medicaoAtiva = false;
let medicaoIniciada = false;

function gtag() {
  (window.dataLayer ??= []).push(arguments);
}

function atualizarMedicao(permitida) {
  if (!temMedicao) return;
  window[`ga-disable-${idMedicao}`] = !permitida;
  medicaoAtiva = permitida;
  if (!permitida && !medicaoIniciada) return;

  gtag('consent', 'update', {
    analytics_storage: permitida ? 'granted' : 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  if (medicaoIniciada) return;

  medicaoIniciada = true;
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${idMedicao}`;
  document.head.append(script);
  gtag('js', new Date());
  gtag('config', idMedicao, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
}

export function evento(nome, parametros) {
  if (medicaoAtiva) gtag('event', nome, parametros);
}

function lerPreferencia() {
  const valor = document.cookie.split('; ').find((linha) => linha.startsWith(`${cookie}=`))?.split('=')[1];
  return ['essenciais', 'opcionais'].includes(valor) ? valor : null;
}

export function usePreferencias() {
  const [preferencia, setPreferencia] = useState(lerPreferencia);

  useEffect(() => atualizarMedicao(preferencia === 'opcionais'), [preferencia]);

  function salvar(valor) {
    const seguro = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${cookie}=${valor}; Path=/; Max-Age=15552000; SameSite=Lax${seguro}`;
    setPreferencia(valor);
  }

  return { preferencia, salvar };
}

export function AvisoCookies({ preferencia, salvar, obrigatorio = false, aberto = false, fechar }) {
  const dialogo = useRef(null);
  const titulo = useRef(null);
  const precisaEscolher = obrigatorio && !preferencia;
  const exibir = precisaEscolher || aberto;

  useEffect(() => {
    const elemento = dialogo.current;
    if (exibir && !elemento.open) {
      elemento.showModal();
      titulo.current.focus();
    }
    if (!exibir && elemento.open) elemento.close();
  }, [exibir]);

  function confirmar(valor) {
    salvar(valor);
    fechar?.();
  }

  return (
    <dialog ref={dialogo} id="preferencias-cookies" className="cookie-popout"
      aria-labelledby="cookies-titulo" aria-describedby="cookies-descricao"
      onCancel={(e) => { if (precisaEscolher) e.preventDefault(); }}
      onClose={fechar}>
      <header>
        <h2 id="cookies-titulo" ref={titulo} tabIndex={-1}>Privacidade e cookies</h2>
        {!precisaEscolher && <button type="button" className="icon-button" aria-label="Fechar preferências" onClick={fechar}><Icon name="close" /></button>}
      </header>
      <p id="cookies-descricao">
        Usamos armazenamento no navegador para manter sua lista e lembrar sua confirmação. A seção de lojas exibe mapas do Google automaticamente.
        {temMedicao && ' Com sua autorização, também medimos o uso do catálogo.'}
      </p>
      <a className="text-link" href="/privacidade/">Leia nossa política de privacidade <Icon name="up" /></a>
      <div className="cookie-actions">
        <button type="button" className={`button ${temMedicao ? 'button-ink' : 'button-primary'}`} onClick={() => confirmar('essenciais')}>
          {temMedicao ? 'Continuar sem medição' : 'Entendi, continuar'}
        </button>
        {temMedicao && <button type="button" className="button button-primary" onClick={() => confirmar('opcionais')}>Permitir medição</button>}
      </div>
    </dialog>
  );
}

export function PaginaPrivacidade({ consentimento }) {
  const [aberto, setAberto] = useState(false);

  return (
    <>
      <header className="category-page-header">
        <div className="shell"><Brand href="/" /><a href="/">Voltar ao site</a></div>
      </header>
      <main className="shell privacy-page">
        <h1>Privacidade e cookies<span className="dot">.</span></h1>
        <section aria-labelledby="privacidade-orcamento">
          <h2 id="privacidade-orcamento">Sua lista de orçamento</h2>
          <p>A lista de produtos e suas quantidades ficam armazenadas neste navegador. O nome e o local da obra são usados para montar a mensagem de orçamento e ficam na página enquanto ela estiver aberta. Você pode revisar a mensagem no WhatsApp antes de enviar.</p>
        </section>
        <section aria-labelledby="privacidade-cookies">
          <h2 id="privacidade-cookies">Cookies e preferências</h2>
          <p>Um cookie guarda sua confirmação por até 180 dias. {temMedicao && 'Você pode alterar a preferência de medição a qualquer momento.'}</p>
          <button type="button" className="button button-ink" onClick={() => setAberto(true)}>Preferências de cookies</button>
        </section>
        <section aria-labelledby="privacidade-servicos">
          <h2 id="privacidade-servicos">Mapas e serviços externos</h2>
          <p>O mapa do Google carrega automaticamente quando você se aproxima da seção de lojas. Por ser um serviço externo, o Google pode usar seus próprios cookies, de acordo com as configurações do navegador. Os links de rota, WhatsApp e Instagram abrem serviços externos.</p>
          {temMedicao && <p>A medição de uso é ativada quando você permite a medição. Somente interações do site são medidas, como adicionar um produto à lista ou abrir o WhatsApp.</p>}
        </section>
        <section aria-labelledby="privacidade-contato">
          <h2 id="privacidade-contato">Contato</h2>
          <WhatsAppLink className="text-link">Fale com a Caboclo no WhatsApp <Icon name="up" /></WhatsAppLink>
        </section>
      </main>
      <AvisoCookies {...consentimento} aberto={aberto} fechar={() => setAberto(false)} />
    </>
  );
}
