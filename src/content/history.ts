import type { StaticImage, TimelineEntry } from './types'

const matrix: StaticImage = {
  src: '/images/matriz-atual.jpg',
  width: 688,
  height: 688,
  alt: 'Fotografia da fachada azul da matriz Nossa Senhora Aparecida',
  credit: 'Fotografia fornecida para o protótipo; data do registro não informada.',
}

const franciscanSource = {
  sourceName: 'Franciscanos Conventuais: histórico da Diocese de Luziânia',
  sourceUrl:
    'https://franciscano.org.br/comunicacoes/noticias/primeiro-dia-do-simposio-sobre-o-jubileu-da-provincia-sao-maximiliano-maria-kolbe',
}

const cnbbSource = {
  sourceName: 'CNBB: Centro de Dados da Igreja Católica no Brasil',
  sourceUrl: 'https://portalcdicbr.cnbb.org.br/igreja/214cf0ef-9a3b-478d-99d7-8dd08a792d51',
}

/** Page "Nossa história" (/paroquia). */
export const historyPage = {
  eyebrow: 'Nossa Senhora Aparecida · Jardim Ingá',
  title: 'A história da nossa paróquia.',
  intro: 'Memórias de fé, encontros e vida em comunidade.',
  cover: {
    src: '/images/fachada.webp',
    width: 1024,
    height: 374,
    alt: 'Vista da fachada azul da igreja matriz Nossa Senhora Aparecida',
    caption: 'Imagem de referência da matriz. Não representa a fachada em 1997.',
    credit: 'Fotografia fornecida pelo usuário para o projeto.',
  } satisfies StaticImage,
  contributionTitle: 'Você tem uma história para compartilhar?',
  contributionBody:
    'Fotografias antigas, documentos e lembranças podem ajudar a contar a trajetória da nossa comunidade. Converse com a secretaria para saber como colaborar.',
}

/** Timeline shown on /paroquia, oldest first. */
export const historyTimeline: TimelineEntry[] = [
  {
    id: 'diocese',
    label: '1989',
    title: 'Nasce a Diocese de Luziânia',
    paragraphs: [
      'O Papa João Paulo II criou a Diocese de Luziânia em 29 de março de 1989. A instalação aconteceu em 10 de junho do mesmo ano, com a posse do primeiro bispo, Dom Frei Agostinho Stefan Januszewicz, OFM Conv.',
      'Naquele momento, a nova diocese tinha apenas cinco paróquias para atender cerca de 500 mil habitantes.',
    ],
    ...franciscanSource,
  },
  {
    id: 'criacao',
    label: '1997',
    title: 'Criação da paróquia',
    paragraphs: [
      'A Paróquia Nossa Senhora Aparecida, no Jardim Ingá, foi criada em 1997, ainda no tempo de Dom Agostinho. No mesmo ano nasceu a Paróquia Nossa Senhora do Perpétuo Socorro, no Lago Azul.',
      'Ela foi uma das oito paróquias criadas na primeira década da diocese. O dia e o mês do decreto de criação ainda precisam ser documentados.',
    ],
    ...franciscanSource,
  },
  {
    id: 'primeiros-passos',
    label: 'Data a confirmar',
    title: 'Os primeiros passos da comunidade',
    paragraphs: [
      'Espaço reservado para contar como a comunidade começou a se reunir, quem foram os primeiros párocos e como eram as primeiras celebrações, com depoimentos e registros dos primeiros paroquianos.',
    ],
  },
  {
    id: 'construcao',
    label: 'Data a confirmar',
    title: 'A construção da nossa matriz',
    paragraphs: [
      'A matriz fica na Avenida Lucena Roriz, no Parque Estrela D’Alva IX. As datas da construção, as etapas da obra e a história das pessoas que ajudaram a erguer a igreja ainda serão registradas aqui.',
    ],
  },
  {
    id: 'distrito',
    label: '2000',
    title: 'O Jardim Ingá se torna distrito',
    paragraphs: [
      'Em 13 de novembro de 2000, o Decreto nº 2350/2000 da Prefeitura de Luziânia criou o Distrito do Jardim Ingá. Segundo o Jornal Democrático, o distrito reúne hoje 35 bairros e mais de 100 mil habitantes.',
      'A paróquia acompanha esse crescimento e leva a vida da Igreja a vários desses bairros.',
    ],
    sourceName: 'Jornal Democrático',
    sourceUrl:
      'https://jornaldemocratico.com.br/historia-jardim-inga/historia-do-distrito-do-jardim-do-inga-criacao-do-distrito/',
  },
  {
    id: 'comunidades',
    label: 'Data a confirmar',
    title: 'Uma fé que alcança novos lugares',
    paragraphs: [
      'Com o tempo, a paróquia passou a reunir cinco capelas: Nossa Senhora da Assunção, Nossa Senhora de Fátima, Nossa Senhora do Perpétuo Socorro, São Miguel Arcanjo e São Pedro e São Paulo.',
      'O ano de fundação de cada capela, assim como a história das pastorais e dos grupos da paróquia, ainda precisa ser documentado.',
    ],
    ...cnbbSource,
  },
  {
    id: 'pe-inaldo',
    label: '2020',
    title: 'Pe. Inaldo assume a paróquia',
    paragraphs: [
      'Em agosto de 2020, o Pe. Inaldo José Salustiano tomou posse como pároco. Natural de Escada, em Pernambuco, ele chegou a Goiás em 1993 e foi ordenado sacerdote em 2001. Antes, foi pároco em Novo Gama, Padre Bernardo e Águas Lindas de Goiás.',
      'No mesmo ano, a Câmara Municipal de Luziânia propôs conceder a ele o título de Cidadão Luzianiense. O Pe. Inaldo continua à frente da paróquia.',
    ],
    sourceName: 'Câmara Municipal de Luziânia',
    sourceUrl:
      'https://sapl.luziania.go.leg.br/media/sapl/public/materialegislativa/2020/3260/pdl-_titulo_honorifico_ao_senhor_inaldo.pdf',
  },
  {
    id: 'camiseta-2025',
    label: '2025',
    title: 'Um registro da devoção à padroeira',
    paragraphs: [
      'O acervo do projeto inclui a divulgação da camiseta da padroeira de 2025. A arte traz Nossa Senhora Aparecida e o desenho da igreja matriz.',
      'Este é um registro do material de divulgação; não confirma o calendário ou a realização de atividades daquele ano.',
    ],
    sourceName: 'Acervo fornecido para o protótipo',
    image: {
      src: '/images/camiseta-2025.webp',
      width: 1080,
      height: 1350,
      alt: 'Arte de divulgação da camiseta da padroeira de 2025, com frente e verso',
      credit: 'Arte de divulgação de 2025 fornecida para o projeto; não é oferta vigente.',
    },
  },
  {
    id: 'hoje',
    label: 'Hoje',
    title: 'Uma história que continua',
    paragraphs: [
      'A matriz e cinco capelas formam a Paróquia Nossa Senhora Aparecida, que pertence à Forania Cidade Ocidental e Jardim Ingá, na Diocese de Luziânia. O pároco é o Pe. Inaldo José Salustiano.',
      'A história será completada com documentos, fotografias e relatos da comunidade. Cada novo registro ajudará a preservar a memória da paróquia.',
    ],
    ...cnbbSource,
    image: matrix,
  },
]

