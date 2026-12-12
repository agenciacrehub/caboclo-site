'use strict';

const categorias = [
  { id: 'basicos', nome: 'Básicos da obra', resumo: 'Cimentos, areia, tijolos e treliças', descricao: 'Materiais para a base e a estrutura da obra, da areia às treliças.', foto: 'cat-basico.webp' },
  { id: 'pisos', nome: 'Pisos e revestimentos', resumo: 'Cerâmicas e porcelanatos', descricao: 'Pisos, porcelanatos e revestimentos para os ambientes da sua casa.', foto: 'cat-pisos.webp' },
  { id: 'tintas', nome: 'Tintas', resumo: 'Tintas e massas para pintura', descricao: 'Tintas para ambientes internos e externos e massa corrida para preparar as superfícies.', foto: 'cat-tintas.webp' },
  { id: 'ferramentas', nome: 'Ferragens e ferramentas', resumo: 'Fixação e ferramentas', descricao: 'Ferragens, fixação e ferramentas para a obra e para os serviços de casa.', foto: 'cat-ferramentas.webp' },
  { id: 'loucas', nome: 'Louças e metais', resumo: 'Cubas, bacias e torneiras', descricao: 'Louças e metais para banheiros, cozinhas e áreas de serviço.', foto: 'material-loucas.webp' },
  { id: 'instalacoes', nome: 'Hidráulica e elétrica', resumo: 'Tubos, conexões e eletrodutos', descricao: 'Tubos, conexões, caixas-d’água e material elétrico para instalações.', foto: 'cat-hidraulica.webp' },
  { id: 'argamassas', nome: 'Argamassas e impermeabilizantes', resumo: 'Assentamento e proteção', descricao: 'Argamassas, rejuntes e impermeabilizantes para assentar e proteger.', foto: 'cat-argamassas.webp' }
];

