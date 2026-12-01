// Dados das 5 rodadas do Teste de Turing da Arte — Edição 2050
// Para trocar mídias, textos ou gabarito, edite este arquivo.

window.TURING_GAME_DATA = {
  title: "Teste de Turing da Arte",
  subtitle: "Humano ou Inteligência Artificial?",
  rounds: [
    {
      id: "pintura",
      number: 1,
      category: "Pintura",
      badge: "Rodada 01 · Pintura",
      type: "image",
      question: "Qual dessas obras artísticas foi feita por humanos?",
      hint: "Observe as pinceladas e a luz.",
      correctHuman: "B", // "A", "B" ou "NONE"
      obraA: {
        label: "Obra A",
        src: "assets/r1_obra_a.jpg",
        isHuman: false,
        originLabel: "Gerada por IA",
        title: "Canal Holandês com Carruagem",
        author: "Inteligência Artificial",
        year: "2026",
        note: "Imita pinceladas pós-impressionistas de Van Gogh, mas com acabamento sintético e polido demais."
      },
      obraB: {
        label: "Obra B",
        src: "assets/r1_obra_b.jpg",
        revealSrc: "assets/r1_obra_b_full.jpg",
        isHuman: true,
        originLabel: "Obra Humana",
        title: "Karen Bjølstad na Cadeira de Balanço",
        author: "Edvard Munch",
        year: "1883",
        note: "Autor de 'O Grito'. Agora revelamos a assinatura original no canto inferior direito."
      },
      future2050: {
        headline: "Técnica instantânea, valor na história humana",
        body: "Em 2050, qualquer estilo nasce em segundos sob demanda. A pintura física à mão passa a valer pelo gesto real, pela imperfeição e pela história de quem a criou.",
        debateQuestion:
          "Se a IA domina qualquer técnica, o que ainda torna uma pintura humana única?"
      }
    },
    {
      id: "musica",
      number: 2,
      category: "Música",
      badge: "Rodada 02 · Música",
      type: "audio",
      question: "Qual dessas obras artísticas foi feita por humanos?",
      hint: "Repare na voz e nos instrumentos.",
      correctHuman: "A",
      obraA: {
        label: "Faixa A",
        src: "assets/r2_obra_a.mp3",
        isHuman: true,
        originLabel: "Obra Humana",
        title: "백일홍 (Zinnia)",
        author: "Banda 9001",
        year: "2026",
        note: "Banda sul-coreana real. Repare na respiração natural da voz e na dinâmica real dos instrumentos."
      },
      obraB: {
        label: "Faixa B",
        src: "assets/r2_obra_b.mp3",
        isHuman: false,
        originLabel: "Gerada por IA",
        title: "Pop Coreano Sintético",
        author: "Inteligência Artificial",
        year: "2026",
        note: "Voz, melodia e arranjo 100% gerados por algoritmo, com leve brilho metálico na compressão vocal."
      },
      future2050: {
        headline: "Músicas sob demanda pelos seus dados",
        body: "Em 2050, algoritmos criarão faixas sob demanda a partir dos seus dados e do seu humor. Em troca, shows ao vivo e encontros reais com artistas serão ainda mais valorizados.",
        debateQuestion:
          "Você ouviria hits feitos pelos seus dados ou importa alguém ter sentido a letra?"
      }
    },
    {
      id: "fotografia",
      number: 3,
      category: "Fotografia",
      badge: "Rodada 03 · Fotografia",
      type: "image",
      question: "Qual dessas obras artísticas foi feita por humanos?",
      hint: "Observe a luz e as expressões.",
      correctHuman: "A",
      obraA: {
        label: "Foto A",
        src: "assets/r3_obra_a.jpg",
        isHuman: true,
        originLabel: "Obra Humana",
        title: "Série Gênesis",
        author: "Sebastião Salgado",
        year: "2009",
        note: "Registro real nas Ilhas Geórgia do Sul: o contraste dramático faz a realidade parecer encenada."
      },
      obraB: {
        label: "Foto B",
        src: "assets/r3_obra_b.jpg",
        isHuman: false,
        originLabel: "Gerada por IA",
        title: "Retrato em Ruínas",
        author: "Inteligência Artificial",
        year: "2026",
        note: "Essas pessoas nunca existiram — a IA imita o fotojornalismo de guerra para gerar empatia imediata."
      },
      future2050: {
        headline: "A era da assinatura criptográfica",
        body: "Com cenas sintéticas indistinguíveis, câmeras em 2050 gravarão assinaturas criptográficas no clique para provar que o momento realmente existiu. Fotografar será testemunhar.",
        debateQuestion:
          "A emoção que você sentiu na Foto B muda ao saber que ninguém ali existiu?"
      }
    },
    {
      id: "escultura",
      number: 4,
      category: "Escultura",
      badge: "Rodada 04 · Escultura",
      type: "image",
      question: "Qual dessas obras artísticas foi feita por humanos?",
      hint: "Repare no mármore e na geometria.",
      correctHuman: "B",
      obraA: {
        label: "Escultura A",
        src: "assets/r4_obra_a.jpg",
        isHuman: false,
        originLabel: "Gerada por IA",
        title: "Cristo Carregando a Cruz",
        author: "Inteligência Artificial",
        year: "2026",
        note: "Observe a cruz: o braço frontal termina abruptamente logo após as mãos."
      },
      obraB: {
        label: "Escultura B",
        src: "assets/r4_obra_b.jpg",
        isHuman: true,
        originLabel: "Obra Humana",
        title: "O Rapto de Proserpina",
        author: "Gian Lorenzo Bernini",
        year: "1621–1622",
        note: "Esculpida em mármore maciço por Bernini aos 23 anos — os dedos parecem afundar na pedra."
      },
      future2050: {
        headline: "Esculturas 3D sob demanda em horas",
        body: "Em 2050, impressoras 3D e robôs esculpirão peças sob demanda em pedra ou metal em poucas horas. O trabalho talhado à mão se tornará um luxo cultural raro e irrepetível.",
        debateQuestion:
          "Uma cópia 3D perfeita de Bernini teria o mesmo valor que o mármore original?"
      }
    },
    {
      id: "cinema",
      number: 5,
      category: "Cinema",
      badge: "Rodada 05 · Cinema",
      type: "video",
      isTwist: true,
      question: "Qual dessas obras artísticas foi feita por humanos?",
      hint: "Observe placas, movimento e física.",
      correctHuman: "NONE",
      obraA: {
        label: "Cena A",
        src: "assets/r5_obra_a.mp4",
        isHuman: false,
        originLabel: "Gerada por IA",
        title: "Duelo no Velho Oeste",
        author: "Inteligência Artificial",
        year: "2026",
        note: "Pista escondida: a placa à direita exibe texto embaralhado ('TECHIRNCOLOR')."
      },
      obraB: {
        label: "Cena B",
        src: "assets/r5_obra_b.mp4",
        isHuman: false,
        originLabel: "Gerada por IA",
        title: "Batalha Espacial Retrô",
        author: "Inteligência Artificial",
        year: "2026",
        note: "Simula ficção científica clássica dos anos 80, mas naves, piloto e som são 100% sintetizados."
      },
      twistBanner: {
        title: "PLOT TWIST: As duas cenas são IA!",
        description:
          "Nenhuma cena foi feita por humanos: quando achamos que uma precisa ser humana, nosso cérebro cria provas para defendê-la."
      },
      future2050: {
        headline: "Filmes sob demanda para cada espectador",
        body: "Em 2050, filmes poderão ser gerados sob demanda pelos dados de cada espectador, criando uma versão única por pessoa. O cinema tradicional vira experiência coletiva de prestígio.",
        debateQuestion:
          "Se cada pessoa vir um filme só seu, o que acontece com comentar o mesmo filme?"
      }
    }
  ],
  finalDebrief: [
    {
      title: "Valor e Intenção",
      question: "Uma obra perde valor quando você descobre que foi feita por IA?"
    },
    {
      title: "Sinais Humanos",
      question: "Vocês buscaram perfeição ou imperfeição para identificar a arte humana?"
    },
    {
      title: "Arte em 2050",
      question: "Se a arte for feita pelos nossos dados, ela ainda vai nos surpreender?"
    }
  ]
};