const patronSource = {
  sourceName: 'Série “Conheça a História de Nossa Senhora Aparecida”, Instagram da paróquia',
}

/** Patron saint story shown on /paroquia, oldest first. */
export const patronTimeline: TimelineEntry[] = [
  {
    id: 'pesca',
    label: 'Outubro de 1717',
    title: 'Uma pesca sem peixes',
    paragraphs: [
      'Tudo começou na vila de Guaratinguetá, em São Paulo. O povo se preparava para receber o governador Dom Pedro de Almeida, e os pescadores da região foram chamados para conseguir peixes para o banquete.',
      'Domingos Garcia, João Alves e Felipe Pedroso passaram o dia no rio Paraíba do Sul sem pescar nada. Cansados e aflitos, rezaram à Virgem Maria pedindo ajuda.',
    ],
    ...patronSource,
  },
  {
    id: 'imagem',
    label: '1717',
    title: 'A imagem que apareceu nas águas',
    paragraphs: [
      'Ao lançar a rede, os pescadores recolheram o corpo de uma imagem sem cabeça. Mais adiante, lançaram a rede de novo e encontraram a cabeça. Era uma imagem de Nossa Senhora da Conceição, de terracota escurecida pelo tempo e pelas águas.',
      'A partir dali, a pesca foi tão farta que eles voltaram com o barco cheio. Os pescadores levaram a imagem para casa, a notícia se espalhou e a fé cresceu.',
    ],
    ...patronSource,
  },
  {
    id: 'milagres',
    label: 'Desde então',
    title: 'Graças alcançadas',
    paragraphs: [
      'Curas e proteção começaram a ser atribuídas à intercessão de Nossa Senhora Aparecida. Um relato conhecido é o de uma família que levou ao santuário a filha cega para pedir a sua cura.',
      'Ao chegar, a menina exclamou: “Como é bonita esta igreja”. A história se espalhou e atraiu ainda mais devotos.',
    ],
    ...patronSource,
  },
  {
    id: 'padroeira',
    label: '1930',
    title: 'Rainha e Padroeira do Brasil',
    paragraphs: [
      'Em 1930, o Papa Pio XI proclamou Nossa Senhora Aparecida Rainha e Padroeira do Brasil. Por isso, o dia 12 de outubro é feriado nacional em sua honra.',
      'A imagem original, com cerca de 36 centímetros e feita de barro escuro, está hoje na Basílica Nacional de Aparecida, o maior santuário mariano do mundo. Ela também é lembrada como símbolo de fé e de representatividade do povo negro brasileiro. Milhões de romeiros a visitam todos os anos, muitos a pé, de bicicleta ou a cavalo.',
    ],
    ...patronSource,
  },
]