const produtos = [
  { id: 'cimento-poty', categoria: 'basicos', nome: 'Cimento Poty', foto: 'material-cimento-poty.webp', detalhe: 'Cimento para a base da obra.', unidade: ['saco', 'sacos'], specs: ['Cimento ensacado'] },
  { id: 'cimento-mizu', categoria: 'basicos', nome: 'Cimento Mizu', detalhe: 'Cimento para a base da obra.', unidade: ['saco', 'sacos'], specs: ['Cimento ensacado'] },
  { id: 'cimento-apodi', categoria: 'basicos', nome: 'Cimento Apodi', detalhe: 'Cimento para a base da obra.', unidade: ['saco', 'sacos'], specs: ['Cimento ensacado'] },
  { id: 'areia', categoria: 'basicos', nome: 'Areia para construção', foto: 'material-areia.webp', detalhe: 'Informe o volume e o uso na lista de orçamento.', unidade: ['m³', 'm³'], specs: ['Agregado'] },
  { id: 'impermeabilizante', categoria: 'argamassas', nome: 'Impermeabilizante Vedacit', foto: 'material-impermeabilizante.webp', detalhe: 'Aditivo impermeabilizante.', unidade: ['un.', 'un.'], specs: ['Aditivo impermeabilizante'] },
  { id: 'trelica', categoria: 'basicos', nome: 'Treliça nervurada', foto: 'material-trelica.webp', detalhe: 'Informe o modelo e o comprimento desejados.', unidade: ['un.', 'un.'], specs: ['Aço para estrutura'] },
  { id: 'tijolos', categoria: 'basicos', nome: 'Tijolo cerâmico', foto: 'material-tijolos.webp', detalhe: 'Informe o formato e a quantidade desejados.', unidade: ['un.', 'un.'], specs: ['Alvenaria'] },
  { id: 'tubos-conexoes', categoria: 'instalacoes', nome: 'Tubos e conexões', foto: 'material-tubos-conexoes.webp', detalhe: 'Informe os tipos e os diâmetros de que precisa.', unidade: ['un.', 'un.'], specs: ['Hidráulica'] },
  { id: 'eletroduto', categoria: 'instalacoes', nome: 'Eletroduto corrugado', foto: 'material-eletroduto.webp', detalhe: 'Informe o diâmetro e a metragem desejados.', unidade: ['rolo', 'rolos'], specs: ['Instalação elétrica'] },
  { id: 'verbras-standard', categoria: 'tintas', nome: 'Tinta Verbras Standard Fosco', foto: 'material-tinta-verbras-standard.webp', detalhe: 'Informe a cor e a embalagem desejadas.', unidade: ['un.', 'un.'], specs: ['Fosco'] },
  { id: 'argamassa-kolamassa', categoria: 'argamassas', nome: 'Argamassa Kolamassa', foto: 'material-argamassa-kolamassa.webp', detalhe: 'Informe o revestimento e o local de aplicação.', unidade: ['saco', 'sacos'], specs: ['Assentamento'] },
  { id: 'massa-corrida', categoria: 'tintas', nome: 'Massa corrida Verbras', foto: 'material-massa-corrida.webp', detalhe: 'Massa corrida para preparar superfícies internas.', unidade: ['un.', 'un.'], specs: ['Preparo de superfície', 'Uso interno'] },
  { id: 'cimento', categoria: 'basicos', nome: 'Cimento Nacional', foto: 'cimento-nacional.webp', detalhe: 'Cimento para a base da obra.', unidade: ['saco', 'sacos'], specs: ['Cimento ensacado'] },
  { id: 'piso', categoria: 'pisos', nome: 'Piso cerâmico Cerbras Ipanema Cinza HD', foto: 'ceramica-cerbras.webp', detalhe: 'Peça de 46 × 46 cm.', unidade: ['caixa', 'caixas'], specs: ['46 × 46 cm', '2,3 m²/caixa', '11 peças/caixa'], caixaM2: 2.3 },
  { id: 'vertex', categoria: 'tintas', nome: 'Tinta Verbras Vertex Fosco', nomeOrcamento: 'Tinta Verbras Vertex Fosco 15 L', foto: 'balde.webp', detalhe: 'Embalagem de 15 L.', unidade: ['balde', 'baldes'], specs: ['15 L', 'Fosco', 'Uso interno'], volumeL: 15, areaFinalizada: 75, demaosReferencia: 3 },
  { id: 'furadeira', categoria: 'ferramentas', nome: 'Furadeira de impacto Bosch', foto: 'furadeira-bosch.webp', detalhe: 'Modelo GSB 450.', unidade: ['un.', 'un.'], specs: ['GSB 450', 'Impacto'] },
  { id: 'votorantim', categoria: 'basicos', nome: 'Cimento Votorantim', foto: 'cimento-votorantim.webp', detalhe: 'Cimento para a base da obra.', unidade: ['saco', 'sacos'], specs: ['Cimento ensacado'] },
  { id: 'bacia', categoria: 'loucas', nome: 'Bacia sanitária com caixa acoplada', foto: 'bacia.webp', detalhe: 'Conjunto para banheiro.', unidade: ['conjunto', 'conjuntos'], specs: ['Caixa acoplada'] },
  { id: 'torneira', categoria: 'loucas', nome: 'Torneira de mesa Deca Tube', foto: 'torneira.webp', detalhe: 'Bica alta para lavatório.', unidade: ['un.', 'un.'], specs: ['Bica alta', 'Instalação de mesa'] },
  { id: 'fortlev', categoria: 'instalacoes', nome: 'Caixa-d’água Fortlev', nomeOrcamento: 'Caixa-d’água Fortlev 500 L', foto: 'material-caixa-fortlev.webp', detalhe: 'Capacidade de 500 L.', unidade: ['un.', 'un.'], specs: ['500 L'] },
  { id: 'tubo', categoria: 'instalacoes', nome: 'Tubo de esgoto Tigre', foto: 'tubo-esgoto.webp', detalhe: 'Diâmetro de 100 mm, barra de 6 m.', unidade: ['barra', 'barras'], specs: ['Ø 100 mm', '6 m'] },
  { id: 'cabo', categoria: 'instalacoes', nome: 'Cabo flexível Corcovado', foto: 'cabo-vermelho.webp', detalhe: 'Vermelho, 2,5 mm², rolo de 100 m.', unidade: ['rolo', 'rolos'], specs: ['2,5 mm²', '100 m', 'Vermelho'] },
  { id: 'piso-cercamp-branco', categoria: 'pisos', nome: 'Piso Cercamp Branco 46 × 46 cm', detalhe: 'Piso totalmente branco.', unidade: ['', ''], specs: ['46 × 46 cm', 'Branco'] },
  { id: 'verbras-standard-15l', categoria: 'tintas', nome: 'Tinta Verbras Standard Fosco 15 L', foto: 'material-tinta-verbras-standard.webp', detalhe: 'Embalagem de 15 L.', unidade: ['balde', 'baldes'], specs: ['15 L', 'Fosco'] },
  { id: 'bacia-saveiro', categoria: 'loucas', nome: 'Bacia Saveiro com caixa 3/6 L', detalhe: 'Bacia com caixa acoplada e descarga dupla.', unidade: ['conjunto', 'conjuntos'], specs: ['3/6 L', 'Caixa acoplada'] },
  { id: 'argamassa', categoria: 'argamassas', nome: 'Argamassa Quartzolit Cimentcola Externo AC II', foto: 'saco.webp', detalhe: 'Para assentamento de revestimentos.', unidade: ['saco', 'sacos'], specs: ['AC II', 'Uso externo'] }
];

