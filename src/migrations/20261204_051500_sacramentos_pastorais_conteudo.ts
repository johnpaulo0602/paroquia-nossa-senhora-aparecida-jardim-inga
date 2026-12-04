import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

/**
 * Replaces the prototype texts of the sacrament guides and of six pastorals (all marked
 * `origin: demonstration`) with researched content, and adds the sacrament FAQs.
 *
 * Sources: Código de Direito Canônico (cân. 97, 852, 867, 868, 873, 874, 889, 891, 893,
 * 1063, 1066, 1067, 1086, 1108, 1115, 1124, 1125), Catecismo da Igreja Católica (§ 1212,
 * 1213, 1285, 1601), CNBB Documentos 99, 100, 106 e 107, Sacrosanctum Concilium 14, the
 * Diocese de Luziânia pages on Iniciação à Vida Cristã and the Capela Nossa Senhora de Fátima
 * announcement of its 2026 children's catechesis.
 *
 * Only documents still marked as demonstration are touched, so edits made in the panel in
 * the meantime are kept. The texts stay `verification: pending` until the parish reviews them.
 */

type RichText = {
  root: {
    type: 'root'
    children: {
      type: string
      version: number
      [k: string]: unknown
    }[]
    direction: 'ltr' | 'rtl' | null
    format: 'left' | 'start' | 'center' | 'right' | 'end' | 'justify' | ''
    indent: number
    version: number
  }
  [k: string]: unknown
}

const text = (value: string) => ({
  type: 'text',
  detail: 0,
  format: 0,
  mode: 'normal',
  style: '',
  text: value,
  version: 1,
})

const richText = (...paragraphs: string[]): RichText => ({
  root: {
    type: 'root',
    children: paragraphs.map((paragraph) => ({
      type: 'paragraph',
      children: [text(paragraph)],
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
      textFormat: 0,
      textStyle: '',
    })),
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 1,
  },
})

const items = (...values: string[]) => values.map((value) => ({ text: richText(value) }))

const contact = richText(
  'Procure a secretaria paroquial na matriz, na Avenida Lucena Roriz, quadra 255, no Parque Estrela D’Alva IX, ou fale pelo telefone e WhatsApp (61) 3055-0747. A equipe confirma os documentos, as datas e a preparação para o seu caso.',
)

const research = { origin: 'research', verification: 'pending', _status: 'published' } as const

