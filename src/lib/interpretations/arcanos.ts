import { getArcanaInfo } from "@/engines/arcanos.engine";

export interface ArcanaDeepGuidance {
  essence: string;
  light: string;
  shadow: string;
  identityParagraphs: [string, string, string];
  yearActionFocus: string;
  yearReleaseFocus: string;
  houseAtmosphere: string;
  houseGift: string;
  houseChallenge: string;
}

export const ARCANA_DEEP_GUIDANCE: Record<number, ArcanaDeepGuidance> = {
  1: {
    essence: "O arquétipo do criador consciente que transforma intenção em realidade prática.",
    light: "Autonomia, clareza mental e coragem para inaugurar novos caminhos.",
    shadow: "Dispersão ou hesitação em usar o próprio potencial.",
    identityParagraphs: [
      "O Mago inscreve em sua identidade a força da iniciativa consciente: você possui uma mente ágil que enxerga recursos onde outros veem apenas obstáculos. Desde cedo, sua postura diante da vida tende a ser proativa, buscando autonomia para testar ideias, articular palavras com precisão e transformar projetos abstratos em realizações tangíveis.",
      "Seus talentos naturais brilham quando você assume o papel de ponte entre o plano das ideias e a execução prática — seja comunicando, empreendendo, ensinando ou conduzindo processos criativos. Quando alinhado com sua luz, você inspira confiança pela destreza e pela capacidade de começar mesmo sem garantias prévias.",
      "Na prática cotidiana, o ponto de atenção está em evitar a dispersão em múltiplos começos inacabados ou o uso da habilidade apenas para convencer sem profundidade. Integrar luz e sombra significa escolher poucas frentes prioritárias, sustentar a constância após o entusiasmo inicial e colocar seu poder de criação a serviço de algo verdadeiro.",
    ],
    yearActionFocus: "tirar projetos do papel com método, assumir protagonismo e negociar com clareza",
    yearReleaseFocus: "a procrastinação disfarçada de planejamento infinito e a dispersão em tarefas paralelas",
    houseAtmosphere: "um lar dinâmico, comunicativo e orientado à iniciativa, onde ideias novas circulam rápido e cada membro é convidado a desenvolver autonomia",
    houseGift: "capacidade de reinventar rotinas, resolver problemas práticos com engenhosidade e estimular o aprendizado constante dentro de casa",
    houseChallenge: "evitar que a pressa ou o excesso de estímulos fragmentem a escuta afetiva entre os moradores",
  },
  2: {
    essence: "A guardiã do conhecimento silencioso e da percepção que vê além das aparências.",
    light: "Escuta profunda, discernimento intuitivo e serenidade.",
    shadow: "Retraimento excessivo ou dúvida sobre a própria intuição.",
    identityParagraphs: [
      "A Sacerdotisa molda uma identidade contemplativa, perceptiva e profundamente conectada às entrelinhas da realidade. Você não se satisfaz com respostas superficiais; sua postura diante da vida é observar antes de agir, captando nuances emocionais, intenções ocultas e ritmos sutis que passam despercebidos pela maioria.",
      "Seus talentos naturais residem na escuta qualificada, na memória simbólica, na pesquisa aprofundada e na capacidade de guardar ou amadurecer projetos no silêncio até que estejam prontos. Em ambientes turbulentos, sua presença funciona como um eixo de serenidade e lucidez.",
      "O desafio prático desse arquétipo é não transformar o recolhimento em paralisia ou isolamento afetivo. Integrar sua luz e sombra exige confiar na própria intuição sem precisar de validação externa constante, traduzindo suas percepções internas em falas claras e ações concretas no momento oportuno.",
    ],
    yearActionFocus: "aprofundar estudos, ouvir a intuição antes de grandes decisões e preservar sua energia",
    yearReleaseFocus: "a dúvida crônica sobre o que você já sabe por dentro e o hábito de adiar posicionamentos necessários",
    houseAtmosphere: "um lar reservado, intuitivo e acolhedor para o silêncio, onde os vínculos se sustentam mais pela sintonia sutil do que pelo barulho",
    houseGift: "sabedoria emocional, respeito à privacidade de cada integrante e proteção espiritual do ambiente doméstico",
    houseChallenge: "cuidar para que o não dito não se acumule em distanciamento, abrindo espaço para conversas francas e afetuosas",
  },
  3: {
    essence: "A matriz criativa que nutre projetos, relações e prosperidade orgânica.",
    light: "Fecundidade artística, generosidade e vitalidade acolhedora.",
    shadow: "Excesso de zelo ou negligência consigo mesmo.",
    identityParagraphs: [
      "A Imperatriz imprime em sua personalidade uma energia fértil, sensorial e expansiva. Sua postura diante da vida é marcada pelo desejo de criar beleza, conforto e crescimento — seja por meio da expressão artística, da construção de abundância material ou do cuidado genuíno com as pessoas ao seu redor.",
      "Seus talentos naturais fluem através da criatividade, da empatia calorosa, da inteligência estética e da habilidade de fazer ideias e vínculos prosperarem de forma orgânica. Você tende a atrair oportunidades quando se permite desfrutar do processo com prazer e presença.",
      "Na prática, a sombra surge quando você cuida de todos e esquece de nutrir a si mesmo, ou quando o medo da escassez gera controle afetivo. Integrar esse arcano significa estabelecer limites saudáveis no doar, cultivar o autocuidado sem culpa e canalizar sua fertilidade criativa em obras consistentes.",
    ],
    yearActionFocus: "cultivar prosperidade, nutrir vínculos saudáveis e dar forma tangível à sua criatividade",
    yearReleaseFocus: "a sobrecarga de cuidar de demandas alheias e a autocrítica sobre seu próprio ritmo de florescimento",
    houseAtmosphere: "um lar abundante, afetuoso e sensorial, onde o cuidado mútuo, a boa mesa e a criatividade cotidiana dão o tom da convivência",
    houseGift: "capacidade de acolher, gerar prosperidade compartilhada e transformar a casa em um refúgio vivo",
    houseChallenge: "equilibrar o zelo protetor para que ele não sufoque a independência de cada familiar",
  },
  4: {
    essence: "A arquitetura sólida que organiza o caos em estabilidade e legado.",
    light: "Disciplina, liderança protetora e visão estratégica.",
    shadow: "Rigidez ou necessidade excessiva de controle.",
    identityParagraphs: [
      "O Imperador estrutura sua identidade em torno da responsabilidade, da coerência e da construção de bases duradouras. Sua postura diante da vida é pragmática e protetora: você prefere fatos, compromissos claros e resultados concretos a promessas vagas, assumindo naturalmente o leme quando algo precisa de ordem.",
      "Seus talentos naturais se destacam na gestão estratégica, na liderança firme, na resistência diante de pressões e na capacidade de transformar caos em método. Pessoas ao seu redor tendem a buscar sua opinião quando precisam de segurança e direção realista.",
      "O ponto de atenção prático é perceber quando a firmeza se converte em inflexibilidade, autoritarismo ou dificuldade de demonstrar vulnerabilidade. Integrar luz e sombra pede que você use sua estrutura para proteger e viabilizar caminhos, sem fechar as portas para a escuta emocional e a flexibilidade.",
    ],
    yearActionFocus: "consolidar patrimônio, estruturar metas de longo prazo e exercer liderança com clareza",
    yearReleaseFocus: "a rigidez excessiva, a teimosia diante de mudanças necessárias e o peso de querer controlar tudo sozinho",
    houseAtmosphere: "um lar estruturado, seguro e previsível, onde acordos claros, responsabilidade e proteção material sustentam a paz familiar",
    houseGift: "estabilidade concreta, senso de dever compartilhado e capacidade de planejar o futuro da família com solidez",
    houseChallenge: "suavizar cobranças rígidas e lembrar que o afeto também precisa de leveza e flexibilidade",
  },
  5: {
    essence: "A ponte entre tradição, ética e sabedoria transmitida com propósito.",
    light: "Coerência moral, mentoria inspiradora e pertencimento.",
    shadow: "Dogmatismo ou apego a regras ultrapassadas.",
    identityParagraphs: [
      "O Hierofante confere à sua identidade uma busca profunda por sentido, ética e pertencimento. Sua postura diante da vida valoriza princípios sólidos, aprendizado contínuo e o respeito às raízes que sustentam quem você é, tornando-o frequentemente uma referência de conselho e integridade.",
      "Seus talentos naturais aparecem no ensino, na mentoria, na mediação de conflitos e na habilidade de traduzir conhecimentos complexos ou espirituais em orientações acessíveis. Você floresce quando sente que seu trabalho está alinhado aos seus valores mais altos.",
      "Na prática diária, o cuidado está em não se prender a dogmas, formalismos ou expectativas externas apenas para manter aparências. Integrar luz e sombra significa honrar a sabedoria que funciona, mas ter coragem de atualizar crenças que já não correspondem à sua verdade atual.",
    ],
    yearActionFocus: "buscar formação qualificada, alinhar escolhas aos seus valores e compartilhar sabedoria",
    yearReleaseFocus: "o perfeccionismo moral e a necessidade de aprovação de autoridades ou tradições rígidas",
    houseAtmosphere: "um lar guiado por valores éticos, diálogo orientador e respeito às tradições familiares que fortalecem a identidade do grupo",
    houseGift: "transmissão de sabedoria entre gerações, senso de pertencimento e apoio moral nos momentos decisivos",
    houseChallenge: "evitar julgamentos rígidos ou expectativas padronizadas sobre como cada membro deve viver",
  },
  6: {
    essence: "O chamado às escolhas alinhadas com o coração e aos vínculos verdadeiros.",
    light: "Harmonia afetiva, autenticidade e decisões conscientes.",
    shadow: "Indecisão prolongada por medo de desagradar.",
    identityParagraphs: [
      "Os Enamorados imprimem em sua identidade a centralidade dos vínculos, da beleza das escolhas conscientes e da busca por coerência entre o que você sente e o que você vive. Sua postura diante da vida é relacional e valorativa: você percebe rapidamente o que está em harmonia ou em descompasso nas parcerias.",
      "Seus talentos naturais envolvem diplomacia afetiva, senso estético, colaboração e a capacidade de unir pessoas ou ideias complementares. Quando você escolhe com o coração alinhado à lucidez, seu poder de atração e realização se multiplica.",
      "O desafio prático está na hesitação diante de bifurcações importantes, muitas vezes motivada pelo receio de perder ou desagradar alguém. Integrar luz e sombra exige assumir o custo saudável de escolher um caminho inteiro, abandonando meias-decisões que drenam sua energia.",
    ],
    yearActionFocus: "fazer escolhas autênticas, fortalecer parcerias verdadeiras e alinhar carreira ao desejo real",
    yearReleaseFocus: "a indecisão crônica e os compromissos mantidos apenas por medo de conflito",
    houseAtmosphere: "um lar focado na qualidade dos vínculos, no diálogo afetivo e na busca constante por harmonia nas decisões compartilhadas",
    houseGift: "parceria genuína, empatia e capacidade de resolver impasses pelo entendimento mútuo",
    houseChallenge: "não adiar decisões necessárias em nome de uma paz aparente que gera desgaste silencioso",
  },
  7: {
    essence: "A força em movimento que conquista objetivos através de foco e autodomínio.",
    light: "Determinação, avanço rápido e vitória merecida.",
    shadow: "Impaciência ou excesso de velocidade sem calibrar a rota.",
    identityParagraphs: [
      "O Carro inscreve em sua identidade o impulso de conquista, movimento e superação de limites. Sua postura diante da vida é determinada e direcionada: diante de um objetivo claro, você reúne forças opostas — razão e emoção — e conduz o processo com coragem até cruzar a linha de chegada.",
      "Seus talentos naturais brilham em cenários de mudança, liderança de projetos, viagens, competições saudáveis e momentos que exigem resposta rápida. Você aprende e evolui em movimento, ganhando clareza à medida que avança.",
      "Na prática, a sombra se manifesta como impaciência, atropelo de etapas ou dispersão de energia em disputas desnecessárias. Integrar luz e sombra pede que você segure as rédeas com consciência: acelerar quando a rota está definida, mas saber desacelerar para calibrar a direção.",
    ],
    yearActionFocus: "avançar com metas definidas, assumir a direção da própria vida e destravar projetos parados",
    yearReleaseFocus: "a pressa reativa e a tentativa de vencer no cansaço sem estratégia",
    houseAtmosphere: "um lar dinâmico, voltado para conquistas, movimento e superação conjunta de metas práticas",
    houseGift: "energia realizadora, coragem diante de mudanças e capacidade de impulsionar os sonhos da família",
    houseChallenge: "desacelerar o ritmo em casa para que a rotina de conquistas não atropele o descanso e a escuta",
  },
  8: {
    essence: "A balança cósmica da verdade, responsabilidade e colheita justa.",
    light: "Imparcialidade, clareza de acordos e integridade.",
    shadow: "Autocrítica severa ou cobrança inflexível.",
    identityParagraphs: [
      "A Justiça molda uma identidade lúcida, ética e profundamente atenta às leis de causa e efeito. Sua postura diante da vida busca equilíbrio, transparência e coerência: você tende a pesar os dois lados de qualquer situação antes de se posicionar e valoriza relações onde os acordos são respeitados.",
      "Seus talentos naturais estão no discernimento analítico, na negociação justa, na organização jurídica ou estratégica e na capacidade de corrigir rotas com objetividade. Você transmite credibilidade porque não foge da responsabilidade pelos próprios atos.",
      "O ponto de atenção prático é evitar que o senso de justiça se transforme em autocrítica implacável ou perfeccionismo que paralisa. Integrar luz e sombra significa aplicar a mesma compaixão que oferece aos outros sobre si mesmo, entendendo que equilíbrio também inclui leveza e perdão.",
    ],
    yearActionFocus: "organizar contratos, equilibrar finanças, falar a verdade e colher resultados coerentes",
    yearReleaseFocus: "a culpa paralisante e a cobrança perfeccionista que impede avanços graduais",
    houseAtmosphere: "um lar pautado por transparência, acordos claros e senso de equidade entre direitos e deveres",
    houseGift: "justiça nas decisões, honestidade nos diálogos e resolução madura de conflitos",
    houseChallenge: "evitar cobranças excessivamente racionais quando o momento pede acolhimento emocional",
  },
  9: {
    essence: "A lanterna interior que ilumina o caminho pela maturidade e contemplação.",
    light: "Prudência, sabedoria destilada e independência serena.",
    shadow: "Isolamento prolongado ou resistência em pedir apoio.",
    identityParagraphs: [
      "O Eremita confere à sua identidade profundidade reflexiva, independência intelectual e uma maturidade que costuma se revelar cedo. Sua postura diante da vida privilegia a qualidade em vez da quantidade: você prefere caminhar no seu ritmo, investigando o sentido real das experiências antes de se comprometer.",
      "Seus talentos naturais residem na análise profunda, na pesquisa, na prudência estratégica e na capacidade de orientar outras pessoas com base em vivências reais. Sua lanterna interior enxerga saídas discretas quando o ambiente externo está confuso.",
      "Na prática cotidiana, o risco está em confundir autossuficiência com isolamento ou em guardar mágoas e dúvidas apenas para si. Integrar luz e sombra significa honrar seus momentos de silêncio restaurador, mas retornar ao convívio para compartilhar sua luz e aceitar apoio quando precisar.",
    ],
    yearActionFocus: "revisar prioridades com calma, aprofundar conhecimentos e filtrar o que realmente importa",
    yearReleaseFocus: "o isolamento defensivo e a pressa para corresponder ao ritmo agitado do entorno",
    houseAtmosphere: "um lar sereno, reflexivo e respeitoso com o espaço individual de cada integrante",
    houseGift: "maturidade emocional, prudência nas decisões da casa e profundidade nas conversas",
    houseChallenge: "promover momentos ativos de encontro para que a autonomia de cada um não vire distanciamento",
  },
  10: {
    essence: "O giro inevitável dos ciclos que abre portais de virada e sincronicidade.",
    light: "Adaptabilidade, timing certeiro e abertura para oportunidades.",
    shadow: "Resistência às mudanças naturais do tempo.",
    identityParagraphs: [
      "A Roda da Fortuna inscreve em sua identidade uma sintonia viva com os ciclos, o movimento e as viradas inesperadas do destino. Sua postura diante da vida é marcada pela capacidade de se reinventar: mesmo quando os cenários mudam depressa, você encontra ângulos novos para recomeçar.",
      "Seus talentos naturais brilham na leitura de tendências, na adaptabilidade ágil, na percepção de sincronicidades e na coragem de aproveitar janelas de oportunidade. Você raramente permanece estagnado por muito tempo porque sua alma pede evolução contínua.",
      "O desafio prático é não depender apenas da sorte ou viver à mercê das oscilações externas sem construir um centro estável. Integrar luz e sombra significa manter hábitos e valores firmes no eixo da roda, permitindo-se navegar as mudanças externas sem perder o próprio prumo.",
    ],
    yearActionFocus: "aproveitar viradas de ciclo, renovar rotinas e responder com agilidade às novas portas",
    yearReleaseFocus: "a resistência em aceitar o fim de fases antigas e a ansiedade diante do imprevisível",
    houseAtmosphere: "um lar em movimento constante, marcado por transições, novidades e capacidade de adaptação rápida",
    houseGift: "flexibilidade coletiva, otimismo diante de recomeços e sintonia com oportunidades externas",
    houseChallenge: "criar rituais simples de estabilidade para que as mudanças não gerem sensação de instabilidade",
  },
  11: {
    essence: "A coragem suave que domina impulsos pela compaixão e presença firme.",
    light: "Resiliência, magnetismo sereno e força emocional.",
    shadow: "Explosões contidas ou desgaste por tentar sustentar tudo.",
    identityParagraphs: [
      "A Força molda uma identidade resiliente, magnética e dotada de grande vigor emocional. Sua postura diante da vida não se baseia na força bruta, mas na firmeza serena: você tem capacidade de atravessar crises, acolher paixões intensas e transformar impulsos difíceis em coragem construtiva.",
      "Seus talentos naturais aparecem na liderança empática, na resistência psicológica, na vitalidade criativa e na habilidade de acalmar situações tensas pela simples presença centrada. Você inspira respeito porque domina a si mesmo antes de tentar conduzir o outro.",
      "Na prática, o ponto de atenção está em engolir frustrações para manter a compostura ou assumir fardos emocionais maiores do que os seus limites físicos permitem. Integrar luz e sombra pede que você dê vazão saudável à sua energia vital, dizendo 'não' com firmeza gentil.",
    ],
    yearActionFocus: "exercer coragem serena, cuidar da vitalidade física e sustentar limites saudáveis",
    yearReleaseFocus: "a sobrecarga silenciosa e a repressão de emoções que precisam ser expressas com clareza",
    houseAtmosphere: "um lar resiliente e acolhedor, onde a força dos vínculos aparece na paciência e na coragem nos momentos difíceis",
    houseGift: "capacidade de superar crises juntos, proteção afetiva e vitalidade emocional compartilhada",
    houseChallenge: "evitar que alguém da casa tente ser 'forte o tempo todo', abrindo espaço para pedir ajuda",
  },
  12: {
    essence: "A pausa sagrada que inverte o olhar para revelar soluções inéditas.",
    light: "Desapego inteligente, empatia e sabedoria na espera.",
    shadow: "Sensação de estagnação ou autossacrifício desnecessário.",
    identityParagraphs: [
      "O Enforcado confere à sua identidade uma sensibilidade incomum e a capacidade de enxergar o mundo por ângulos que outros nem cogitam. Sua postura diante da vida é reflexiva e empática: você compreende processos profundos de renúncia consciente e sabe que certas respostas só chegam quando cessamos a luta forçada.",
      "Seus talentos naturais incluem criatividade original, escuta compassiva, visão sistêmica e a habilidade de encontrar soluções não convencionais para impasses antigos. Você possui uma profundidade espiritual que amadurece através da paciência.",
      "O cuidado prático desse arquétipo é não transformar a entrega em passividade, vitimização ou autossacrifício em relações desequilibradas. Integrar luz e sombra significa distinguir quando a pausa é estratégica e quando chegou a hora de cortar as cordas e voltar a agir.",
    ],
    yearActionFocus: "mudar de perspectiva, soltar o controle sobre prazos alheios e ressignificar bloqueios",
    yearReleaseFocus: "a espera passiva em situações que já pedem decisão e o hábito de se anular pelos outros",
    houseAtmosphere: "um lar que passa por reavaliações profundas, convidando todos a enxergar a convivência por um novo ângulo",
    houseGift: "empatia elevada, capacidade de perdoar e criatividade para lidar com limitações temporárias",
    houseChallenge: "não deixar pendências domésticas ou emocionais em suspensão indefinida por medo de agir",
  },
  13: {
    essence: "A alquimia radical do encerramento que libera espaço para o renascimento.",
    light: "Coragem para cortar excessos e iniciar fases mais verdadeiras.",
    shadow: "Medo de encerrar ciclos que já cumpriram sua função.",
    identityParagraphs: [
      "A Morte inscreve em sua identidade o poder da regeneração profunda e da honestidade com o tempo das coisas. Sua postura diante da vida é transformadora: você percebe rapidamente quando um projeto, hábito ou vínculo perdeu a vitalidade e carrega a força necessária para encerrar ciclos e renascer mais autêntico.",
      "Seus talentos naturais estão na desapegação lúcida, na gestão de crises, na edição do essencial e na capacidade de ajudar pessoas e ambientes a se renovarem. Você não teme recomeçar do zero quando a verdade exige.",
      "Na prática cotidiana, a sombra se apresenta quando você resiste a uma mudança inevitável por medo da perda ou, ao contrário, rompe vínculos bruscamente para não lidar com desconfortos. Integrar luz e sombra é conduzir transições com respeito, encerrando o velho para fertilizar o novo.",
    ],
    yearActionFocus: "encerrar pendências antigas, desapegar do supérfluo e iniciar uma nova fase de vida",
    yearReleaseFocus: "o apego a rotinas, papéis ou relações que já esgotaram seu ciclo natural",
    houseAtmosphere: "um lar em processo de renovação estrutural, onde velhos padrões dão lugar a formas mais verdadeiras de conviver",
    houseGift: "capacidade de superação, limpeza de mágoas antigas e coragem para reinventar a dinâmica familiar",
    houseChallenge: "conduzir mudanças com diálogo para que ninguém se sinta surpreendido ou desamparado",
  },
  14: {
    essence: "A síntese curativa que mistura opostos com medida, paciência e graça.",
    light: "Equilíbrio emocional, cura gradual e diplomacia refinada.",
    shadow: "Pressa em forçar resultados que pedem maturação.",
    identityParagraphs: [
      "A Temperança molda uma identidade harmônica, conciliadora e alquímica. Sua postura diante da vida busca o ponto de equilíbrio entre extremos: você tem facilidade para integrar ideias distintas, mediar conflitos com tato e construir resultados sustentáveis passo a passo.",
      "Seus talentos naturais florescem na diplomacia, na cura emocional ou física, na síntese criativa e na paciência inteligente que respeita o tempo de maturação de cada processo. Sua presença costuma restaurar a calma em ambientes polarizados.",
      "O desafio prático está em evitar a acomodação ou a demora excessiva por querer agradar todos os lados antes de agir. Integrar luz e sombra significa unir serenidade com firmeza: temperar emoções sem apagar o próprio desejo e agir no ritmo certo, sem pressa nem inércia.",
    ],
    yearActionFocus: "cultivar equilíbrio entre trabalho e saúde, praticar diplomacia e curar desgastes",
    yearReleaseFocus: "os extremos emocionais, a impaciência com processos graduais e a indecisão morna",
    houseAtmosphere: "um lar pacificador, voltado à conciliação, à saúde integral e ao respeito mútuo no ritmo cotidiano",
    houseGift: "diálogo sereno, capacidade de apaziguar tensões e construção gradual de bem-estar",
    houseChallenge: "não evitar conversas necessárias apenas para manter a superfície tranquila",
  },
  15: {
    essence: "O confronto lúcido com o desejo, o poder pessoal e as amarras invisíveis.",
    light: "Ambição consciente, magnetismo e libertação de padrões limitantes.",
    shadow: "Apegos compulsivos ou jogos de poder.",
    identityParagraphs: [
      "O Diabo confere à sua identidade intensidade, magnetismo pessoal e uma ambição concreta capaz de realizar grandes metas materiais e criativas. Sua postura diante da vida é visceral e realista: você enxerga os desejos humanos sem ingenuidade e possui enorme energia vital quando se compromete com o que quer.",
      "Seus talentos naturais aparecem na persuasão, na geração de recursos, na vitalidade apaixonada e na lucidez para lidar com temas profundos que outros evitam. Quando canalizada com ética, sua força realizadora é formidável.",
      "Na prática diária, o ponto de atenção é vigiar compulsões, ciúmes, apegos materiais ou relações de dependência onde o poder substitui o afeto. Integrar luz e sombra significa assumir seus desejos com responsabilidade, lembrando que as correntes deste arcano estão sempre frouxas para quem escolhe a liberdade.",
    ],
    yearActionFocus: "canalizar ambição com ética, fortalecer autonomia financeira e quebrar hábitos limitantes",
    yearReleaseFocus: "vínculos de dependência, excessos compulsivos e disputas silenciosas de controle",
    houseAtmosphere: "um lar de vínculos intensos e grande força material, que convida à honestidade sobre desejos e limites",
    houseGift: "magnetismo, proteção feroz dos seus e potência para conquistar segurança material",
    houseChallenge: "transformar ciúmes, controles ou cobranças em acordos livres e transparentes",
  },
  16: {
    essence: "O relâmpago libertador que derruba estruturas frágeis para revelar a verdade.",
    light: "Despertar rápido, honestidade radical e reconstrução autêntica.",
    shadow: "Apego a fachadas que já não sustentam sua evolução.",
    identityParagraphs: [
      "A Torre inscreve em sua identidade uma busca incansável por verdade e autenticidade, mesmo quando isso exige romper fachadas confortáveis. Sua postura diante da vida é direta e transformadora: você possui um radar aguçado para perceber estruturas falsas e não sustenta ilusões por muito tempo.",
      "Seus talentos naturais se destacam em momentos de crise, reestruturação, inovação disruptiva e clareza súbita. Você tem a rara capacidade de enxergar o que sobra de sólido após qualquer tempestade e reconstruir em bases muito mais honestas.",
      "O desafio prático é evitar provocar rupturas impulsivas apenas para sentir adrenalina ou, no extremo oposto, segurar estruturas falidas até que desabem sozinhas. Integrar luz e sombra é praticar a honestidade preventiva, fazendo ajustes corajosos antes que o acúmulo vire crise.",
    ],
    yearActionFocus: "reestruturar o que está frágil, falar verdades libertadoras e renovar bases de vida",
    yearReleaseFocus: "apegos a aparências, zonas de conforto desgastadas e adiamento de mudanças óbvias",
    houseAtmosphere: "um lar franco e transformador, que não sustenta máscaras e busca reconstruir a convivência sobre bases reais",
    houseGift: "honestidade libertadora, rapidez para reagir a imprevistos e renovação de paradigmas familiares",
    houseChallenge: "cuidar do tom nas conversas difíceis para que a verdade cure em vez de ferir",
  },
  17: {
    essence: "A luz orientadora que restaura a fé, a inspiração e a fluidez do destino.",
    light: "Esperança lúcida, cura espiritual e criatividade transparente.",
    shadow: "Idealismo distante ou desalento temporário.",
    identityParagraphs: [
      "A Estrela molda uma identidade luminosa, inspiradora e guiada por um senso claro de propósito e esperança. Sua postura diante da vida combina sensibilidade espiritual com transparência: mesmo após períodos difíceis, você encontra conexão com o futuro e transmite serenidade renovadora.",
      "Seus talentos naturais fluem através da criatividade autêntica, da cura, da comunicação que inspira e da visão de longo prazo. Pessoas costumam se sentir aliviadas e mais confiantes apenas por conviverem com sua clareza e generosidade.",
      "Na prática cotidiana, o ponto de atenção está em evitar o idealismo desconectado da realidade prática ou o desânimo quando os resultados demoram a aparecer. Integrar luz e sombra significa ancorar seus grandes sonhos em pequenos passos diários, mantendo a fé ativa no mundo concreto.",
    ],
    yearActionFocus: "seguir sua inspiração autêntica, investir em cura e projetar metas de futuro com fé",
    yearReleaseFocus: "o ceticismo defensivo e o idealismo que espera perfeição antes de começar",
    houseAtmosphere: "um lar esperançoso, criativo e restaurador, onde o cuidado espiritual e a transparência emocional renovam as forças",
    houseGift: "otimismo sereno, cura de feridas passadas e inspiração mútua entre os familiares",
    houseChallenge: "traduzir bons propósitos em rotinas práticas para que o dia a dia não fique apenas no plano das ideias",
  },
  18: {
    essence: "A travessia pelos mistérios do inconsciente, dos sonhos e da sensibilidade.",
    light: "Imaginação fértil, percepção sutil e profundidade emocional.",
    shadow: "Confusão mental ou projeção de medos antigos.",
    identityParagraphs: [
      "A Lua confere à sua identidade uma sensibilidade profunda, imaginação fértil e conexão direta com o mundo simbólico dos sonhos e das emoções. Sua postura diante da vida é intuitiva e receptiva: você capta climas e memórias invisíveis antes mesmo que sejam verbalizados.",
      "Seus talentos naturais brilham nas artes, na psicologia, na escrita, na espiritualidade e em qualquer atividade que exija empatia profunda e leitura do inconsciente. Você compreende as nuances da alma humana com rara delicadeza.",
      "O desafio prático desse arquétipo é distinguir intuição real de ansiedade, fantasia ou projeção de medos antigos. Integrar luz e sombra pede ancoragem na realidade: checar fatos antes de tirar conclusões emocionais e transformar sua sensibilidade em expressão criativa em vez de confusão.",
    ],
    yearActionFocus: "honrar sua sensibilidade, trabalhar emoções profundas e expressar a imaginação em projetos",
    yearReleaseFocus: "cenários imaginários de medo, dúvidas noturnas e mal-entendidos não verificados",
    houseAtmosphere: "um lar altamente sensível e intuitivo, onde os estados emocionais de um reverberam rapidamente em todos",
    houseGift: "profundidade afetiva, empatia intuitiva e riqueza imaginativa no convívio",
    houseChallenge: "comunicar sentimentos com clareza para evitar suposições e ruídos emocionais",
  },
  19: {
    essence: "A irradiação solar de clareza, vitalidade, reconhecimento e alegria genuína.",
    light: "Confiança luminosa, prosperidade compartilhada e verdade visível.",
    shadow: "Orgulho excessivo ou busca por validação externa.",
    identityParagraphs: [
      "O Sol inscreve em sua identidade vitalidade, franqueza e uma capacidade natural de irradiar confiança e entusiasmo. Sua postura diante da vida é aberta e generosa: você prefere a clareza do dia às ambiguidades e floresce quando pode expressar seus talentos com alegria e visibilidade.",
      "Seus talentos naturais se manifestam na liderança inspiradora, na comunicação calorosa, na criatividade solar e na habilidade de celebrar conquistas compartilhadas. Sua presença tende a aquecer ambientes e trazer otimismo realista.",
      "Na prática diária, o cuidado está em não deixar o brilho pessoal virar egocentrismo, vaidade ou dependência de aplausos constantes. Integrar luz e sombra significa reconhecer o próprio valor sem precisar diminuir ninguém, compartilhando luz e sucesso com generosidade.",
    ],
    yearActionFocus: "expor seus talentos com confiança, celebrar conquistas e trazer clareza às relações",
    yearReleaseFocus: "a modéstia falsa que esconde seu brilho ou o orgulho que impede ouvir críticas úteis",
    houseAtmosphere: "um lar alegre, franco e vitalizado, onde a verdade aparece às claras e as vitórias são celebradas em conjunto",
    houseGift: "calor humano, otimismo contagiante e clareza nos propósitos familiares",
    houseChallenge: "garantir espaço de expressão para todos, evitando que uma voz domine todas as decisões",
  },
  20: {
    essence: "O despertar de um novo chamado que integra o passado em propósito elevado.",
    light: "Renovação vocacional, perdão libertador e clareza de missão.",
    shadow: "Adiar decisões importantes por culpa ou dúvida.",
    identityParagraphs: [
      "O Julgamento molda uma identidade vocacionada, consciente do próprio chamado e capaz de grandes viradas de maturidade. Sua postura diante da vida envolve ouvir a voz interior que pede coerência entre sua história passada e o propósito maior que deseja realizar agora.",
      "Seus talentos naturais residem na capacidade de avaliar situações com visão ampla, perdoar e ressignificar experiências difíceis, e despertar consciência em si e nos outros. Você tem força para responder a convites decisivos de evolução.",
      "O ponto de atenção prático é não ficar preso a culpas antigas ou adiar uma mudança de rumo clara por medo do julgamento alheio. Integrar luz e sombra significa acolher o aprendizado do passado sem carregar seu peso, respondendo ao chamado atual com decisão.",
    ],
    yearActionFocus: "responder a um novo chamado vocacional, reconciliar pendências e renovar propósitos",
    yearReleaseFocus: "a autocrítica por erros passados e o adiamento de decisões que você já sabe serem certas",
    houseAtmosphere: "um lar em despertar de consciência, marcado por reconciliações, novos propósitos e balanços importantes",
    houseGift: "capacidade de perdoar, ressignificar a história familiar e alinhar o grupo a um sentido maior",
    houseChallenge: "evitar cobranças morais sobre o passado e focar na renovação possível no presente",
  },
  21: {
    essence: "A coroação de um grande ciclo com plenitude, integração e expansão.",
    light: "Realização concreta, visão ampla e celebração das conquistas.",
    shadow: "Sensação de incompletude mesmo diante de grandes vitórias.",
    identityParagraphs: [
      "O Mundo confere à sua identidade um senso de totalidade, visão cosmopolita e capacidade de concluir grandes obras com excelência. Sua postura diante da vida é integradora: você consegue unir diferentes áreas, culturas ou saberes em uma síntese madura e realizadora.",
      "Seus talentos naturais aparecem na entrega de projetos completos, na expansão de fronteiras (físicas ou intelectuais), na versatilidade madura e na habilidade de celebrar o fechamento de ciclos com gratidão.",
      "Na prática cotidiana, a sombra surge quando você minimiza suas próprias conquistas por já estar pensando no próximo degrau, ou quando evita concluir uma etapa por medo do vazio seguinte. Integrar luz e sombra é reconhecer a plenitude do que já construiu antes de abrir o próximo horizonte.",
    ],
    yearActionFocus: "concluir grandes ciclos, expandir horizontes e colher reconhecimento pelo que construiu",
    yearReleaseFocus: "a sensação crônica de que nunca é suficiente e a dificuldade de celebrar vitórias reais",
    houseAtmosphere: "um lar integrado, aberto ao mundo e focado na realização concreta de grandes metas coletivas",
    houseGift: "harmonia entre diferentes perfis, visão ampla e capacidade de concluir projetos familiares com êxito",
    houseChallenge: "lembrar de celebrar as conquistas do presente antes de iniciar a próxima grande empreitada",
  },
  22: {
    essence: "O sopro livre do potencial infinito pronto para o salto de fé.",
    light: "Espontaneidade, inovação destemida e leveza diante do novo.",
    shadow: "Imprudência ou dificuldade em sustentar compromissos.",
    identityParagraphs: [
      "O Louco inscreve em sua identidade o espírito livre, original e destemido diante do desconhecido. Sua postura diante da vida é guiada pela curiosidade genuína e pela confiança intuitiva: onde muitos veem risco, você enxerga espaço aberto para experimentar, inovar e começar sem preconceitos.",
      "Seus talentos naturais brilham na criatividade fora da caixa, na espontaneidade que desarma tensões, na coragem de dar saltos pioneiros e na leveza com que atravessa recomeços. Você traz frescor e autenticidade por onde passa.",
      "O desafio prático é equilibrar liberdade com responsabilidade para que novos começos não se percam por falta de ancoragem. Integrar luz e sombra significa manter o coração leve e aberto ao novo, mas preparando a mochila com o mínimo de planejamento para sustentar sua jornada.",
    ],
    yearActionFocus: "explorar caminhos inéditos, inovar sem medo de errar e recuperar a leveza",
    yearReleaseFocus: "a dispersão irresponsável e o medo paralisante de sair do roteiro conhecido",
    houseAtmosphere: "um lar espontâneo, criativo e aberto a experiências novas, onde a liberdade individual é muito valorizada",
    houseGift: "leveza, senso de humor, inovação e coragem para romper rotinas sufocantes",
    houseChallenge: "manter acordos práticos básicos para que a espontaneidade não vire desorganização cotidiana",
  },
};

