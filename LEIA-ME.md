# Caboclo Construções

Site de apresentação e catálogo de materiais de construção em Parnaíba. A lista e as calculadoras organizam os materiais para pedir orçamento pelo WhatsApp. A entrega é estática e inclui arquivos que podem ser publicados juntos.

## Abrir e publicar

Abra `index.html` diretamente na pasta do projeto. Para testar por HTTP, execute na mesma pasta:

```sh
python3 -m http.server 8765
```

Abra `http://localhost:8765/`. No Windows, o comando equivalente é `py -m http.server 8765`. Após a aprovação, publique os arquivos do site em uma hospedagem estática. Preserve `assets/`, as páginas em `catalogo/`, os arquivos JavaScript e o CSS. Mantenha `index.backup.html` e `scripts/` na pasta de desenvolvimento.

Defina `configuracao.urlPublica` em `catalogo.js` com o endereço definitivo terminado em barra e rode o gerador. Use o mesmo domínio absoluto em `og:image` no `index.html`.

## Publicar uma promoção

1. Em `catalogo.js`, inclua a campanha no array `promocoes`. Os campos são `titulo`, `texto` e `publicar`. Use `preco` para transcrever um preço da campanha e `produto` com o identificador do material de `produtos` para habilitar **Adicionar à lista**. Se quiser uma arte, coloque-a em `assets/img/` e use `imagem` com o nome do arquivo e `alt` com a descrição.
2. Use `publicar: true` quando a equipe decidir exibi-la. Para retirar a campanha, troque para `false`.
3. Rode `node scripts/gerar-conteudo.cjs`, confira a seção na página e publique a versão atualizada. Quando nenhuma campanha está marcada para publicar, a seção fica recolhida.

O gerador usa o Node apenas na manutenção dos arquivos. `node scripts/gerar-conteudo.cjs --check` acusa se o HTML está fora de sincronia com o cadastro. A seção **Ofertas em destaque** fica acima do catálogo e usa as artes fornecidas. A vigência, as condições e a disponibilidade são confirmadas no atendimento. Os itens de oferta usam a mesma lista e o mesmo fluxo de orçamento por unidade do restante do catálogo.

## Dados e preferências

- Confirme o perfil oficial de cada unidade antes da publicação. Os endereços, contatos e horários vieram do cadastro do site recuperado. O status usa o horário habitual em `America/Fortaleza`. Feriados e horários especiais exigem confirmação.
- Os cartões das unidades têm atalhos de rota. Em **Visualizar mapa por unidade**, um clique carrega o mapa externo do endereço publicado. Para liberar o mapa conjunto, informe `coordenadas: [latitude, longitude]` verificadas em todas as lojas. Em HTTP/HTTPS o site carrega, após o clique, apenas os recortes OpenStreetMap do painel. O provedor configurável segue a [política de tiles da OpenStreetMap Foundation](https://operations.osmfoundation.org/policies/tiles/).
- O orçamento encaminha a conversa para a unidade selecionada. Os atalhos gerais usam o contato principal já cadastrado. A lista armazena identificadores dos materiais e quantidades no navegador. Nome e local são usados para montar a mensagem, sem persistência no cadastro local do site.
- A medição é opcional. Deixe `configuracao.analyticsId` vazio enquanto a propriedade de análise estiver pendente. Com um ID GA4 configurado, o banner solicita consentimento e só carrega o serviço se a pessoa aceitar. Eventos do WhatsApp medem a abertura do link. A política exibida na página descreve o funcionamento desta entrega.
- A nota, a contagem de avaliações e os três depoimentos são uma referência estática fornecida pela equipe. Atualize esses dados em `catalogo.js` quando houver nova conferência. Cada depoimento aponta para o perfil de avaliações do autor no Google Maps.
- As fotos das fachadas e os logotipos receberam versões WebP para o site. Os cimentos Mizu e Apodi estão cadastrados sem foto específica e usam o indicador de foto indisponível. A calculadora de tinta continua identificada com o modelo Vertex Fosco 15 L.

## Referências das calculadoras

- Piso Ipanema Cinza HD 46 × 46 cm. A ficha da Cerbras informa 11 peças e 2,3 m² por caixa. A margem de recorte é uma premissa do cálculo, visível no seletor. [Produto e ficha Cerbras](https://cerbras.com/produtos/ipanema-cinza/)
- Tinta Vertex Fosco 15 L. A Verbras informa 75 m² de pintura finalizada em três demãos. A calculadora converte essa referência em rendimento equivalente por demão. A quantidade de embalagens usa o balde de 15 L do catálogo. [Ficha Verbras](https://verbrascorp.com.br/home/produtos/vertex-acrilico-fosco/)
- A estimativa de argamassa depende do consumo e do peso da embalagem do produto a cadastrar. As estimativas de piso e tinta vão à lista em caixas e baldes, respectivamente.

## Acessibilidade e arquitetura

O conteúdo base, as categorias, as unidades e o caminho direto ao WhatsApp são HTML estático. Busca, Planta Viva, lista e calculadoras são aprimoramentos em JavaScript. Na abertura, a Planta Viva avança uma vez da Base para a Estrutura. Depois, a seleção é feita pelas abas ou por gesto no celular. Com movimento reduzido, a Planta Viva começa no Acabamento. A impressão traz o catálogo, as unidades e o canal direto de orçamento.

A Planta Viva usa SVG e JavaScript nativos. Archivo, Inter e JetBrains Mono são WOFF2 locais com subconjunto latino. Os arquivos OFL acompanham as fontes. Imagens de loja e dos materiais foram reaproveitadas dos arquivos fornecidos.
