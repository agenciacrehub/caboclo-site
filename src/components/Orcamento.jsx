import { useEffect, useRef, useState } from 'react';
import { configuracao, lojas } from '../data.js';
import { copiarTexto, lojaAberta, porLoja, telefoneLoja, textoLista } from '../site.js';
import { Icon } from './Icons.jsx';
import { ItensLista } from './Lista.jsx';
import { evento } from './Privacy.jsx';
import { WhatsAppLink } from './Shared.jsx';

const dataMensagem = new Intl.DateTimeFormat('pt-BR', {
  timeZone: configuracao.fuso, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
const etapas = ['Lista', 'Entrega', 'Contato'];

export function Orcamento({ secao, pedido, lista, alterar, avisar, agora }) {
  const [passo, setPasso] = useState(1);
  const [materiais, setMateriais] = useState('');
  const [recebimento, setRecebimento] = useState('entrega');
  const [unidade, setUnidade] = useState('matriz');
  const [local, setLocal] = useState('');
  const [nome, setNome] = useState('');
  const [instante, setInstante] = useState(null);
  const titulo = useRef(null);
  const formulario = useRef(null);
  const campoMateriais = useRef(null);
  const campoLocal = useRef(null);
  const loja = porLoja.get(unidade);
  const retirada = recebimento === 'retirada';
  const origem = pedido?.origem ?? 'formulario';

  function irPara(proximo) {
    if (proximo === 3) setInstante(new Date());
    setPasso(proximo);
    evento('quote_step', { etapa: proximo, origem });
    titulo.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!pedido) return;
    setPasso(1);
    evento('quote_step', { etapa: 1, origem: pedido.origem });
    titulo.current?.focus({ preventScroll: true });
    secao.current?.scrollIntoView({ block: 'start' });
  }, [pedido, secao]);

  function avancar(e) {
    e.preventDefault();
    if (passo === 3) return;
    if (passo === 1) {
      campoMateriais.current.setCustomValidity(lista.size || materiais.trim() ? '' : 'Informe ao menos um material para continuar.');
      if (!campoMateriais.current.reportValidity()) return;
    } else if (!retirada) {
      campoLocal.current.setCustomValidity(local.trim() ? '' : 'Informe a cidade e o bairro da obra.');
      if (!campoLocal.current.reportValidity()) return;
    }
    irPara(passo + 1);
  }

  const mensagem = passo === 3 ? [
    'Olá, Caboclo! Quero um orçamento.',
    nome.trim() && `Nome: ${nome.trim()}`,
    `Receber: ${retirada ? 'Retirar na loja ' + loja.nome : 'Entrega na obra'}`,
    !retirada && local.trim() && `Local: ${local.trim()}`,
    'Lista:',
    textoLista(lista),
    materiais.trim() && `- ${materiais.trim()}`,
    `Enviado pelo site em ${dataMensagem.format(instante)}`,
  ].filter(Boolean).join('\n') : '';

  async function copiarMensagem() {
    avisar(await copiarTexto(mensagem, formulario.current) ? 'Mensagem copiada.' : 'Selecione o texto do resumo para copiar.');
  }

  return <section ref={secao} className="quote section-dark" id="orcamento" aria-labelledby="titulo-orcamento">
    <div className="shell quote-inner">
      <div className="quote-copy">
        <p className="kicker"><span /> Orçamento</p>
        <h2 id="titulo-orcamento">Sua lista.<br /> Nossa equipe<span className="dot">.</span></h2>
        <p>Reúna os materiais de que precisa e envie sua lista à equipe da Caboclo pelo WhatsApp.</p>
        <a className="text-link" href="#catalogo">Voltar ao catálogo <Icon name="up" /></a>
      </div>
      <form ref={formulario} className="quote-form" noValidate onSubmit={avancar}>
        <div className="quote-top">
          <h3 ref={titulo} tabIndex={-1}>Monte seu orçamento</h3><span className="mono" aria-live="polite">{passo} / 3</span>
        </div>
        <ol className="quote-steps" aria-label="Etapas do orçamento">
          {etapas.map((etapa, indice) => <li key={etapa} aria-current={passo === indice + 1 ? 'step' : undefined}>{etapa}</li>)}
        </ol>
        <fieldset hidden={passo !== 1}>
          <legend>Materiais</legend>
          <ItensLista lista={lista} alterar={alterar} focoVazio={campoMateriais} />
          {!lista.size && <div className="empty-intents"><a href="#catalogo">Ver catálogo</a><a href="#calculo-piso">Calcular piso</a><a href="#calculo-tinta">Calcular tinta</a></div>}
          <label htmlFor="materiais">Algo mais?</label>
          <textarea ref={campoMateriais} id="materiais" name="materiais" rows="3" maxLength="1200"
            placeholder="Ex. 20 sacos de cimento, 40 m² de piso" value={materiais}
            onChange={(e) => { e.target.setCustomValidity(''); setMateriais(e.target.value); }} />
        </fieldset>
        <fieldset hidden={passo !== 2}>
          <legend>Como prefere receber?</legend>
          <div className="form-row">
            <div><label htmlFor="recebimento">Recebimento</label><select id="recebimento" value={recebimento}
              onChange={(e) => setRecebimento(e.target.value)}>
              <option value="entrega">Entrega na obra</option><option value="retirada">Retirada na loja</option>
            </select></div>
            <div><label htmlFor="unidade">Unidade de atendimento</label><select id="unidade" value={unidade}
              onChange={(e) => setUnidade(e.target.value)}>
              {lojas.map(({ id, nome: lojaNome }) => <option key={id} value={id}>{lojaNome}</option>)}
            </select></div>
          </div>
          {!retirada && <div><label htmlFor="local">Cidade e bairro da obra</label><input ref={campoLocal} id="local" name="local" maxLength="120"
            placeholder="Ex. Parnaíba, São José" required value={local}
            onChange={(e) => { e.target.setCustomValidity(''); setLocal(e.target.value); }} /></div>}
          {retirada && <p className="form-caption">{loja.nome} · {lojaAberta(loja, agora) ? 'aberto agora' : 'fechado agora'} pelo horário habitual.</p>}
        </fieldset>
        <fieldset hidden={passo !== 3}>
          <legend>Revise sua mensagem</legend>
          <label htmlFor="nome">Nome <small>(opcional)</small></label>
          <input id="nome" name="nome" autoComplete="name" maxLength="80" placeholder="Como podemos chamar você?"
            value={nome} onChange={(e) => setNome(e.target.value)} />
          <pre className="message-preview" aria-label="Resumo da mensagem">{mensagem}</pre>
          <WhatsAppLink className="button button-accent quote-submit" numero={loja.whatsapp}
            mensagem={mensagem} origem={origem} onClick={() => evento('whatsapp_open', { origem, unidade })}>
            <Icon name="chat" /> Abrir no WhatsApp <Icon name="up" />
          </WhatsAppLink>
          <div className="quote-alternatives">
            <button type="button" className="button button-outline" onClick={copiarMensagem}><Icon name="copy" /> Copiar mensagem</button>
            <a className="button button-outline" href={telefoneLoja(loja)}>Ligar</a>
          </div>
          <p className="form-caption">Você confere a mensagem no WhatsApp antes de enviar. <a href="/privacidade/">Privacidade</a></p>
        </fieldset>
        <div className="quote-navigation">
          {passo > 1 && <button type="button" className="button button-outline" onClick={() => irPara(passo - 1)}>Voltar</button>}
          {passo < 3 && <button type="submit" className="button button-accent">Continuar <Icon name="arrow" /></button>}
        </div>
      </form>
      <WhatsAppLink className="print-only">Peça um orçamento pelo WhatsApp · (86) 99522-4254</WhatsAppLink>
    </div>
  </section>;
}
