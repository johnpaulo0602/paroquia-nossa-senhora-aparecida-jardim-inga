# Pesquisa: história da Paróquia Nossa Senhora Aparecida (Jardim Ingá)

Levantamento feito em 03/12/2026 com Firecrawl (busca web + leitura das páginas), somado aos
6 cards do Instagram da paróquia (série "Conheça a História de Nossa Senhora Aparecida").
Objetivo: completar a linha do tempo de `/paroquia` (`src/content/history.ts`).

Legenda de confiança: **Confirmado** (fonte oficial ou documento) · **Provável** (fonte
secundária) · **A confirmar** (precisa da secretaria ou dos paroquianos).

---

## 1. Fatos da paróquia (local)

| Fato | Confiança | Fonte |
|---|---|---|
| A Diocese de Luziânia foi criada em 29/03/1989 (Bula *Pastoralis Prudentia*, João Paulo II) e instalada em 10/06/1989, com Dom Frei Agostinho Stefan Januszewicz, OFM Conv., como primeiro bispo (1989–2004) | Confirmado | Franciscanos, Simpósio do Jubileu da Província (21/10/2024)¹ |
| **A Paróquia Nossa Senhora Aparecida (Jardim Ingá) foi criada em 1997**, no governo de Dom Agostinho, junto com a Paróquia N. Sra. do Perpétuo Socorro (Lago Azul). Foi uma das 8 paróquias criadas na primeira década da diocese | Confirmado | Franciscanos¹ (o mesmo texto do histórico da Diocese já citado no site) |
| O bairro Jardim do Ingá foi criado em 13/08/1960 | Provável | Jornal Democrático² |
| **O Distrito do Jardim Ingá foi criado em 13/11/2000** (Decreto nº 2350/2000, prefeito Valcenor Braz Queiroz). Hoje tem 35 bairros e mais de 100 mil habitantes | Provável (o decreto está em PDF) | Jornal Democrático² |
| Endereço da matriz: Av. Lucena Roriz, Qd. 255, Lotes 11 a 20, Parque Estrela D'Alva IX, Jardim Ingá, Luziânia-GO | Confirmado | CNBB/CDICBR³, Diocese (snippet) |
| A matriz pertence à Forania Cidade Ocidental e Jardim Ingá | Confirmado | CNBB³ |
| **5 capelas:** N. Sra. da Assunção (Pq. Estrela D'Alva X), N. Sra. de Fátima (Pq. Estrela D'Alva IX), N. Sra. do Perpétuo Socorro (Pq. Estrela D'Alva VIII), São Miguel Arcanjo (Pq. Estrela D'Alva VII), São Pedro e São Paulo (Jardim Ingá) | Confirmado | CNBB³ + Jornal Democrático⁴ (a mesma lista) |
| A matriz é descrita como "o maior templo religioso do distrito" e "um dos cartões-postais" do Jardim Ingá | Provável (é opinião do jornal) | Jornal Democrático⁴ |
| **Pe. Inaldo José Salustiano tomou posse como pároco em agosto de 2020.** Ao mesmo tempo era administrador paroquial da Paróquia N. Sra. de Guadalupe (Jardim Ipê) e membro do Conselho Presbiteral. Nasceu em Escada-PE em 1968, chegou a Goiás em 1993 e foi ordenado em 2001. Recebeu o título de Cidadão Luzianiense (projeto de 24/11/2020) | Confirmado | Câmara Municipal de Luziânia⁵ |
| Colaborador pastoral: Diácono Flávio Ribeiro de Resende | Confirmado (cadastro CNBB) | CNBB³ |
| Canais: Instagram @nsaaparecidajdinga, Facebook /MatrizAparecidaJardiminga, YouTube @paroquianossasenhoraaparec9074 | Confirmado | busca |

### Pontos que precisam de cuidado

- **Pároco atual:** a equipe da paróquia confirmou em 03/12/2026 que o pároco **continua sendo o Pe. Inaldo José Salustiano**, como mostra a CNBB.
- **Primeiro pároco e párocos anteriores a 2020.** Não achei nenhuma fonte pública. Há um vídeo da
  Capela São Pedro e São Paulo sobre a "última missa como pároco" de um **Pe. Guilherme**, sem data.
- **Construção da matriz** (início, inauguração, dedicação): nenhuma fonte encontrada.
- **Origem da comunidade antes de 1997** (quando começaram as missas, se já era capela de outra
  paróquia, por exemplo da Santo Antônio de Cidade Ocidental ou da Santa Luzia): nenhuma fonte.
- O site da Diocese (diocesedeluziania.com.br) estava **fora do ar (503, "em manutenção")** em
  03/12/2026. Os links `/about/` e `/paroquias/paroquia-nossa-senhora-aparecida-2/` que a página
  cita hoje estão quebrados no momento. Como fonte alternativa, use o texto dos Franciscanos¹
  e o cadastro da CNBB³.

### Resultados descartados (são de outras paróquias)

- Instagram "Em 1995, nossa comunidade celebrava sua primeira festa": é da @paroquiaaparecidascc, outra paróquia.
- Instagram "52 anos de história… Padre Serafim, primeiro pároco": é da Diocese de Ji-Paraná (RO).
- "Templo inaugurado em 1984, Padre Abdala": é de outra paróquia.
- paroquiansafumal.com: é a outra Paróquia N. Sra. Aparecida de Luziânia (Setor Fumal), criada em 07/08/2005.

---

## 2. A padroeira (texto dos cards do Instagram da paróquia)

Tirado dos 6 cards (em `tmp/` do repo principal). A sequência é esta:

