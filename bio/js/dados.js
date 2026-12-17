/* Vicente Júnior · página de links · DADOS PUBLICADOS
   Tudo o que aparece na página sai daqui. O painel edita uma cópia destes dados; publicar gera de novo
   o HTML estático da página a partir deles.
   - Os blocos do meio aparecem na ordem da lista "blocos"; "visivel: false" esconde sem apagar.
   - Nos títulos, a palavra entre asteriscos sai em itálico: "Onde eu *atuo.*".
   - Imagens: caminho relativo à página ou uma imagem embutida (data:), com largura e altura reais.
   - O registro na OAB é obrigatório e fixo: o painel mostra, mas não deixa mudar. */
window.VJ_DADOS = {
  versao: 1,
  perfil: {
    nome: 'Vicente Júnior',
    profissao: 'Advogado',
    linha: 'Advogado, empreendedor, palestrante e escritor.',
    oab: 'OAB/ES 27.251',
    retrato: { src: 'assets/retrato.webp', largura: 653, altura: 1041, alt: 'Vicente Júnior de pé, de frente, de terno cinza de três peças e gravata escura.' }
  },
  principal: {
    visivel: true,
    texto: 'Falar no WhatsApp',
    numero: '5527997474767',
    mensagem: 'Olá, Dr. Vicente! Vim pela sua página de links.'
  },
  blocos: [
    {
      id: 'frentes', tipo: 'frentes', visivel: true,
      etiqueta: 'Atuação', titulo: 'Onde eu *atuo.*',
      itens: ['Advocacia', 'Empreendedorismo', 'Palestras', 'Livros']
    },
    {
      id: 'ensina', tipo: 'cursos', visivel: true,
      etiqueta: 'Cursos e livro', titulo: 'O que eu *ensino.*',
      itens: [
        { nome: 'Máquina de Arrematação', tipo: 'Curso online', assunto: 'Leilões de imóveis',
          link: 'https://hotmart.com/pt-br/marketplace/produtos/maquina-de-arrematacao-os-segredos-dos-leiloes-de-imoveis/A78937148K',
          capa: { src: 'assets/capa-maquina.webp', largura: 291, altura: 388 } },
        { nome: 'Método Holmes 2.0', tipo: 'Curso online', assunto: 'Google Ads para advogados',
          link: 'https://hotmart.com/pt-br/marketplace/produtos/metodo-holmes-2-0/S81261319C',
          capa: { src: 'assets/capa-holmes.webp', largura: 298, altura: 397 } },
        { nome: 'Método Lobo do WhatsApp', tipo: 'Curso online', assunto: 'Atendimento e vendas pelo WhatsApp',
          link: 'https://hotmart.com/pt-br/marketplace/produtos/metodo-lobo-do-whatsapp/B78012516O',
          capa: null },
        { nome: 'As 8 Prisões do Advogado', tipo: 'Livro', assunto: '',
          link: 'https://hotmart.com/pt-br/marketplace/produtos/as-8-prisoes-do-advogado-encontre-as-chaves-para-libertar-seu-advogado-empreededor/P72441097L',
          capa: { src: 'assets/capa-8-prisoes.webp', largura: 420, altura: 560 } }
      ]
    },
    {
      id: 'assistir', tipo: 'videos', visivel: true,
      etiqueta: 'Vídeos', titulo: 'Para *assistir.*',
      itens: [
        { titulo: 'Menor de idade dirigindo! Quem paga pelos prejuízos?', origem: 'Instagram',
          link: 'https://www.instagram.com/reel/DgqWXkDTxTB/', mini: { src: 'assets/video-reel.webp', largura: 214, altura: 268 } },
        { titulo: 'Comprou o carro de leilão sem saber?', origem: 'Canal do escritório',
          link: 'https://www.youtube.com/watch?v=2oGQvyzlE2c', mini: { src: 'assets/video-leilao.webp', largura: 252, altura: 315 } },
        { titulo: 'Golpe do Falso Financiamento! Cuidado!!', origem: 'Canal do escritório',
          link: 'https://www.youtube.com/watch?v=YK-EgHJlr1E', mini: { src: 'assets/video-financiamento.webp', largura: 252, altura: 315 } },
        { titulo: 'Uma loja de carro tentou derrubar esse vídeo - Não financie seu carro antes de assistir até o final', origem: 'Canal do escritório',
          link: 'https://www.youtube.com/watch?v=0fbLvG6-EFI', mini: { src: 'assets/video-loja.webp', largura: 252, altura: 315 } }
      ]
    },
    {
      id: 'escritorio', tipo: 'escritorio', visivel: true,
      etiqueta: 'O meu escritório', nome: 'Vicente & Paquiela', complemento: 'Advogados',
      texto: 'Direito do consumidor e criminal em Campo Grande, Cariacica.',
      botao: 'Ver o site', link: '../'
    },
    {
      id: 'redes', tipo: 'redes', visivel: true,
      etiqueta: 'Redes', titulo: 'Onde me *acompanhar.*',
      itens: [
        { rede: 'Instagram', endereco: '@dr.vicenteadvogado', seguidores: '46 mil', link: 'https://www.instagram.com/dr.vicenteadvogado/' },
        { rede: 'YouTube do escritório', endereco: '@vicentepaquielaadvogados', seguidores: '', link: 'https://www.youtube.com/@vicentepaquielaadvogados' }
      ]
    }
  ],
  chamada: {
    visivel: true,
    titulo: 'Fale *comigo.*',
    botao: 'Enviar mensagem'
  }
};
