/* Vicente & Paquiela Advogados · conteúdo do site
   Tudo o que aparece nos canais, na vitrine das áreas e nas fichas sai daqui.
   Para trocar um texto, uma área ou o WhatsApp, edite só este arquivo.

   Linguagem informativa: sem promessa de resultado, sem caso concreto, sem valor.
   Não existe campo de preço: valor de honorário não entra na publicidade de advocacia. */
window.VP = {
  marca: 'Vicente & Paquiela Advogados',

  whatsapp: '5527997474767',
  mensagens: {
    geral: 'Olá! Vim pelo site do Vicente & Paquiela Advogados e quero tirar uma dúvida.',
    area: 'Olá! Vim pelo site e quero tirar uma dúvida sobre {area}.',      // {area} = nome da área aberta
    // a mensagem do formulário "Fale com o escritório" (nada fica guardado: ela é montada no aparelho de quem preenche)
    formulario: 'Olá! Vim pelo site do Vicente & Paquiela Advogados.\nAssunto: {assunto}\nMelhor horário para o retorno: {horario}\nNome: {nome}\nWhatsApp: {telefone}'
  },

  // formulário, etapa 2: períodos dentro do horário de atendimento (segunda a sexta, das 10h às 21h)
  retorno: ['Manhã, das 10h às 12h', 'Tarde, das 12h às 18h', 'Noite, das 18h às 21h', 'Qualquer horário, das 10h às 21h'],

  // registro da sociedade na OAB/ES (rodapé), lido no Cadastro Nacional das Sociedades de Advogados em 16/12/2026.
  // No cadastro o nome está como "Vicente e Paquiela Advogados"; o site usa "&", como o escritório se apresenta. Vazio = "a informar"
  registroSociedade: '23.004909-3558',

  // A ESTÁTUA. "sequencias": pastas onde o tocador procura o manifest.json da sequência 3D (a estátua em prata: 72 quadros no computador, 36 no celular).
  // O número de quadros e as pastas saem do manifest.json; para 72 quadros só no computador, basta o manifest dizer
  // "quadros": 72 e, para o celular, "celular": { "quadros": 36, … }.
  // O crédito do rodapé é o do modelo 3D (CC BY 4.0, obrigatório): o pôster e os quadros saem dele.
  estatua: {
    sequencias: ['assets/estatua/'],
    credito3d: { titulo: 'Femida', autor: 'Genc4ik', url: 'https://www.thingiverse.com/thing:4153723',
      licenca: 'CC BY 4.0', licencaUrl: 'https://creativecommons.org/licenses/by/4.0/', modificacao: 'Modificada: material, luz, recorte e animação.' }
  },

  // "Encontre a sua área": os temas em pílulas (rótulos neutros). Cada área diz em quais temas aparece (campo "temas").
  temas: [
    { id: 'bancos', nome: 'Bancos e crédito' },
    { id: 'viagens', nome: 'Viagens e voos' },
    { id: 'compras', nome: 'Compras e serviços' },
    { id: 'saude', nome: 'Saúde' },
    { id: 'delegacia', nome: 'Delegacia e audiência' },
    { id: 'processo', nome: 'Processo criminal' },
    { id: 'violencia', nome: 'Violência doméstica' }
  ],

  // O MAPA do bloco "O escritório" (Google Maps incorporado, sem chave) e o link "Como chegar"
  mapa: {
    incorporado: 'https://www.google.com/maps?q=R.+Dom+Lu%C3%ADs+Scortegagna,+24,+Campo+Grande,+Cariacica+-+ES&output=embed',
    rota: 'https://www.google.com/maps/dir/?api=1&destination=R.%20Dom%20Lu%C3%ADs%20Scortegagna%2C%2024%2C%20Campo%20Grande%2C%20Cariacica%2C%20ES&destination_place_id=ChIJAVLtsso5uAARueBa-rxE3k8'
  },

  // IMAGENS DE PASSAGEM (tratadas em duotono, em assets/ambiente/).
  // Enquanto o arquivo não existe, fica o espaço reservado com o nome e o tamanho mínimo.
  // (fotos do Pexels, tratadas em duotono marinho e prata e listadas em assets/ambiente/lista.json)
  passagens: [
    { id: 'escadaria', antes: 'socios', alt: '' },      // escadaria de prédio clássico
    { id: 'janela', antes: 'escritorio', alt: '' }      // luz entrando por uma janela alta
  ],
  // fundos de seção, bem apagados (cada imagem num lugar só)
  fundos: [
    { id: 'marmore', secao: 'ficha' },                  // mármore escuro atrás das placas
    { id: 'caneta', secao: 'fale' }                     // papel e caneta-tinteiro atrás do formulário
  ],

  // a frase do manifesto: *palavra* fica em itálico
  manifesto: 'Quem procura um advogado chega com *dúvidas.* É por elas que o atendimento começa.',

  // os três fatos da abertura (rótulos, sem número)
  fatos: [
    { valor: 'Consumidor', legenda: 'Bancos, companhias aéreas, cobranças, empréstimos consignados e prestação de serviços' },
    { valor: 'Criminal', legenda: 'Da delegacia e da audiência de custódia ao Tribunal de Júri' },
    { valor: 'Até 21h', legenda: 'De segunda a sexta' }
  ],

  // o perfil do escritório no Google (link da ficha do escritório)
  google: {
    ficha: 'https://www.google.com/maps/place/?q=place_id:ChIJAVLtsso5uAARueBa-rxE3k8'
  },

  instagram: 'https://www.instagram.com/vicente.paquiela/',

  // Os canais do escritório (a ficha do escritório, no index.html, mostra os mesmos dados).
  canais: [
    { rotulo: 'WhatsApp', valor: '(27) 99747-4767', tipo: 'whatsapp' },
    { rotulo: 'Instagram', valor: '@vicente.paquiela', link: 'https://www.instagram.com/vicente.paquiela/' },
    { rotulo: 'Endereço', valor: 'R. Dom Luís Scortegagna, 24, Campo Grande, Cariacica, ES',
      link: 'https://www.google.com/maps/dir/?api=1&destination=R.%20Dom%20Lu%C3%ADs%20Scortegagna%2C%2024%2C%20Campo%20Grande%2C%20Cariacica%2C%20ES&destination_place_id=ChIJAVLtsso5uAARueBa-rxE3k8' }
  ],

  // OS SÓCIOS: nome, registro e o que o próprio escritório publica sobre cada um.
  // "foto": retrato 4:5 usado no celular e no tablet (arquivos -800 e -1400). "x": posição (em % da largura) da legenda
  // sobre a foto da dupla, no computador. "notas": as linhas que aparecem embaixo do registro.
  // Lista vazia = a seção "Os sócios" e os links para ela ficam desligados.
  socios: [
    { nome: 'Dr. Vicente Júnior', registro: 'OAB/ES 27.251', area: 'Consumidor e Civil', x: 71,
      foto: 'assets/socios/vicente-junior',
      notas: [
        { texto: 'Advogado fundador' }
      ] },
    { nome: 'Dr. André Paquiela', registro: 'OAB/ES 27.858', area: 'Direito Criminal', x: 41,
      foto: 'assets/socios/andre-paquiela',
      notas: [
        { texto: 'Sócio fundador' }
      ] }
  ],
  // a foto dos dois no escritório (6240 x 4160 no original): de borda a borda no computador. Arquivos -1280, -1920, -2880 e -3840
  sociosFoto: { arquivo: 'assets/socios/dupla', larguras: [1280, 1920, 2880, 3840], largura: 3840, altura: 2560,
    alt: 'Os sócios Dr. André Paquiela, de terno escuro, e Dr. Vicente Júnior, de terno cinza, de pé numa sala do escritório' },

  // Cada capítulo tem fundo próprio ("tom": a = fundo base, b = fundo alternado) e uma capa.
  // "capa" vazia = capa tipográfica (anel de luz e o número do capítulo). Com foto institucional REAL que tenha
  // pelo menos 2x o tamanho exibido (círculo de até 620 px: mínimo 1240 x 1240), ponha o caminho em "capa" e a descrição em "capaAlt".
  capitulos: [
    { id: 'consumidor', numero: 'I', nome: 'Consumidor', tom: 'a',
      texto: 'Relações de consumo: bancos, companhias aéreas, cobranças e prestação de serviços.',
      capa: '', capaAlt: '' },
    { id: 'criminal', numero: 'II', nome: 'Criminal', tom: 'b',
      texto: 'Do acompanhamento na delegacia ao Tribunal de Júri.',
      capa: '', capaAlt: '' }
  ],

  // A ordem aqui é a ordem dos artigos (Art. 01, Art. 02…). O "id" vira o endereço da página de detalhe (#id).
  // "imagem": a foto da área no cartão da galeria (assets/areas/<id>.webp, 800 × 1066 no mínimo, sem pessoas identificáveis,
  // tratada em duotono marinho e prata). Enquanto não existe, o cartão mostra o espaço reservado com o nome e o tamanho.
  // "cores": as duas cores da área, uma clara e uma forte (o halo que acompanha o cursor e a barra de progresso do artigo).
  // O título da seção ("Nove causas de consumo, seis frentes criminais.") traz as contagens por extenso: se a lista mudar, ajuste o index.html.
  areas: [
    /* ---------- Capítulo I · Consumidor ---------- */
    { id: 'danos-morais', temas: ['compras', 'bancos'], imagem: 'assets/areas/danos-morais.webp', capitulo: 'consumidor', nome: 'Ações de Danos Morais', cores: ['#E3E8EE', '#5B7391'],
      oque: 'Ação em que a pessoa pede à Justiça a reparação de um abalo que não é financeiro, como uma ofensa à honra, à imagem ou à tranquilidade.',
      quando: [
        'Houve constrangimento ou exposição em uma relação de consumo',
        'Uma cobrança foi feita de forma insistente ou vexatória',
        'Um problema se repetiu e as tentativas de resolver não tiveram resposta'
      ] },
    { id: 'negativacao-indevida', temas: ['bancos'], imagem: 'assets/areas/negativacao-indevida.webp', capitulo: 'consumidor', nome: 'Negativação Indevida', cores: ['#E6E7EA', '#7C8794'],
      oque: 'É a inclusão do nome em cadastros de inadimplentes por uma dívida que a pessoa não reconhece, que já foi paga ou que não existe.',
      quando: [
        'O nome foi negativado por uma conta que já estava paga',
        'A cobrança é de um contrato que você não fez',
        'Um crédito foi negado e você não sabe a origem do registro'
      ] },
    { id: 'overbooking', temas: ['viagens'], imagem: 'assets/areas/overbooking.webp', capitulo: 'consumidor', nome: 'Overbooking', cores: ['#DDE6EE', '#4F7396'],
      oque: 'É a venda de mais passagens do que o número de assentos do voo, o que pode impedir o embarque de quem comprou e se apresentou no horário.',
      quando: [
        'O embarque foi negado por falta de assento',
        'A companhia mudou você de voo sem o seu pedido',
        'A espera gerou gastos com alimentação, hospedagem ou transporte'
      ] },
    { id: 'empresas-aereas', temas: ['viagens'], imagem: 'assets/areas/empresas-aereas.webp', capitulo: 'consumidor', nome: 'Problemas com Empresas Aéreas', cores: ['#E0E7EC', '#6A8BA6'],
      oque: 'Reúne as situações em que o transporte aéreo não é prestado como foi contratado, do atraso do voo ao extravio da bagagem.',
      quando: [
        'O voo atrasou ou foi cancelado',
        'A bagagem foi extraviada, danificada ou violada',
        'Há dificuldade para remarcar a passagem ou pedir reembolso'
      ] },
    { id: 'danos-materiais', temas: ['compras'], imagem: 'assets/areas/danos-materiais.webp', capitulo: 'consumidor', nome: 'Ação de Danos Materiais', cores: ['#E4E6E9', '#6B7686'],
      oque: 'Ação em que se pede a reparação de um prejuízo financeiro que pode ser demonstrado, como um gasto, uma perda ou um valor que deixou de ser recebido.',
      quando: [
        'Um produto ou serviço causou prejuízo ao seu patrimônio',
        'Você pagou por algo que não foi entregue',
        'Um bem seu foi danificado por outra pessoa ou empresa'
      ] },
    { id: 'bancos', temas: ['bancos'], imagem: 'assets/areas/bancos.webp', capitulo: 'consumidor', nome: 'Ações diversas em face de Bancos', cores: ['#DEE4EC', '#3F5673'],
      oque: 'São as ações que discutem a relação entre o cliente e a instituição financeira: contratos, tarifas, cobranças e operações feitas na conta.',
      quando: [
        'Aparecem tarifas ou cobranças que você não reconhece',
        'Há dúvida sobre as cláusulas ou os juros de um contrato',
        'Foram feitas operações na conta ou no cartão sem a sua autorização'
      ] },
    { id: 'erro-medico', temas: ['saude'], imagem: 'assets/areas/erro-medico.webp', capitulo: 'consumidor', nome: 'Erro Médico', cores: ['#EBE3E1', '#94655F'],
      oque: 'É a discussão sobre a responsabilidade de profissionais, clínicas ou hospitais quando um atendimento de saúde pode ter causado dano ao paciente.',
      quando: [
        'Um procedimento teve resultado diferente do que foi informado',
        'Houve complicações e faltou explicação sobre o que aconteceu',
        'Você quer entender o que consta no prontuário'
      ] },
    { id: 'emprestimo-consignado', temas: ['bancos'], imagem: 'assets/areas/emprestimo-consignado.webp', capitulo: 'consumidor', nome: 'Fraude em Empréstimo Consignado', cores: ['#E2E6EC', '#566C8C'],
      oque: 'Acontece quando um empréstimo com desconto direto no salário ou no benefício é registrado sem que a pessoa tenha contratado ou autorizado.',
      quando: [
        'Apareceu um desconto desconhecido no benefício ou no contracheque',
        'Entrou na conta o valor de um empréstimo que você não pediu',
        'Existe um contrato em seu nome que você não assinou'
      ] },
    { id: 'prestacao-de-servicos', temas: ['compras'], imagem: 'assets/areas/prestacao-de-servicos.webp', capitulo: 'consumidor', nome: 'Falha na Prestação de Serviços', cores: ['#E5E8EA', '#7B8A93'],
      oque: 'Ocorre quando um serviço contratado não é entregue como combinado, é prestado com defeito ou é interrompido sem motivo.',
      quando: [
        'O serviço foi pago e não foi realizado',
        'A cobrança continuou depois do cancelamento',
        'Há interrupções frequentes em serviços como telefonia, internet ou energia'
      ] },

    /* ---------- Capítulo II · Criminal ---------- */
    { id: 'audiencia-de-custodia', temas: ['delegacia'], imagem: 'assets/areas/audiencia-de-custodia.webp', capitulo: 'criminal', nome: 'Audiência de Custódia', cores: ['#DCE2EA', '#34495F'],
      oque: 'É a apresentação da pessoa presa a um juiz, logo depois da prisão, para avaliar se ela foi legal e se deve ser mantida.',
      quando: [
        'Um familiar ou conhecido acabou de ser preso',
        'Você quer saber como a audiência funciona e quem participa',
        'A família precisa de orientação sobre os próximos passos'
      ] },
    { id: 'delegacias', temas: ['delegacia'], imagem: 'assets/areas/delegacias.webp', capitulo: 'criminal', nome: 'Acompanhamento em Delegacias e instâncias Administrativas', cores: ['#E1E4E8', '#55657A'],
      oque: 'É a presença do advogado ao lado da pessoa em depoimentos, registros de ocorrência e procedimentos em delegacias ou órgãos administrativos.',
      quando: [
        'Você foi intimado a prestar depoimento',
        'É preciso registrar uma ocorrência e você quer orientação',
        'Há um procedimento em andamento em um órgão administrativo'
      ] },
    { id: 'liberdades-provisorias', temas: ['delegacia', 'processo'], imagem: 'assets/areas/liberdades-provisorias.webp', capitulo: 'criminal', nome: 'Liberdades Provisórias', cores: ['#DFE6EB', '#5E7F97'],
      oque: 'É o pedido para que a pessoa presa responda ao processo em liberdade, com ou sem fiança e outras medidas definidas pelo juiz.',
      quando: [
        'Houve uma prisão em flagrante',
        'A família quer entender as condições para responder em liberdade',
        'O juiz fixou medidas e há dúvida sobre como cumpri-las'
      ] },
    { id: 'tribunal-de-juri', temas: ['processo'], imagem: 'assets/areas/tribunal-de-juri.webp', capitulo: 'criminal', nome: 'Tribunal de Júri', cores: ['#E9E1DF', '#8A5650'],
      oque: 'É o julgamento feito por cidadãos sorteados, os jurados, reservado aos crimes dolosos contra a vida.',
      quando: [
        'Há um processo que será julgado pelo júri',
        'Você quer entender as fases desse tipo de processo',
        'A família busca acompanhamento durante o julgamento'
      ] },
    { id: 'processos-penais', temas: ['processo', 'delegacia'], imagem: 'assets/areas/processos-penais.webp', capitulo: 'criminal', nome: 'Instauração de Processos Penais', cores: ['#DDE3EB', '#46607F'],
      oque: 'É o início formal de uma apuração ou de um processo criminal, por meio de notícia-crime, representação ou queixa-crime.',
      quando: [
        'Você foi vítima de um crime e quer saber como proceder',
        'É preciso apresentar uma queixa-crime ou uma representação',
        'Um inquérito foi aberto e você quer acompanhar o andamento'
      ] },
    { id: 'maria-da-penha', temas: ['violencia'], imagem: 'assets/areas/maria-da-penha.webp', capitulo: 'criminal', nome: 'Maria da Penha', cores: ['#E2E5EA', '#6C7C93'],
      oque: 'É a lei que trata da violência doméstica e familiar contra a mulher e prevê medidas protetivas de urgência.',
      quando: [
        'Há uma situação de violência doméstica ou familiar',
        'Você quer entender como funcionam as medidas protetivas',
        'Você foi intimado em um procedimento baseado nessa lei'
      ] }
  ]
};