1. **Capa:** "Conheça a História de Nossa Senhora Aparecida. Rogai por nós!"
2. **O começo (outubro de 1717):** na vila de Guaratinguetá (SP), o povo se preparava para receber
   o governador Dom Pedro de Almeida. Os pescadores Domingos Garcia, João Alves e Felipe Pedroso foram
   chamados para pescar no rio Paraíba do Sul, mas passaram o dia sem pegar nada. Cansados, rezaram
   à Virgem Maria…
3. **O encontro da imagem:** a rede trouxe primeiro o corpo de uma imagem sem cabeça e, depois, a
   cabeça. Era uma imagem de Nossa Senhora da Conceição, de terracota escurecida pelo tempo e pelas
   águas. Depois disso a pesca foi tão farta que o barco voltou cheio. Os pescadores levaram a imagem
   para casa e a devoção cresceu.
4. **Milagres:** curas e proteção atribuídas à intercessão de Nossa Senhora. Um dos relatos é o da
   menina cega que, ao chegar ao santuário, exclamou: "Como é bonita esta igreja".
5. **Curiosidades:** a imagem original está na Basílica Nacional de Aparecida (SP), o maior santuário
   mariano do mundo. Tem cerca de 36 cm e é de barro escuro, por isso é também símbolo de fé e de
   representatividade do povo negro brasileiro. Milhões de romeiros vão até lá todos os anos, a pé,
   de bicicleta ou a cavalo.
6. **Padroeira do Brasil:** em 1930, o Papa Pio XI a proclamou Rainha e Padroeira do Brasil. O
   dia 12 de outubro é feriado nacional.

> Revisar antes de publicar: o card 2 escreve "Guarantinguetá", mas a grafia correta é
> **Guaratinguetá**. O card 3 escreve "àguas", que deve ser "águas".
> Sugestão: na página, a história da padroeira deve ficar **numa seção à parte**
> ("Nossa padroeira"), separada da linha do tempo da paróquia, para não misturar 1717 com 1997.

---

## 3. Proposta para a linha do tempo de `/paroquia`

| Marco | Texto sugerido | Fonte |
|---|---|---|
| 1717 *(seção "Nossa padroeira")* | O encontro da imagem no rio Paraíba do Sul | cards do Instagram |
| 1930 *(seção "Nossa padroeira")* | Pio XI proclama N. Sra. Aparecida Padroeira do Brasil | cards do Instagram |
| 1989 | Criação da Diocese de Luziânia (29/03) e posse de Dom Frei Agostinho (10/06) | Franciscanos¹ |
| **1997** | Criação da paróquia, uma das primeiras da nova diocese, no tempo de Dom Agostinho | Franciscanos¹ |
| 2000 | Criação do Distrito do Jardim Ingá (13/11/2000): a paróquia acompanha o crescimento da região | Jornal Democrático² |
| Data a confirmar | Construção da matriz na Av. Lucena Roriz | **secretaria** |
| Data a confirmar | Primeiros párocos | **secretaria** |
| Ago/2020 | Posse do Pe. Inaldo José Salustiano como pároco | Câmara de Luziânia⁵ |
| 2025 | Camiseta da padroeira (marco já existente na página) | acervo |
| Hoje | A matriz e as 5 capelas (com nomes), na Forania Cidade Ocidental e Jardim Ingá | CNBB³ |

### Perguntas para a secretaria / Pe. pároco

1. Data do decreto de criação da paróquia (dia e mês de 1997) e quem foi o primeiro pároco.
2. Lista dos párocos, com o período de cada um.
3. Antes de 1997 a comunidade era capela de qual paróquia? Quando começaram as missas?
4. Quando a matriz atual foi construída, inaugurada e dedicada? Quem ajudou na obra?
5. Em que ano surgiu cada capela?
6. Quem são os vigários e diáconos atuais?
7. Fotografias antigas: primeira festa da padroeira, obra da matriz, primeiras missas.

---

## Fontes

1. Franciscanos (Província São Maximiliano Kolbe), "Primeiro dia do Simpósio sobre o Jubileu…", 21/10/2024. https://franciscano.org.br/comunicacoes/noticias/primeiro-dia-do-simposio-sobre-o-jubileu-da-provincia-sao-maximiliano-maria-kolbe
2. Jornal Democrático, "História do distrito do Jardim do Ingá: Criação do distrito", 08/06/2023. https://jornaldemocratico.com.br/historia-jardim-inga/historia-do-distrito-do-jardim-do-inga-criacao-do-distrito/ (decreto: https://jornaldemocratico.com.br/wp-content/uploads/2025/11/DECRETO-CRIACAO-DISTRITO-JARDIM-INGA.pdf)
3. CNBB, Centro de Dados da Igreja Católica no Brasil, "Paróquia Nossa Senhora Aparecida (Jardim Ingá)". https://portalcdicbr.cnbb.org.br/igreja/214cf0ef-9a3b-478d-99d7-8dd08a792d51
4. Jornal Democrático, "História do Jardim do Ingá: Paróquia Nossa Senhora Aparecida", 08/06/2023. https://jornaldemocratico.com.br/historia-jardim-inga/historia-do-jardim-do-inga-paroquia-nossa-senhora-aparecida/
5. Câmara Municipal de Luziânia, Projeto de Decreto Legislativo (título honorífico ao Pe. Inaldo José Salustiano), 24/11/2020. https://sapl.luziania.go.leg.br/media/sapl/public/materialegislativa/2020/3260/pdl-_titulo_honorifico_ao_senhor_inaldo.pdf