const guides = {
  batismo: {
    intro: richText(
      'O Batismo é o primeiro sacramento da vida cristã: pela água e pela Palavra, a pessoa passa a fazer parte da Igreja. Na Paróquia Nossa Senhora Aparecida, o pedido começa na secretaria paroquial, que orienta a preparação dos pais e padrinhos e combina a data da celebração.',
    ),
    sections: [
      {
        title: 'O que é o Batismo',
        body: richText(
          'O Catecismo da Igreja Católica chama o Batismo de fundamento de toda a vida cristã e de porta para os outros sacramentos (§ 1213).',
          'Quando uma criança é batizada, os pais e os padrinhos pedem esse dom em nome dela e assumem o compromisso de educá-la na fé.',
        ),
      },
      {
        title: 'Quando pedir',
        body: richText(
          'O Código de Direito Canônico pede que os pais procurem a paróquia logo depois do nascimento, ou mesmo antes, para que a criança seja batizada nas primeiras semanas de vida. Em perigo de morte, a criança deve ser batizada sem demora (cân. 867).',
          'Depois que a criança atinge o uso da razão, o que a Igreja presume por volta dos 7 anos, ela se prepara como os adultos (cân. 852 e 97). Jovens e adultos que ainda não foram batizados fazem esse caminho na catequese: veja a página Catequese e crisma.',
        ),
      },
      {
        title: 'Como escolher os padrinhos',
        body: richText(
          'Pode haver um padrinho, uma madrinha ou um padrinho e uma madrinha (cân. 873).',
          'Quem for padrinho ou madrinha precisa ter pelo menos 16 anos, ser católico, crismado, já ter recebido a Eucaristia e levar uma vida de acordo com a fé. O pai e a mãe não podem ser padrinhos do próprio filho (cân. 874).',
          'Uma pessoa batizada em outra Igreja cristã pode participar apenas como testemunha do Batismo, ao lado de um padrinho católico. A secretaria explica como a paróquia aplica essas normas em cada situação.',
        ),
      },
      {
        title: 'Preparação de pais e padrinhos',
        body: richText(
          'A Igreja pede que os pais se preparem para o Batismo do filho (cân. 867). Por isso, pais e padrinhos participam de um encontro de preparação sobre o sentido do sacramento e o rito da celebração.',
          'A secretaria informa as próximas datas do encontro e das celebrações de Batismo.',
        ),
      },
    ],
    requirements: items(
      'Pedido feito na secretaria paroquial pelos pais ou responsáveis, com o consentimento de ao menos um deles (cân. 868).',
      'Certidão de nascimento da criança.',
      'Documento de identidade dos pais e dos padrinhos.',
      'Padrinho e madrinha, ou apenas um deles, com 16 anos ou mais, católicos, crismados e que já receberam a Eucaristia (cân. 874).',
      'Participação dos pais e padrinhos no encontro de preparação.',
      'A lista completa de documentos e as datas são confirmadas pela secretaria no momento do pedido.',
    ),
    faq: [
      {
        question: 'Com que idade meu filho pode ser batizado?',
        answer:
          'A Igreja recomenda o Batismo nas primeiras semanas de vida (Código de Direito Canônico, cân. 867). Crianças maiores também podem ser batizadas. A partir do uso da razão, por volta dos 7 anos, a criança se prepara como os adultos, em geral na catequese (cân. 852).',
      },
      {
        question: 'Quem pode ser padrinho ou madrinha de Batismo?',
        answer:
          'Uma pessoa com pelo menos 16 anos, católica, crismada, que já recebeu a Eucaristia e leva uma vida de acordo com a fé. O pai e a mãe da criança não podem ser padrinhos (cân. 874).',
      },
      {
        question: 'Preciso ter padrinho e madrinha?',
        answer:
          'Não. Basta um padrinho ou uma madrinha. Também é possível ter um padrinho e uma madrinha, mas não mais do que isso (cân. 873).',
      },
      {
        question: 'Os pais precisam ser casados na Igreja para batizar o filho?',
        answer:
          'Não é uma exigência do Código de Direito Canônico. A Igreja pede que ao menos um dos pais consinta e que haja esperança fundada de que a criança será educada na fé católica (cân. 868). Converse com a secretaria sobre a sua situação.',
      },
      {
        question: 'Uma pessoa de outra Igreja cristã pode ser madrinha?',
        answer:
          'Ela pode participar como testemunha do Batismo, desde que haja também um padrinho ou uma madrinha católicos (cân. 874, § 2).',
      },
      {
        question: 'Como faço o pedido de Batismo?',
        answer:
          'Procure a secretaria paroquial na matriz, no horário de atendimento, ou fale pelo telefone e WhatsApp (61) 3055-0747. A secretaria informa os documentos, o encontro de preparação e as datas disponíveis.',
      },
    ],
  },
  catequese: {
    intro: richText(
      'A catequese acompanha crianças, adolescentes, jovens e adultos no encontro com Jesus Cristo e na preparação para a Primeira Eucaristia e a Crisma. Na Diocese de Luziânia, ela segue o caminho da Iniciação à Vida Cristã, de inspiração catecumenal.',
    ),
    sections: [
      {
        title: 'Iniciação à Vida Cristã',
        body: richText(
          'Batismo, Crisma e Eucaristia são os três sacramentos da iniciação cristã (Catecismo da Igreja Católica, § 1212).',
          'A CNBB pede que a catequese seja um itinerário com etapas, celebrações e participação na comunidade, e não apenas uma sequência de aulas (Documento 107, Iniciação à Vida Cristã, 2017). Por isso os encontros acompanham o ano litúrgico e contam com a participação da família.',
        ),
      },
      {
        title: 'Primeira Eucaristia',
        body: richText(
          'A catequese de Primeira Eucaristia é para crianças. Em 2026, a Capela Nossa Senhora de Fátima anunciou catequese infantil para crianças de 8 a 12 anos, com encontros aos sábados, às 15h30, e aos domingos, depois da missa.',
          'As turmas, as idades e as datas de inscrição das outras comunidades são informadas pela secretaria paroquial.',
        ),
      },
      {
        title: 'Crisma',
        body: richText(
          'A Crisma completa a graça do Batismo e une a pessoa mais fortemente à Igreja (Catecismo, § 1285).',
          'Para recebê-la, quem já tem uso da razão precisa estar preparado, bem disposto e em condições de renovar as promessas do Batismo (cân. 889). A idade das turmas e a duração da preparação seguem as orientações da Diocese de Luziânia.',
        ),
      },
      {
        title: 'Catequese com adultos',
        body: richText(
          'Adultos que não foram batizados, ou que foram batizados mas ainda não receberam a Eucaristia ou a Crisma, também têm um caminho próprio.',
          'A Diocese de Luziânia celebra os ritos do catecumenato, como a admissão e a eleição, e oferece preparação de Crisma para adultos. Procure a secretaria para saber quando começa a próxima turma.',
        ),
      },
    ],
    requirements: items(
      'Certidão de batismo de quem já foi batizado. Se o Batismo foi em outra paróquia, peça a certidão lá.',
      'Inscrição feita pelos pais ou responsáveis, no caso de crianças e adolescentes.',
      'Participação nos encontros e nas celebrações da comunidade.',
      'Para a Crisma, um padrinho ou madrinha com as mesmas condições do Batismo: 16 anos ou mais, católico, crismado e que já recebeu a Eucaristia (cân. 893 e 874).',
      'Idades, turmas e datas de inscrição são confirmadas pela secretaria.',
    ),
    faq: [
      {
        question: 'Com que idade meu filho pode começar a catequese?',
        answer:
          'Depende da turma. Em 2026, a Capela Nossa Senhora de Fátima anunciou catequese infantil para crianças de 8 a 12 anos. Para as outras comunidades, a secretaria informa as idades e as datas de inscrição.',
      },
      {
        question: 'Meu filho não foi batizado. Ele pode fazer a catequese?',
        answer:
          'Pode. A criança que já tem uso da razão se prepara para o Batismo como os adultos, e a catequese é o caminho dessa preparação (Código de Direito Canônico, cân. 852). A secretaria orienta a inscrição.',
      },
      {
        question: 'Com que idade se faz a Crisma?',
        answer:
          'O Código de Direito Canônico pede que a Crisma seja recebida por volta da idade da discrição, salvo outra idade definida pela Conferência Episcopal (cân. 891). A paróquia segue as orientações da Diocese de Luziânia, e a idade de cada turma é informada na secretaria.',
      },
      {
        question: 'Sou adulto e não fiz a Crisma. O que faço?',
        answer:
          'Procure a secretaria paroquial. A Diocese de Luziânia oferece preparação de Crisma para adultos, e a paróquia informa quando começa a próxima turma.',
      },
      {
        question: 'Quem pode ser padrinho ou madrinha de Crisma?',
        answer:
          'Valem as mesmas condições do Batismo: pelo menos 16 anos, ser católico, crismado, já ter recebido a Eucaristia e levar uma vida de acordo com a fé. A Igreja recomenda que seja, se possível, o mesmo padrinho do Batismo (cân. 893).',
      },
    ],
  },
  matrimonio: {
    intro: richText(
      'No Matrimônio, um homem e uma mulher se unem diante de Deus e da comunidade para toda a vida. A preparação começa meses antes da festa: o primeiro passo é procurar a secretaria paroquial para abrir o processo matrimonial.',
    ),
    sections: [
      {
        title: 'O que é o Matrimônio',
        body: richText(
          'O Catecismo da Igreja Católica descreve o Matrimônio como a aliança pela qual um homem e uma mulher constituem entre si uma comunhão para toda a vida, ordenada ao bem dos cônjuges e à geração e educação dos filhos (§ 1601).',
          'Por isso a Igreja pede uma preparação pessoal dos noivos e uma celebração bem cuidada (cân. 1063).',
        ),
      },
      {
        title: 'Processo matrimonial',
        body: richText(
          'Antes do casamento, a paróquia precisa verificar que nada impede a celebração (cân. 1066). Isso é feito no processo matrimonial: os noivos entregam os documentos, conversam com o padre e os proclamas são publicados, segundo as normas da CNBB (cân. 1067).',
          'Procure a secretaria antes de fechar a data da festa. Ela informa o prazo da paróquia e as datas disponíveis na igreja.',
        ),
      },
      {
        title: 'Onde casar',
        body: richText(
          'Em regra, o casamento é celebrado na paróquia onde um dos noivos mora. Para casar em outra igreja, é preciso licença do pároco ou do bispo (cân. 1115).',
        ),
      },
      {
        title: 'Encontro de preparação',
        body: richText(
          'Os noivos participam de um encontro de preparação para o Matrimônio, conhecido em muitas paróquias como curso de noivos. O certificado do encontro faz parte dos documentos do processo.',
          'A secretaria informa as próximas datas.',
        ),
      },
    ],
    requirements: items(
      'Certidão de batismo de cada noivo, atualizada para fins de casamento, em geral emitida há no máximo seis meses. Peça na paróquia onde foi batizado.',
      'Certidão de crisma, quando a Crisma não estiver anotada na certidão de batismo.',
      'Documento de identidade e CPF dos noivos.',
      'Certidão de nascimento, ou de casamento civil se os noivos já forem casados no civil.',
      'Certificado do encontro de preparação para o Matrimônio.',
      'Duas testemunhas para a celebração (cân. 1108).',
      'A lista completa e os prazos são confirmados pela secretaria na abertura do processo.',
    ),
    faq: [
      {
        question: 'Com quanta antecedência devemos procurar a paróquia?',
        answer:
          'Quanto antes, melhor. O processo matrimonial exige documentos, entrevista com o padre e a publicação dos proclamas (Código de Direito Canônico, cân. 1067). Procure a secretaria antes de fechar contratos da festa: ela informa o prazo mínimo da paróquia.',
      },
      {
        question: 'A certidão de batismo para o casamento tem validade?',
        answer:
          'Sim. As paróquias pedem a certidão de batismo atualizada, em geral emitida há no máximo seis meses, porque é nela que ficam anotados os outros sacramentos e um eventual casamento anterior. Peça na paróquia onde você foi batizado.',
      },
      {
        question: 'Podemos casar em outra igreja ou capela?',
        answer:
          'Em regra, o casamento acontece na paróquia onde um dos noivos mora. Para casar em outro lugar, é preciso licença do pároco ou do bispo (cân. 1115). A secretaria orienta o pedido.',
      },
      {
        question: 'Um dos noivos não é católico. Podemos casar na Igreja?',
        answer:
          'Sim, com autorização do bispo. Se o outro noivo foi batizado em outra Igreja cristã, a parte católica promete manter a fé e se esforçar para que os filhos sejam batizados e educados na Igreja católica, e os dois recebem orientação sobre o Matrimônio (cân. 1124 e 1125). Se o outro noivo não é batizado, é preciso uma dispensa (cân. 1086). A secretaria encaminha o pedido.',
      },
      {
        question: 'Quantas testemunhas são necessárias?',
        answer: 'Duas, além do padre ou do diácono que assiste ao casamento (cân. 1108).',
      },
    ],
  },
} as const