const lojas = [
  { id: 'matriz', nome: 'Matriz', bairro: 'Pindorama', foto: 'fachada-matriz.webp', enquadramento: '50% 49%', endereco: 'Av. Dep. Pinheiro Machado, 1550', mapa: 'Av. Dep. Pinheiro Machado, 1550, Parnaíba - PI', horario: 'Seg a sex, 7h às 18h · Sáb, 7h às 13h', fixo: '8633231622', textoFixo: '(86) 3323-1622', whatsapp: '5586994525475', textoWhatsApp: '(86) 99452-5475', detalhe: 'Loja climatizada com estacionamento privativo.', semana: [['07:00', '18:00']], sabado: [['07:00', '13:00']] },
  { id: 'centro', nome: 'Centro', bairro: 'Centro', foto: 'fachada-centro.webp', enquadramento: '50% 53%', endereco: 'Av. Pres. Getúlio Vargas, 59/71', mapa: 'Caboclo Construções Centro, Av. Pres. Getúlio Vargas, Parnaíba - PI', horario: 'Seg a sex, 7h30 às 17h30 · Sáb, 7h30 às 12h', fixo: '8633211139', textoFixo: '(86) 3321-1139', whatsapp: '5586995663434', textoWhatsApp: '(86) 99566-3434', detalhe: 'Perto do Museu do Mar e da Catedral.', semana: [['07:30', '17:30']], sabado: [['07:30', '12:00']] },
  { id: 'cimentos', nome: 'Caboclo Cimentos', bairro: 'Frei Higino', foto: 'fachada-cimentos.webp', enquadramento: '50% 46%', endereco: 'Av. do Contorno, 2220', mapa: 'Caboclo Cimentos, Av. do Contorno, 2220, Parnaíba - PI', horario: 'Seg a sex, 7h às 11h30 e 13h às 18h · Sáb, 7h às 13h', whatsapp: '5586994219773', textoWhatsApp: '(86) 99421-9773', detalhe: 'Perto da Rua Madre Savina Petrilli.', semana: [['07:00', '11:30'], ['13:00', '18:00']], sabado: [['07:00', '13:00']] }
];

const fases = [
  { id: 'base', nome: 'Base', texto: 'Fundação e eixos de referência', produtos: ['cimento-poty', 'cimento-mizu', 'cimento-apodi', 'areia', 'impermeabilizante'] },
  { id: 'estrutura', nome: 'Estrutura', texto: 'Treliças e alvenaria', produtos: ['trelica', 'tijolos'] },
  { id: 'instalacoes', nome: 'Instalações', texto: 'Hidráulica e elétrica', produtos: ['fortlev', 'tubos-conexoes', 'cabo', 'eletroduto'] },
  { id: 'acabamento', nome: 'Acabamento', texto: 'Revestimento e pintura', produtos: ['verbras-standard', 'argamassa-kolamassa', 'massa-corrida', 'piso'] }
];

const configuracao = {
  whatsappGeral: '5586995224254',
  fuso: 'America/Fortaleza',
  anoFundacao: 1980,
  urlPublica: '',
  analyticsId: '',
  mosaicoMapa: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  avaliacoes: { nota: '4,7', total: 494 },
  depoimentos: [
    {
      nome: 'Keyni Maciel',
      texto: 'Sem dúvidas que o melhor atendimento e desconto em Material de construção é aqui. Recomendo …',
      url: 'https://www.google.com/maps/contrib/105217312918259227720/reviews?hl=pt-BR'
    },
    {
      nome: 'Cyntya Brandão',
      texto: 'Atendimento excelente. Vendedores pacientes e que explicam bem a funcionalidade dos produtos e as diferenças entre si',
      url: 'https://www.google.com/maps/contrib/107829740864972725934/reviews?hl=pt-BR'
    },
    {
      nome: 'Sara Mendes',
      texto: 'Excelente atendimento e melhor preço da cidade.',
      url: 'https://www.google.com/maps/contrib/114123975737758598385/reviews?hl=pt-BR'
    }
  ],
  obras: [],
  marcas: [
    { nome: 'Fortlev', foto: 'marca-fortlev.webp' },
    { nome: 'Tintas Verbras', foto: 'marca-verbras.webp' },
    { nome: 'Cerbras', foto: 'marca-cerbras.webp' },
    { nome: 'Kolamassa', foto: 'marca-kolamassa.webp' }
  ]
};

// A equipe inclui aqui somente campanhas autorizadas para publicação.
const promocoes = [
  { produto: 'vertex', titulo: 'Tinta Verbras Vertex Fosco', texto: 'Embalagem de 15 L', preco: '164,50', imagem: 'oferta-vertex-verbras.webp', publicar: true },
  { produto: 'piso-cercamp-branco', titulo: 'Piso Cercamp Branco', texto: 'Formato 46 × 46 cm', preco: '26,90', imagem: 'oferta-piso-cercamp.webp', publicar: true },
  { produto: 'verbras-standard-15l', titulo: 'Tinta Verbras Standard Fosco', texto: 'Embalagem de 15 L', preco: '239,50', imagem: 'oferta-standard-verbras.webp', publicar: true },
  { produto: 'fortlev', titulo: 'Caixa-d’água Fortlev', texto: 'Capacidade de 500 L', preco: '337,40', imagem: 'oferta-caixa-fortlev.webp', publicar: true },
  { produto: 'bacia-saveiro', titulo: 'Bacia Saveiro com caixa', texto: 'Descarga de 3 ou 6 L', preco: '475,90', imagem: 'oferta-bacia-saveiro.webp', publicar: true }
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { categorias, produtos, lojas, fases, configuracao, promocoes };
}