export function buildYearCycleParagraphs(params: {
  birthArcana: number;
  currentYear: number;
  currentYearArcana: number;
  nextYear: number;
  nextYearArcana: number;
}): { currentCycleText: string; transitionText: string } {
  const birth = getArcanaInfo(params.birthArcana);
  const curr = getArcanaInfo(params.currentYearArcana);
  const next = getArcanaInfo(params.nextYearArcana);

  const currDeep = ARCANA_DEEP_GUIDANCE[curr.number];
  const nextDeep = ARCANA_DEEP_GUIDANCE[next.number];

  const isSameAsBirth = birth.number === curr.number;
  const currentCycleText = isSameAsBirth
    ? `Em ${params.currentYear}, o Arcano do Ano (${curr.name}) coincide exatamente com o seu Arcano Individual, criando um ciclo de amplificação direta da sua essência. Tudo o que você já carrega como talento natural ganha holofote e urgência: o ano pede para ${currDeep.yearActionFocus}, enquanto exige lucidez para soltar ${currDeep.yearReleaseFocus}.`
    : `Em ${params.currentYear}, a regência de ${curr.name} atua diretamente sobre a sua base de ${birth.name} como um convite de movimento específico. Enquanto sua natureza busca ${birth.keywords[0]} e ${birth.keywords[1]}, o ciclo anual pede para ${currDeep.yearActionFocus}. Para aproveitar essa engrenagem sem atrito, observe o que precisa ser deixado para trás neste ano: ${currDeep.yearReleaseFocus}.`;

  const transitionText = `À medida que ${params.currentYear} amadurece, você prepara o terreno para ${params.nextYear}, que será regido por ${next.name} (${next.keywords.slice(0, 2).join(" e ")}). A transição saudável entre os dois ciclos acontece quando você consolida os aprendizados de ${curr.name} hoje para chegar em ${params.nextYear} pronto para ${nextDeep.yearActionFocus}.`;

  return { currentCycleText, transitionText };
}