const pastorals = {
  dizimo: {
    mission: richText(
      'A Pastoral do Dízimo ajuda a comunidade a viver o dízimo como gesto de fé, gratidão e partilha. O dízimo sustenta as celebrações, a evangelização, a caridade e as necessidades da paróquia.',
      'A CNBB descreve quatro dimensões do dízimo: religiosa, eclesial, missionária e caritativa (Documento 106, O dízimo na comunidade de fé, 2016).',
    ),
    activities: [
      {
        title: 'Acolher os dizimistas',
        description:
          'Recebe quem deseja se tornar dizimista e explica como a contribuição funciona na paróquia.',
      },
      {
        title: 'Formar a comunidade',
        description:
          'Apresenta o sentido bíblico do dízimo e as suas quatro dimensões, a partir do Documento 106 da CNBB.',
      },
      {
        title: 'Cuidar da transparência',
        description: 'Ajuda a paróquia a mostrar à comunidade como o dízimo é aplicado.',
      },
    ],
    participationInfo: richText(
      'Para se tornar dizimista ou servir na pastoral, procure a secretaria paroquial. Veja também a página Dízimo e doações.',
    ),
  },
  comunicacao: {
    mission: richText(
      'A Pastoral da Comunicação (Pascom) cuida da forma como a paróquia fala com os fiéis e com o bairro: avisos, notícias, fotos, transmissões e redes sociais.',
      'O Diretório de Comunicação da Igreja no Brasil (Documento 99 da CNBB) lembra que evangelizar é comunicar e orienta o trabalho da Pascom em cada paróquia.',
    ),
    activities: [
      {
        title: 'Avisos e agenda',
        description:
          'Divulga horários, celebrações e eventos nas redes sociais e no site da paróquia.',
      },
      {
        title: 'Registro da vida da comunidade',
        description: 'Fotografa e registra as celebrações, as festas e os encontros.',
      },
      {
        title: 'Transmissões',
        description: 'Transmite celebrações pelo canal da paróquia no YouTube.',
      },
    ],
    participationInfo: richText(
      'Quem gosta de fotografia, vídeo, redação ou redes sociais pode servir na Pascom. Procure a secretaria paroquial ou envie uma mensagem pelo Instagram @nsaaparecidajdinga.',
    ),
  },
  acolhimento: {
    mission: richText(
      'A Pastoral do Acolhimento recebe as pessoas na porta da igreja e ajuda quem chega a se sentir em casa.',
      'A CNBB pede que a paróquia seja uma casa acolhedora, onde cada pessoa encontre o seu lugar na comunidade (Documento 100, Comunidade de comunidades: uma nova paróquia, 2014).',
    ),
    activities: [
      {
        title: 'Recepção nas celebrações',
        description: 'Cumprimenta quem chega e ajuda a encontrar lugar.',
      },
      {
        title: 'Atenção a quem precisa',
        description: 'Ajuda idosos, pessoas com deficiência e famílias com crianças pequenas.',
      },
      {
        title: 'Orientação a visitantes',
        description:
          'Informa horários, o atendimento da secretaria e as pastorais a quem vem pela primeira vez.',
      },
    ],
    participationInfo: richText(
      'Para servir no acolhimento da matriz ou de uma capela, procure a secretaria paroquial.',
    ),
  },
  catequese: {
    mission: richText(
      'A Pastoral da Catequese acompanha crianças, jovens e adultos no encontro com Jesus Cristo e na preparação para os sacramentos.',
      'Ela segue o caminho da Iniciação à Vida Cristã proposto pela CNBB (Documento 107, 2017) e adotado pela Diocese de Luziânia.',
    ),
    activities: [
      {
        title: 'Catequese com crianças',
        description:
          'Prepara para a Primeira Eucaristia, com encontros semanais e participação da família.',
      },
      {
        title: 'Crisma',
        description: 'Acompanha adolescentes, jovens e adultos na preparação para a Crisma.',
      },
      {
        title: 'Catequese com adultos',
        description: 'Acolhe adultos que desejam receber o Batismo, a Eucaristia ou a Crisma.',
      },
      {
        title: 'Formação de catequistas',
        description: 'Prepara os catequistas para o serviço na comunidade.',
      },
    ],
    participationInfo: richText(
      'Para inscrever uma criança, um jovem ou um adulto, ou para servir como catequista, procure a secretaria paroquial. As orientações estão na página Catequese e crisma.',
    ),
  },
  caridade: {
    mission: richText(
      'A Pastoral da Caridade transforma a fé em cuidado com quem passa necessidade.',
      'Ela se inspira na palavra de Jesus, “tive fome e me destes de comer” (Mt 25,35), e na doutrina social da Igreja.',
    ),
    activities: [
      {
        title: 'Escuta das famílias',
        description: 'Acolhe quem procura ajuda e acompanha cada situação.',
      },
      {
        title: 'Arrecadação e partilha',
        description: 'Organiza as doações da comunidade para as famílias atendidas.',
      },
      {
        title: 'Encaminhamento',
        description: 'Orienta as famílias sobre os serviços públicos de assistência social.',
      },
    ],
    participationInfo: richText(
      'Para pedir ajuda, fazer uma doação ou servir na pastoral, procure a secretaria paroquial.',
    ),
  },
  'liturgia-musica': {
    mission: richText(
      'A liturgia e a música servem à celebração para que a assembleia participe de modo pleno, consciente e ativo, como pede o Concílio Vaticano II (Sacrosanctum Concilium, 14).',
      'Leitores, salmistas, cantores, músicos e equipes de celebração preparam cada missa com a comunidade.',
    ),
    activities: [
      {
        title: 'Preparação das celebrações',
        description:
          'Escolhe os cantos, distribui as leituras e prepara o espaço de acordo com o tempo litúrgico.',
      },
      {
        title: 'Leitores e salmistas',
        description: 'Proclamam a Palavra de Deus nas missas e celebrações.',
      },
      {
        title: 'Ministério de música',
        description: 'Canta e toca nas celebrações, ajudando a assembleia a rezar cantando.',
      },
      { title: 'Formação', description: 'Estuda a liturgia e os ritos para servir melhor.' },
    ],
    participationInfo: richText(
      'Para servir como leitor, salmista, cantor ou músico, procure a secretaria paroquial ou a equipe de liturgia da sua comunidade.',
    ),
  },
} as const

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  for (const [slug, guide] of Object.entries(guides)) {
    const result = await payload.update({
      collection: 'sacrament-guides',
      where: { and: [{ slug: { equals: slug } }, { origin: { equals: 'demonstration' } }] },
      data: {
        ...research,
        intro: guide.intro,
        sections: guide.sections.map((section) => ({ ...section })),
        requirements: guide.requirements,
        faq: guide.faq.map((item) => ({ ...item })),
        contactInfo: contact,
      },
      req,
    })
    payload.logger.info(`sacrament-guides/${slug}: ${result.docs.length} atualizado(s)`)
  }

  for (const [slug, pastoral] of Object.entries(pastorals)) {
    const result = await payload.update({
      collection: 'pastorals',
      where: { and: [{ slug: { equals: slug } }, { origin: { equals: 'demonstration' } }] },
      data: {
        ...research,
        mission: pastoral.mission,
        activities: pastoral.activities.map((activity) => ({ ...activity })),
        participationInfo: pastoral.participationInfo,
        requirements: null,
      },
      req,
    })
    payload.logger.info(`pastorals/${slug}: ${result.docs.length} atualizado(s)`)
  }
}

/** Content only: the previous prototype texts stay in each document's version history. */
export async function down(_args: MigrateDownArgs): Promise<void> {}
