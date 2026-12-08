/* ==========================================================================
   Manager Soccer Cards — Brazilian Portuguese Football Data & Events
   ========================================================================== */

(function (global) {
  'use strict';

  const CLUBS = [
    {
      id: 'real_paulistano',
      name: 'Real Paulistano',
      short: 'Paulistano',
      abbr: 'RPA',
      stadium: 'Arena Barra Funda',
      primary: '#1c2541',
      secondary: '#d4a338',
      accent: '#ffffff',
      pattern: 'sash',
      shape: 'shield',
      stars: 3,
      atk: 79,
      def: 76,
      start: { j: 16, v: 9, e: 4, d: 3, gp: 26, gc: 14 } // 31 pts
    },
    {
      id: 'estrelas_minas',
      name: 'Estrela de Minas',
      short: 'Estrela MG',
      abbr: 'EMG',
      stadium: 'Estádio Pampulha Velha',
      primary: '#1f4e79',
      secondary: '#ffffff',
      accent: '#f2ca63',
      pattern: 'stripes',
      shape: 'classic',
      stars: 2,
      atk: 76,
      def: 75,
      start: { j: 16, v: 8, e: 5, d: 3, gp: 23, gc: 14 } // 29 pts
    },
    {
      id: 'sport_recife_norte',
      name: 'Sport Recife Norte',
      short: 'Recife N.',
      abbr: 'SRN',
      stadium: 'Ilha do Sol',
      primary: '#9e1b1e',
      secondary: '#1c1c1c',
      accent: '#f2ca63',
      pattern: 'hoops',
      shape: 'shield',
      stars: 2,
      atk: 74,
      def: 72,
      start: { j: 16, v: 8, e: 3, d: 5, gp: 22, gc: 17 } // 27 pts
    },
    {
      id: 'ponte_dourada',
      name: 'Ponte Dourada',
      short: 'Ponte Dour.',
      abbr: 'PDO',
      stadium: 'Majestoso do Parque',
      primary: '#785114',
      secondary: '#f2ca63',
      accent: '#ffffff',
      pattern: 'chevron',
      shape: 'round',
      stars: 1,
      atk: 71,
      def: 71,
      start: { j: 16, v: 7, e: 4, d: 5, gp: 19, gc: 16 } // 25 pts
    },
    {
      id: 'baia_verde',
      name: 'Baía Verde F.C.',
      short: 'Baía Verde',
      abbr: 'BVE',
      stadium: 'Fonte Nova Antiga',
      primary: '#156b46',
      secondary: '#e8f5e9',
      accent: '#f2ca63',
      pattern: 'halved',
      shape: 'classic',
      stars: 1,
      atk: 70,
      def: 69,
      start: { j: 16, v: 6, e: 5, d: 5, gp: 18, gc: 16 } // 23 pts
    },
    {
      id: 'operario_parana',
      name: 'Operário do Sul',
      short: 'Operário',
      abbr: 'OPS',
      stadium: 'Vila Operária',
      primary: '#2c2c2c',
      secondary: '#e5e5e5',
      accent: '#d4a338',
      pattern: 'stripes',
      shape: 'shield',
      stars: 1,
      atk: 69,
      def: 68,
      start: { j: 16, v: 6, e: 4, d: 6, gp: 17, gc: 17 } // 22 pts
    },
    {
      id: 'juventude_goias',
      name: 'Juventude Cerrado',
      short: 'Cerrado',
      abbr: 'JCE',
      stadium: 'Serra Dourada Sul',
      primary: '#2f6e27',
      secondary: '#f7d147',
      accent: '#ffffff',
      pattern: 'sash',
      shape: 'diamond',
      stars: 1,
      atk: 67,
      def: 68,
      start: { j: 16, v: 5, e: 6, d: 5, gp: 16, gc: 16 } // 21 pts
    },
    {
      id: 'maritimo_ceara',
      name: 'Marítimo Leste',
      short: 'Marítimo',
      abbr: 'MLE',
      stadium: 'Arena Jangada',
      primary: '#146185',
      secondary: '#f4a261',
      accent: '#ffffff',
      pattern: 'hoops',
      shape: 'round',
      stars: 1,
      atk: 66,
      def: 67,
      start: { j: 16, v: 5, e: 5, d: 6, gp: 15, gc: 16 } // 20 pts (8º - linha de corte!)
    },
    {
      id: 'ferroviaria_sul',
      name: 'Ferroviária do Sul',
      short: 'Ferroviária',
      abbr: 'FDS',
      stadium: 'Estádio dos Trilhos',
      primary: '#6f1d28',
      secondary: '#f2e5d5',
      accent: '#f2ca63',
      pattern: 'cross',
      shape: 'classic',
      stars: 1,
      atk: 66,
      def: 66,
      playable: true,
      startBudget: 65,
      startMorale: 50,
      startBoard: 48,
      pitchDesc: 'Elenco experiente e diretoria exigente a um passo de sair do Z-4.',
      start: { j: 16, v: 4, e: 5, d: 7, gp: 14, gc: 18 } // 17 pts (9º - Z-4)
    },
    {
      id: 'atletico_vila_nova',
      name: 'Atlético Vila Nova',
      short: 'Vila Nova',
      abbr: 'AVN',
      stadium: 'Estádio da Várzea',
      primary: '#1b5e38',
      secondary: '#f2ca63',
      accent: '#ffffff',
      pattern: 'stripes',
      shape: 'shield',
      stars: 1,
      atk: 65,
      def: 65,
      playable: true,
      startBudget: 60,
      startMorale: 54,
      startBoard: 52,
      pitchDesc: 'Clube tradicional do interior apostando na base para escapar da degola.',
      start: { j: 16, v: 4, e: 4, d: 8, gp: 13, gc: 19 } // 16 pts (10º - Z-4)
    },
    {
      id: 'ec_guanabara',
      name: 'E.C. Guanabara',
      short: 'Guanabara',
      abbr: 'ECG',
      stadium: 'Estádio Baía Azul',
      primary: '#8f2222',
      secondary: '#1d3557',
      accent: '#ffffff',
      pattern: 'halved',
      shape: 'shield',
      stars: 2,
      atk: 67,
      def: 63,
      playable: true,
      startBudget: 50,
      startMorale: 48,
      startBoard: 46,
      pitchDesc: 'Camisa pesada, torcida apaixonada e pouco dinheiro em caixa.',
      start: { j: 16, v: 4, e: 3, d: 9, gp: 15, gc: 23 } // 15 pts (11º - Z-4)
    },
    {
      id: 'uniao_serrana',
      name: 'União Serrana',
      short: 'U. Serrana',
      abbr: 'USE',
      stadium: 'Colina dos Pinheiros',
      primary: '#4b3b75',
      secondary: '#e0d6ff',
      accent: '#f2ca63',
      pattern: 'chevron',
      shape: 'round',
      stars: 0,
      atk: 62,
      def: 63,
      start: { j: 16, v: 3, e: 4, d: 9, gp: 11, gc: 22 } // 13 pts (12º - Z-4)
    }
  ];

  const SCORERS_POOL = [
    'Léo Bahia', 'Kauã Silva', 'Renato Gaúcho Jr.', 'Mateus Peixoto',
    'Caio Paulista', 'Diego Souza Neto', 'Thiago Rocha', 'Vitor Hugo',
    'Bruno César', 'Gabriel Moura', 'Lucas Pratto', 'Pedro Henrique'
  ];

  // 14 distinct weekly management dilemmas (each run draws 6 without repeats)
  const DILEMMAS = [
    {
      id: 'd_joia_base',
      stickerNo: 'FIGURINHA #007',
      category: 'BASE & PROMESSA',
      portrait: 'youth_striker',
      title: 'A Joia da Base Pede Passagem',
      desc: 'Luanzinho, artilheiro do Sub-20, pede uma chance real hoje. O centroavante veterano avisa que não quer perder vaga sem conversa.',
      optionA: {
        label: 'Prometer minutos a Luanzinho',
        hint: 'Moral +8 • Diretoria +4 • Promessa para o intervalo',
        effects: { budget: 0, morale: 8, board: 4 },
        promiseFlag: 'promessa_joia_base',
        promiseLabel: 'Dar minutos ao jovem Luanzinho',
        matchMod: { atk1: 1, def1: 0 },
        consequence: 'Você prometeu ao garoto que ele entraria hoje. O vestiário está de olho.'
      },
      optionB: {
        label: 'Blindar o veterano camisa 9',
        hint: 'Moral -4 • Diretoria +2 • Solidez no 1º tempo',
        effects: { budget: 0, morale: -4, board: 2 },
        promiseFlag: 'veterano_blindado',
        promiseLabel: 'Manter confiança no camisa 9 veterano',
        matchMod: { atk1: 0, def1: 2 },
        consequence: 'O veterano agradeceu o respaldo, mas os jovens ficaram cabisbaixos.'
      }
    },
    {
      id: 'd_bicho_vitoria',
      stickerNo: 'FIGURINHA #012',
      category: 'FINANÇAS',
      portrait: 'treasurer',
      title: 'Prêmio por Vitória (Bicho)',
      desc: 'O capitão bate à porta pedindo um bicho especial para incendiar o elenco na luta contra o Z-4. O tesoureiro balança a cabeça.',
      optionA: {
        label: 'Prometer R$ 20 mil de bicho',
        hint: 'Orçamento -20 mil • Moral +12 • Promessa de entrega',
        effects: { budget: -20, morale: 12, board: -3 },
        promiseFlag: 'bicho_prometido',
        promiseLabel: 'Pagar bicho dobrado pela vitória',
        matchMod: { atk1: 3, def1: 1 },
        consequence: 'O vestiário explodiu de empolgação; a diretoria cobrou resultado imediato.'
      },
      optionB: {
        label: 'Segurar o caixa e cobrar honra',
        hint: 'Orçamento +5 mil • Moral -7 • Diretoria +6',
        effects: { budget: 5, morale: -7, board: 6 },
        promiseFlag: null,
        matchMod: { atk1: -1, def1: 1 },
        consequence: 'O caixa agradeceu a disciplina, mas faltou faísca no treino de sexta.'
      }
    },
    {
      id: 'd_ingresso_popular',
      stickerNo: 'FIGURINHA #019',
      category: 'TORCIDA',
      portrait: 'supporter',
      title: 'Portões Abertos ou Bilheteria Cheia?',
      desc: 'A organizada pede ingressos a R$ 10 para lotar o estádio. O departamento financeiro quer preço cheio para pagar salários.',
      optionA: {
        label: 'Ingressos populares a R$ 10',
        hint: 'Orçamento -10 mil • Moral +10 • Diretoria -2',
        effects: { budget: -10, morale: 10, board: -2 },
        promiseFlag: 'estadio_lotado',
        promiseLabel: 'Caldeirão lotado apoiando o time',
        matchMod: { atk1: 2, def1: 2 },
        consequence: 'As arquibancadas tremem com 25 mil vozes empurrando o time.'
      },
      optionB: {
        label: 'Manter ingresso caro e fazer caixa',
        hint: 'Orçamento +18 mil • Moral -6 • Diretoria +5',
        effects: { budget: 18, morale: -6, board: 5 },
        promiseFlag: null,
        matchMod: { atk1: -1, def1: 0 },
        consequence: 'Contas em dia, mas o estádio tem claros vazios e vaias impacientes.'
      }
    },
    {
      id: 'd_goleiro_inseguro',
      stickerNo: 'FIGURINHA #023',
      category: 'ESCALAÇÃO',
      portrait: 'goalkeeper',
      title: 'Crise na Camisa 1',
      desc: 'O goleiro titular falhou feio no último jogo e dormiu mal. O reserva imediato tem 20 anos e nunca jogou sob pressão.',
      optionA: {
        label: 'Dar voto de confiança ao titular',
        hint: 'Moral +5 • Diretoria -3 • Risco sob as traves',
        effects: { budget: 0, morale: 5, board: -3 },
        promiseFlag: 'goleiro_titular',
        promiseLabel: 'Segurar o goleiro experiente',
        matchMod: { atk1: 0, def1: -1 },
        consequence: 'O titular entrou emocionado pelo apoio, mas qualquer chute assusta.'
      },
      optionB: {
        label: 'Lançar o goleiro reserva na fogueira',
        hint: 'Moral -5 • Diretoria +5 • Reflexos novos',
        effects: { budget: 0, morale: -5, board: 5 },
        promiseFlag: 'goleiro_garoto',
        promiseLabel: 'Apostar no goleiro reserva',
        matchMod: { atk1: 0, def1: 2 },
        consequence: 'Troca ousada! A zaga precisa proteger o estreante no 1º tempo.'
      }
    },
    {
      id: 'd_dm_infiltracao',
      stickerNo: 'FIGURINHA #028',
      category: 'DEPTO. MÉDICO',
      portrait: 'doctor',
      title: 'Meia-Armador no Limite Físico',
      desc: 'Seu camisa 10 sente a posterior da coxa. O médico diz que ele aguenta um tempo se for poupado depois — ou pode descansar já.',
      optionA: {
        label: 'Escalar o camisa 10 desde o início',
        hint: 'Moral +4 • Diretoria +3 • Ataque +3 no 1º tempo',
        effects: { budget: 0, morale: 4, board: 3 },
        promiseFlag: 'camisa10_no_sacrificio',
        promiseLabel: 'Cuidar da carga do camisa 10',
        matchMod: { atk1: 3, def1: 0 },
        consequence: 'O maestro joga no sacrifício, mas você precisará decidir sobre ele no intervalo.'
      },
      optionB: {
        label: 'Poupar e investir em fisioterapia',
        hint: 'Orçamento -8 mil • Moral -2 • Mais fôlego depois',
        effects: { budget: -8, morale: -2, board: 0 },
        promiseFlag: null,
        matchMod: { atk1: -2, def1: 1 },
        consequence: 'Sem o camisa 10, o time marca firme mas cria menos no 1º tempo.'
      }
    },
    {
      id: 'd_treino_fechado',
      stickerNo: 'FIGURINHA #031',
      category: 'DIRETORIA',
      portrait: 'director',
      title: 'Conselheiro Quer Escalar o Time',
      desc: 'Um diretor influente sugere trocar seu volante marcador por um atacante contratado por ele. Recusar pode custar apoio político.',
      optionA: {
        label: 'Bater o pé: quem escala é o técnico',
        hint: 'Moral +9 • Diretoria -10 • Grupo fechado com você',
        effects: { budget: 0, morale: 9, board: -10 },
        promiseFlag: 'autoridade_tecnica',
        promiseLabel: 'Defender autonomia do vestiário',
        matchMod: { atk1: 1, def1: 2 },
        consequence: 'O elenco vibrou com sua postura firme, mas a cúpula torceu o nariz.'
      },
      optionB: {
        label: 'Acatar a sugestão do conselheiro',
        hint: 'Moral -8 • Diretoria +10 • Orçamento +8 mil',
        effects: { budget: 8, morale: -8, board: 10 },
        promiseFlag: null,
        matchMod: { atk1: 2, def1: -3 },
        consequence: 'A diretoria sorriu e liberou verba, mas o meio-campo ficou exposto.'
      }
    },
    {
      id: 'd_patrocinio_emergencia',
      stickerNo: 'FIGURINHA #034',
      category: 'FINANÇAS',
      portrait: 'treasurer',
      title: 'Patrocínio Relâmpago na Manga',
      desc: 'Uma marca local oferece R$ 24 mil para estampar a camisa, mas exige gravação comercial na véspera do jogo, tirando o último treino.',
      optionA: {
        label: 'Aceitar os R$ 24 mil e gravar hoje',
        hint: 'Orçamento +24 mil • Moral -6 • Diretoria +7',
        effects: { budget: 24, morale: -6, board: 7 },
        promiseFlag: null,
        matchMod: { atk1: -1, def1: -1 },
        consequence: 'Dinheiro novo no cofre, porém o time perdeu o ajuste de bola parada.'
      },
      optionB: {
        label: 'Recusar e focar 100% no campo',
        hint: 'Moral +6 • Diretoria -5 • Preparação afiada',
        effects: { budget: 0, morale: 6, board: -5 },
        promiseFlag: null,
        matchMod: { atk1: 2, def1: 2 },
        consequence: 'Treino tático perfeito de bola parada antes da decisão.'
      }
    },
    {
      id: 'd_capitao_suspenso',
      stickerNo: 'FIGURINHA #039',
      category: 'VESTIÁRIO',
      portrait: 'captain',
      title: 'A Braçadeira de Capitão',
      desc: 'O xerife da zaga volta de lesão querendo a faixa. O volante interino vem liderando bem o vestiário na crise.',
      optionA: {
        label: 'Devolver a faixa ao zagueiro xerife',
        hint: 'Diretoria +5 • Defesa +2 • Moral -3',
        effects: { budget: 0, morale: -3, board: 5 },
        promiseFlag: null,
        matchMod: { atk1: 0, def1: 2 },
        consequence: 'Voz grossa na área defensiva organiza a linha de quatro.'
      },
      optionB: {
        label: 'Manter a faixa com o volante da casa',
        hint: 'Moral +8 • Diretoria -2 • Meio combativo',
        effects: { budget: 0, morale: 8, board: -2 },
        promiseFlag: null,
        matchMod: { atk1: 1, def1: 1 },
        consequence: 'O grupo enxergou meritocracia na escolha do treinador.'
      }
    },
    {
      id: 'd_espiao_adversario',
      stickerNo: 'FIGURINHA #042',
      category: 'BASTIDORES',
      portrait: 'coach_assistant',
      title: 'Relatório de Olheiro do Rival',
      desc: 'Seu auxiliar conseguiu análises detalhadas das jogadas ensaiadas do adversário, mas o software e diárias custam caro.',
      optionA: {
        label: 'Contratar o pacote tático (R$ 12 mil)',
        hint: 'Orçamento -12 mil • Defesa +3 • Ataque +1',
        effects: { budget: -12, morale: 3, board: 2 },
        promiseFlag: 'mapa_tatico',
        promiseLabel: 'Explorar fraqueza mapeada no rival',
        matchMod: { atk1: 1, def1: 3 },
        consequence: 'Você entra sabendo exatamente por onde o rival ataca.'
      },
      optionB: {
        label: 'Confiar na leitura à moda antiga',
        hint: 'Orçamento +4 mil • Moral +2 • Sem custo extra',
        effects: { budget: 4, morale: 2, board: 0 },
        promiseFlag: null,
        matchMod: { atk1: 0, def1: 0 },
        consequence: 'Preleção simples na base da garra e do quadro negro.'
      }
    },
    {
      id: 'd_churrasco_uniao',
      stickerNo: 'FIGURINHA #045',
      category: 'VESTIÁRIO',
      portrait: 'midfielder',
      title: 'Clima Tenso na Concentração',
      desc: 'Dois setores do elenco estão sem se falar após erros defensivos. Um churrasco de confraternização pode quebrar o gelo — ou parecer moleza.',
      optionA: {
        label: 'Liberar churrasco e roda de conversa',
        hint: 'Orçamento -6 mil • Moral +11 • Diretoria -4',
        effects: { budget: -6, morale: 11, board: -4 },
        promiseFlag: null,
        matchMod: { atk1: 2, def1: 0 },
        consequence: 'O vestiário voltou a rir junto, mesmo com cara feia de alguns dirigentes.'
      },
      optionB: {
        label: 'Impor concentração fechada e silêncio',
        hint: 'Moral -6 • Diretoria +7 • Foco defensivo',
        effects: { budget: 0, morale: -6, board: 7 },
        promiseFlag: null,
        matchMod: { atk1: -1, def1: 3 },
        consequence: 'Disciplina militar: menos alegria, mais concentração na marcação.'
      }
    },
    {
      id: 'd_gramado_pesado',
      stickerNo: 'FIGURINHA #051',
      category: 'ESTRATÉGIA',
      portrait: 'coach_assistant',
      title: 'Previsão de Temporal na Hora do Jogo',
      desc: 'A meteorologia prevê chuva forte. Você pode treinar ligação direta com dois centroavantes ou insistir no toque curto.',
      optionA: {
        label: 'Apostar em bola longa e jogo físico',
        hint: 'Moral +3 • Defesa +2 • Estilo direto',
        effects: { budget: 0, morale: 3, board: 2 },
        promiseFlag: null,
        matchMod: { atk1: 1, def1: 2 },
        consequence: 'Chuteiras de trava alta prontas para a batalha na poça.'
      },
      optionB: {
        label: 'Manter toque de bola e velocidade',
        hint: 'Moral +4 • Diretoria +1 • Risco na lama',
        effects: { budget: 0, morale: 4, board: 1 },
        promiseFlag: null,
        matchMod: { atk1: 2, def1: -1 },
        consequence: 'Se o gramado resistir, os pontas terão espaço de sobra.'
      }
    },
    {
      id: 'd_atraso_salario',
      stickerNo: 'FIGURINHA #056',
      category: 'FINANÇAS',
      portrait: 'director',
      title: 'Direito de Imagem Atrasado',
      desc: 'Venceu uma parcela dos direitos de imagem. Pagar agora seca o orçamento; parcelar irrita os líderes do elenco.',
      optionA: {
        label: 'Quitar tudo agora (R$ 18 mil)',
        hint: 'Orçamento -18 mil • Moral +10 • Diretoria +3',
        effects: { budget: -18, morale: 10, board: 3 },
        promiseFlag: null,
        matchMod: { atk1: 2, def1: 1 },
        consequence: 'Sem dívidas no vestiário, o foco volta 100% para os três pontos.'
      },
      optionB: {
        label: 'Renegociar para depois do campeonato',
        hint: 'Orçamento +6 mil • Moral -9 • Diretoria +4',
        effects: { budget: 6, morale: -9, board: 4 },
        promiseFlag: 'salario_prometido',
        promiseLabel: 'Compensar elenco pela renegociação',
        matchMod: { atk1: -1, def1: -1 },
        consequence: 'Os atletas aceitaram a contragosto, exigindo resultado em campo.'
      }
    },
    {
      id: 'd_treino_penaltis',
      stickerNo: 'FIGURINHA #060',
      category: 'VESTIÁRIO',
      portrait: 'veteran_striker',
      title: 'Duelo pelo Comando das Bolas Paradas',
      desc: 'O veterano batedor de faltas perdeu duas cobranças seguidas, e o lateral esquerdo quer assumir as faltas e pênaltis.',
      optionA: {
        label: 'Passar as bolas paradas ao lateral',
        hint: 'Moral +2 • Ataque +2 • Veterano mordido',
        effects: { budget: 0, morale: 2, board: 2 },
        promiseFlag: null,
        matchMod: { atk1: 2, def1: 0 },
        consequence: 'Pé esquerdo calibrado nas faltas laterais!'
      },
      optionB: {
        label: 'Manter a hierarquia do veterano',
        hint: 'Moral +4 • Diretoria +2 • Experiência',
        effects: { budget: 0, morale: 4, board: 2 },
        promiseFlag: null,
        matchMod: { atk1: 1, def1: 1 },
        consequence: 'O veterano treinou 40 faltas depois do expediente para provar valor.'
      }
    },
    {
      id: 'd_proposta_exterior',
      stickerNo: 'FIGURINHA #064',
      category: 'DIRETORIA',
      portrait: 'midfielder',
      title: 'Sondagem pelo Ponta Velocista',
      desc: 'Um clube de fora sondou seu ponta titular. Vender parte do passe traz R$ 28 mil imediatos, mas pode abalar o foco dele hoje.',
      optionA: {
        label: 'Fechar o acordo financeiro (+R$ 28 mil)',
        hint: 'Orçamento +28 mil • Diretoria +8 • Moral -7',
        effects: { budget: 28, morale: -7, board: 8 },
        promiseFlag: null,
        matchMod: { atk1: -2, def1: 0 },
        consequence: 'Caixa reforçado para o fim do ano, mas o ponta parece com a cabeça longe.'
      },
      optionB: {
        label: 'Travar conversa até escapar do Z-4',
        hint: 'Moral +7 • Diretoria -5 • Ponta ligado',
        effects: { budget: 0, morale: 7, board: -5 },
        promiseFlag: null,
        matchMod: { atk1: 2, def1: 0 },
        consequence: 'O ponta prometeu correr o dobro para valorizar o clube na Série A.'
      }
    }
  ];

  // Halftime tactical decisions keyed by promiseFlag or match state ('behind', 'tied', 'ahead')
  const HALFTIME_PROMISES = {
    promessa_joia_base: {
      portrait: 'youth_striker',
      title: 'Hora da Verdade: A Joia ou o Veterano?',
      descByState: {
        behind: 'Atrás no placar, a torcida pede ousadia. Você prometeu minutos ao jovem Luanzinho — vai colocá-lo agora ou confiar na experiência do veterano?',
        tied: 'Tudo igual no intervalo! Luanzinho aquece na beira do campo lembrando da sua promessa, enquanto o veterano pede mais 20 minutos.',
        ahead: 'Você está na frente! É o cenário ideal para cumprir a promessa e soltar Luanzinho nos contra-ataques, ou fechar o time com o veterano.'
      },
      optionA: {
        label: 'Lançar o jovem Luanzinho no 2º tempo',
        hint: 'Cumpre promessa • Ataque +3 • Moral +6 depois do jogo',
        atk2: 3,
        def2: -1,
        promiseResolution: 'kept',
        carryOver: {
          text: 'Promessa cumprida: Luanzinho ganhou confiança e o vestiário abraçou o projeto (+1 Ataque e +6 Moral na próxima semana).',
          nextAtk: 1,
          nextDef: 0,
          nextMorale: 6,
          nextBoard: 4
        }
      },
      optionB: {
        label: 'Manter o veterano camisa 9 em campo',
        hint: 'Quebra promessa • Defesa +2 • Risco no vestiário',
        atk2: 0,
        def2: 2,
        promiseResolution: 'broken',
        carryOver: {
          text: 'Promessa quebrada: Luanzinho ficou frustrado no banco e a base cobrou espaço (-7 Moral na próxima semana).',
          nextAtk: 0,
          nextDef: 1,
          nextMorale: -7,
          nextBoard: 0
        }
      }
    },
    bicho_prometido: {
      portrait: 'captain',
      title: 'Vestiário Cobra a Raça do Bicho',
      descByState: {
        behind: 'O time está perdendo e o bicho prometido pesa no caixa. Vai liberar o time para o tudo ou nada ou organizar a defesa para buscar o empate?',
        tied: 'Empate no intervalo! Os jogadores lembram do bicho combinado e querem ir para cima buscar os 3 pontos.',
        ahead: 'Vantagem no placar e bicho encaminhado! Você segura o resultado com marcação alta ou recua para garantir?'
      },
      optionA: {
        label: 'Ir para cima buscar a vitória',
        hint: 'Ataque +4 • Defesa -2 • Postura agressiva',
        atk2: 4,
        def2: -2,
        promiseResolution: 'kept',
        carryOver: {
          text: 'Entrega máxima: o elenco sentiu que você joga junto pela vitória (+5 Moral na próxima semana).',
          nextAtk: 1,
          nextDef: 0,
          nextMorale: 5,
          nextBoard: 2
        }
      },
      optionB: {
        label: 'Compactar linhas e jogar por uma bola',
        hint: 'Defesa +3 • Ataque -1 • Controle de risco',
        atk2: -1,
        def2: 3,
        promiseResolution: 'kept',
        carryOver: {
          text: 'Disciplina tática no 2º tempo manteve a organização defensiva (+1 Defesa na próxima rodada).',
          nextAtk: 0,
          nextDef: 1,
          nextMorale: 0,
          nextBoard: 3
        }
      }
    },
    camisa10_no_sacrificio: {
      portrait: 'doctor',
      title: 'O Camisa 10 Sente a Coxa no Túnel',
      descByState: {
        behind: 'Precisando virar o placar, o médico avisa que manter o camisa 10 pode lesioná-lo por semanas. Tirar agora ou arriscar?',
        tied: 'Placar empatado. O camisa 10 quer ficar até os 30 do 2º tempo, mas manca levemente na descida ao vestiário.',
        ahead: 'Com vantagem no placar, você pode substituir o camisa 10 para preservá-lo ou deixá-lo cadenciar a bola.'
      },
      optionA: {
        label: 'Substituir e preservar o camisa 10',
        hint: 'Protege elenco • Defesa +1 • Elenco inteiro na próxima',
        atk2: -1,
        def2: 2,
        promiseResolution: 'kept',
        carryOver: {
          text: 'Camisa 10 preservado a tempo: estará 100% inteiro na próxima rodada (+2 Ataque no próximo jogo).',
          nextAtk: 2,
          nextDef: 0,
          nextMorale: 4,
          nextBoard: 2
        }
      },
      optionB: {
        label: 'Deixar o maestro no sacrifício',
        hint: 'Ataque +3 agora • Desgaste para a próxima semana',
        atk2: 3,
        def2: -1,
        promiseResolution: 'broken',
        carryOver: {
          text: 'Desgaste muscular: o camisa 10 jogou no limite e começa a próxima semana baleado (-2 Ataque na próxima rodada).',
          nextAtk: -2,
          nextDef: 0,
          nextMorale: -3,
          nextBoard: 0
        }
      }
    },
    veterano_blindado: {
      portrait: 'veteran_striker',
      title: 'O Veterano Sente o Ritmo no Intervalo',
      descByState: {
        behind: 'Você blindou o camisa 9 veterano, mas ele pouco tocou na bola e o time perde. Insiste nele ou abre o ataque com pontas rápidos?',
        tied: 'Empate no intervalo! O veterano pede cruzamentos na área para decidir no 2º tempo.',
        ahead: 'Com vantagem no placar, o veterano segurou os zagueiros. Você mantém ele como referência ou coloca pernas frescas?'
      },
      optionA: {
        label: 'Manter o veterano e cruzar bolas na área',
        hint: 'Cumpre respaldo • Ataque +2 • Confiança do grupo',
        atk2: 2,
        def2: 0,
        promiseResolution: 'kept',
        carryOver: {
          text: 'Liderança respeitada: o veterano virou voz ativa positiva no vestiário (+4 Moral na próxima rodada).',
          nextAtk: 0,
          nextDef: 0,
          nextMorale: 4,
          nextBoard: 2
        }
      },
      optionB: {
        label: 'Trocar por atacante de velocidade',
        hint: 'Quebra respaldo • Ataque +3 • Veterano contrariado',
        atk2: 3,
        def2: -1,
        promiseResolution: 'broken',
        carryOver: {
          text: 'Ruído com os medalhões: o veterano não gostou de sair no intervalo (-5 Moral na próxima rodada).',
          nextAtk: 1,
          nextDef: 0,
          nextMorale: -5,
          nextBoard: 0
        }
      }
    },
    estadio_lotado: {
      portrait: 'supporter',
      title: 'Caldeirão Pulsando no Intervalo',
      descByState: {
        behind: 'Com 25 mil torcedores nas arquibancadas, o time está atrás. Vai usar o apoio para sufocar na pressão alta ou acalmar os nervos?',
        tied: 'O estádio canta sem parar! A torcida empurra o time para cima no 2º tempo.',
        ahead: 'Festa nas arquibancadas! A torcida vibra com a vitória parcial — hora de manter o ímpeto ou administrar.'
      },
      optionA: {
        label: 'Pressionar alto no embalo da arquibancada',
        hint: 'Ataque +4 • Defesa -2 • Risco de contra-ataque',
        atk2: 4,
        def2: -2,
        promiseResolution: 'kept',
        carryOver: {
          text: 'Sintonia com a arquibancada: a torcida promete lotar o próximo jogo (+5 Moral na próxima semana).',
          nextAtk: 1,
          nextDef: 0,
          nextMorale: 5,
          nextBoard: 3
        }
      },
      optionB: {
        label: 'Cadenciar a posse e evitar afobação',
        hint: 'Defesa +3 • Ataque +1 • Jogo controlado',
        atk2: 1,
        def2: 3,
        promiseResolution: 'kept',
        carryOver: {
          text: 'Maturidade diante da massa: time controlou bem os nervos (+1 Defesa na próxima rodada).',
          nextAtk: 0,
          nextDef: 1,
          nextMorale: 2,
          nextBoard: 3
        }
      }
    },
    goleiro_titular: {
      portrait: 'goalkeeper',
      title: 'Pressão Sobre o Goleiro Titular',
      descByState: {
        behind: 'Você manteve o goleiro titular e o time sofreu gols no 1º tempo. A zaga parece nervosa — vai blindar a área ou soltar o time?',
        tied: 'O goleiro titular segurou as pontas até aqui. Como proteger a meta no 2º tempo?',
        ahead: 'O goleiro salvou duas bolas difíceis! Agora o rival vai bombardear a área.'
      },
      optionA: {
        label: 'Proteger a entrada da área com dois volantes',
        hint: 'Defesa +4 • Ataque -1 • Segurança ao camisa 1',
        atk2: -1,
        def2: 4,
        promiseResolution: 'kept',
        carryOver: {
          text: 'Confiança recuperada: o goleiro voltou a passar segurança para a zaga (+1 Defesa e +4 Moral na próxima).',
          nextAtk: 0,
          nextDef: 1,
          nextMorale: 4,
          nextBoard: 2
        }
      },
      optionB: {
        label: 'Lançar o ataque para tirar a bola da nossa área',
        hint: 'Ataque +3 • Defesa -1 • Trocação franca',
        atk2: 3,
        def2: -1,
        promiseResolution: 'kept',
        carryOver: {
          text: 'Postura corajosa aliviou a pressão sobre o goleiro (+3 Moral na próxima semana).',
          nextAtk: 1,
          nextDef: 0,
          nextMorale: 3,
          nextBoard: 0
        }
      }
    },
    goleiro_garoto: {
      portrait: 'goalkeeper',
      title: 'Estreante Sob os Holofotes',
      descByState: {
        behind: 'O goleiro reserva sentiu o peso do jogo e a torcida murmura. Você o mantém dando apoio ou fecha o ferrolho para não expô-lo?',
        tied: 'O garoto fez defesas firmes no 1º tempo! Como aproveitar a confiança dele?',
        ahead: 'Estreia segura até aqui! Falta segurar a pressão final dos 45 minutos.'
      },
      optionA: {
        label: 'Fechar o ferrolho e orientar saída curta',
        hint: 'Defesa +3 • Menos exposição ao estreante',
        atk2: 0,
        def2: 3,
        promiseResolution: 'kept',
        carryOver: {
          text: 'Estreia bem protegida: o clube ganhou um goleiro confiável para a reta final (+1 Defesa na próxima).',
          nextAtk: 0,
          nextDef: 1,
          nextMorale: 4,
          nextBoard: 4
        }
      },
      optionB: {
        label: 'Explorar reposição rápida para contra-atacar',
        hint: 'Ataque +3 • Defesa +0 • Transição veloz',
        atk2: 3,
        def2: 0,
        promiseResolution: 'kept',
        carryOver: {
          text: 'Reposição rápida do jovem goleiro virou arma ofensiva (+1 Ataque na próxima rodada).',
          nextAtk: 1,
          nextDef: 0,
          nextMorale: 3,
          nextBoard: 2
        }
      }
    },
    autoridade_tecnica: {
      portrait: 'director',
      title: 'O Conselheiro Observa da Tribuna',
      descByState: {
        behind: 'Você peitou o conselheiro na escalação, mas está atrás no placar. Mudar agora pode soar recuo político, mas perder custa caro.',
        tied: 'Jogo empatado e o conselheiro olha fixo para o banco. Hora de mostrar que sua leitura tática funciona.',
        ahead: 'Sua escalação está vencendo! Resta confirmar a autoridade no 2º tempo.'
      },
      optionA: {
        label: 'Manter seu volante de confiança e ajustar alas',
        hint: 'Defesa +2 • Ataque +1 • Coerência tática',
        atk2: 1,
        def2: 2,
        promiseResolution: 'kept',
        carryOver: {
          text: 'Convicção mantida: o vestiário fechou de vez com suas ideias (+5 Moral na próxima semana).',
          nextAtk: 0,
          nextDef: 1,
          nextMorale: 5,
          nextBoard: 2
        }
      },
      optionB: {
        label: 'Colocar o atacante do conselheiro no 2º tempo',
        hint: 'Ataque +3 • Defesa -2 • Agrada à cúpula',
        atk2: 3,
        def2: -2,
        promiseResolution: 'broken',
        carryOver: {
          text: 'Concessão política acalmou a tribuna (+6 Diretoria, -4 Moral no vestiário na próxima).',
          nextAtk: 0,
          nextDef: 0,
          nextMorale: -4,
          nextBoard: 6
        }
      }
    },
    mapa_tatico: {
      portrait: 'coach_assistant',
      title: 'Brecha Detectada pelo Relatório',
      descByState: {
        behind: 'O relatório do olheiro mostrou que o lateral direito rival cansa no 2º tempo. Hora de explorar esse corredor?',
        tied: 'Empate apertado. Os dados do olheiro apontam fragilidade rival nas bolas paradas defensivas.',
        ahead: 'Seu plano neutralizou o rival. Agora você pode explorar a brecha nas costas deles ou travar o jogo.'
      },
      optionA: {
        label: 'Forçar jogadas pelo flanco esquerdo mapeado',
        hint: 'Ataque +4 • Defesa -1 • Investimento pago',
        atk2: 4,
        def2: -1,
        promiseResolution: 'kept',
        carryOver: {
          text: 'Análise precisa: o departamento de desempenho ganhou moral (+1 Ataque e +4 Diretoria na próxima).',
          nextAtk: 1,
          nextDef: 0,
          nextMorale: 2,
          nextBoard: 4
        }
      },
      optionB: {
        label: 'Neutralizar o camisa 10 rival pelo centro',
        hint: 'Defesa +4 • Ataque +0 • Marcação cirúrgica',
        atk2: 0,
        def2: 4,
        promiseResolution: 'kept',
        carryOver: {
          text: 'Leitura defensiva impecável deixou a zaga afiada (+1 Defesa na próxima rodada).',
          nextAtk: 0,
          nextDef: 1,
          nextMorale: 2,
          nextBoard: 3
        }
      }
    },
    salario_prometido: {
      portrait: 'treasurer',
      title: 'Elenco Cobra Entrega Após Renegociação',
      descByState: {
        behind: 'Com direitos de imagem parcelados, o clima pesa na desvantagem. Como puxar o grupo no intervalo?',
        tied: 'O jogo está empatado e o elenco sabe que precisa vencer para garantir a permanência e os pagamentos.',
        ahead: 'Mesmo com o caixa apertado, o grupo está vencendo na raça! Como segurar o foco?'
      },
      optionA: {
        label: 'Discurso de união e compromisso com o elenco',
        hint: 'Ataque +2 • Defesa +1 • Recupera moral',
        atk2: 2,
        def2: 1,
        promiseResolution: 'kept',
        carryOver: {
          text: 'Pacto do vestiário: os jogadores aceitaram esperar pelo bem do clube (+5 Moral na próxima semana).',
          nextAtk: 0,
          nextDef: 0,
          nextMorale: 5,
          nextBoard: 2
        }
      },
      optionB: {
        label: 'Cobrar profissionalismo e intensidade máxima',
        hint: 'Defesa +3 • Ataque +1 • Clima mais rígido',
        atk2: 1,
        def2: 3,
        promiseResolution: 'broken',
        carryOver: {
          text: 'Cobrança seca aumentou a tensão por salários atrasados (-4 Moral, +4 Diretoria na próxima).',
          nextAtk: 0,
          nextDef: 0,
          nextMorale: -4,
          nextBoard: 4
        }
      }
    }
  };

  const HALFTIME_GENERIC = {
    behind: [
      {
        portrait: 'coach_assistant',
        title: 'Atrás no Placar: Reação no Intervalo',
        desc: 'O placar parcial é desfavorável e a torcida exige resposta imediata. Como você ajusta a equipe para os 45 minutos finais?',
        optionA: {
          label: 'Sacar um volante e pôr dois pontas',
          hint: 'Ataque +4 • Defesa -2 • Risco de contra-ataque',
          atk2: 4,
          def2: -2,
          carryOver: {
            text: 'Coragem na adversidade: a postura ofensiva deu confiança aos atacantes (+1 Ataque na próxima semana).',
            nextAtk: 1,
            nextDef: 0,
            nextMorale: 3,
            nextBoard: 0
          }
        },
        optionB: {
          label: 'Adiantar a marcação sem perder o meio',
          hint: 'Ataque +2 • Defesa +1 • Equilíbrio',
          atk2: 2,
          def2: 1,
          carryOver: {
            text: 'Ajuste equilibrado evitou desorganização tática (+3 Diretoria).',
            nextAtk: 0,
            nextDef: 0,
            nextMorale: 0,
            nextBoard: 3
          }
        }
      },
      {
        portrait: 'captain',
        title: 'Cobrança Forte no Vestiário',
        desc: 'O time voltou apático e está perdendo. Você pode dar uma sacudida dura no grupo ou ajustar o posicionamento com calma.',
        optionA: {
          label: 'Preleção dura cobrando entrega',
          hint: 'Ataque +3 • Defesa +1 • Pode pesar na moral',
          atk2: 3,
          def2: 1,
          carryOver: {
            text: 'Bronca no vestiário deixou o clima tenso durante a semana (-4 Moral na próxima rodada).',
            nextAtk: 0,
            nextDef: 0,
            nextMorale: -4,
            nextBoard: 4
          }
        },
        optionB: {
          label: 'Corrigir os lados no quadro tático',
          hint: 'Defesa +2 • Ataque +1 • Moral intacta',
          atk2: 1,
          def2: 2,
          carryOver: {
            text: 'Leitura serena no intervalo rendeu respeito do elenco (+4 Moral na próxima semana).',
            nextAtk: 0,
            nextDef: 1,
            nextMorale: 4,
            nextBoard: 1
          }
        }
      }
    ],
    tied: [
      {
        portrait: 'midfielder',
        title: 'Empate Aberto: Onde Forçar?',
        desc: 'O jogo está empatado e muito truncado. Um ponto fora ou em casa ajuda, mas vencer pode tirar o clube do Z-4.',
        optionA: {
          label: 'Soltar os laterais para buscar os 3 pts',
          hint: 'Ataque +3 • Defesa -1 • Busca pela vitória',
          atk2: 3,
          def2: -1,
          carryOver: {
            text: 'Lateral ganhou fôlego ofensivo para a reta final (+1 Ataque na próxima rodada).',
            nextAtk: 1,
            nextDef: 0,
            nextMorale: 2,
            nextBoard: 2
          }
        },
        optionB: {
          label: 'Fechar o funil e explorar bola parada',
          hint: 'Defesa +3 • Ataque +0 • Jogo seguro',
          atk2: 0,
          def2: 3,
          carryOver: {
            text: 'Sistema defensivo ganhou confiança nos duelos aéreos (+1 Defesa na próxima rodada).',
            nextAtk: 0,
            nextDef: 1,
            nextMorale: 2,
            nextBoard: 2
          }
        }
      },
      {
        portrait: 'coach_assistant',
        title: 'Duelo Tático no Meio-Campo',
        desc: 'Tudo igual até aqui. Seu auxiliar vê espaço nas costas do zagueiro rival, mas também alerta para o cansaço do seu volante.',
        optionA: {
          label: 'Trocar o volante por um meia criativo',
          hint: 'Ataque +3 • Defesa -2 • Mais criação',
          atk2: 3,
          def2: -2,
          carryOver: {
            text: 'Meio mais leve mostrou novas opções ofensivas (+3 Moral na próxima semana).',
            nextAtk: 1,
            nextDef: 0,
            nextMorale: 3,
            nextBoard: 0
          }
        },
        optionB: {
          label: 'Renovar o fôlego na marcação dupla',
          hint: 'Defesa +2 • Ataque +1 • Pressão na saída',
          atk2: 1,
          def2: 2,
          carryOver: {
            text: 'Pressão pós-perda bem assimilada pelos reservas (+1 Defesa na próxima semana).',
            nextAtk: 0,
            nextDef: 1,
            nextMorale: 1,
            nextBoard: 2
          }
        }
      }
    ],
    ahead: [
      {
        portrait: 'goalkeeper',
        title: 'Segurando a Vantagem no Placar',
        desc: 'Você está vencendo no intervalo! O adversário vai se lançar ao ataque no 2º tempo. Como administrar a vantagem?',
        optionA: {
          label: 'Linha de 5 atrás e contra-ataque rápido',
          hint: 'Defesa +4 • Ataque +0 • Ferrolho',
          atk2: 0,
          def2: 4,
          carryOver: {
            text: 'Retaguarda segura: o goleiro e a zaga saíram com moral lá em cima (+1 Defesa e +4 Moral na próxima).',
            nextAtk: 0,
            nextDef: 1,
            nextMorale: 4,
            nextBoard: 3
          }
        },
        optionB: {
          label: 'Manter posse alta para matar o jogo',
          hint: 'Ataque +2 • Defesa +1 • Controle da bola',
          atk2: 2,
          def2: 1,
          carryOver: {
            text: 'Postura madura com a bola agradou à diretoria (+5 Diretoria na próxima semana).',
            nextAtk: 1,
            nextDef: 0,
            nextMorale: 2,
            nextBoard: 5
          }
        }
      },
      {
        portrait: 'director',
        title: 'Placar Favorável: Gerir Energia',
        desc: 'Com vantagem parcial no placar, você pode fechar espaços pensando também no desgaste da sequência final ou buscar ampliar o saldo de gols (SG).',
        optionA: {
          label: 'Pressionar por mais gols para subir no SG',
          hint: 'Ataque +3 • Defesa -1 • Foco no saldo de gols',
          atk2: 3,
          def2: -1,
          carryOver: {
            text: 'Fome de gols contagiou o ataque na reta final (+1 Ataque na próxima rodada).',
            nextAtk: 1,
            nextDef: 0,
            nextMorale: 3,
            nextBoard: 2
          }
        },
        optionB: {
          label: 'Rodar peças cansadas e cadenciar o ritmo',
          hint: 'Defesa +2 • Moral +4 • Elenco mais inteiro',
          atk2: 0,
          def2: 2,
          carryOver: {
            text: 'Gestão de minutagem deixou os titulares descansados (+5 Moral e +1 Defesa na próxima).',
            nextAtk: 0,
            nextDef: 1,
            nextMorale: 5,
            nextBoard: 2
          }
        }
      }
    ]
  };

  global.MSC_Data = {
    CLUBS,
    SCORERS_POOL,
    DILEMMAS,
    HALFTIME_PROMISES,
    HALFTIME_GENERIC
  };
})(window);