export function buildHouseSystemicParagraphs(params: {
  houseArcanaNumber: number;
  titularName: string;
  titularArcanaNumber: number;
  memberCount: number;
}): [string, string] {
  const house = getArcanaInfo(params.houseArcanaNumber);
  const titular = getArcanaInfo(params.titularArcanaNumber);
  const houseDeep = ARCANA_DEEP_GUIDANCE[house.number];

  const p1 = `O Arcano Regente da Casa — ${house.name} — nasce da soma dos arquétipos individuais de todos os moradores cadastrados junto a ${params.titularName} (${titular.name}). Na prática da convivência diária, essa soma revela ${houseDeep.houseAtmosphere}.`;

  const p2 = `O grande dom coletivo deste lar está na ${houseDeep.houseGift}. Em contrapartida, o ponto de atenção sistêmico da casa pede cuidado para ${houseDeep.houseChallenge}. Compreender essa regência ajuda cada familiar a ajustar expectativas e colaborar com o equilíbrio emocional do grupo (${params.memberCount + 1} ${params.memberCount + 1 === 1 ? "integrante" : "integrantes"} no campo).`;

  return [p1, p2];
}

export function buildMemberInteractionReading(params: {
  memberName: string;
  relationship: string;
  memberArcanaNumber: number;
  titularName: string;
  titularArcanaNumber: number;
  interactionArcanaNumber: number;
  houseArcanaNumber: number;
  resonanceScore: number;
}): { roleDetail: string; interactionDetail: string } {
  const memberArcana = getArcanaInfo(params.memberArcanaNumber);
  const interaction = getArcanaInfo(params.interactionArcanaNumber);
  const house = getArcanaInfo(params.houseArcanaNumber);
  const memberDeep = ARCANA_DEEP_GUIDANCE[memberArcana.number];
  const interactionDeep = ARCANA_DEEP_GUIDANCE[interaction.number];

  const roleDetail = `Como ${params.relationship}, ${params.memberName} traz para dentro de casa a frequência de ${memberArcana.name} (${memberArcana.keywords.slice(0, 2).join(" e ")}). Na engrenagem emocional da família, sua presença tende a oferecer ${memberDeep.light.toLowerCase()} ajudando a sustentar o campo de ${house.name} quando cada um respeita seu espaço e ritmo.`;

  const interactionDetail = `A soma do vínculo entre ${params.titularName} e ${params.memberName} gera o Arcano de Interação ${interaction.name} (ressonância de ${params.resonanceScore}%). Na prática da relação, isso significa que a convivência entre vocês pede para ${interactionDeep.yearActionFocus}, evitando cair na armadilha de ${interactionDeep.yearReleaseFocus}.`;

  return { roleDetail, interactionDetail };
}
