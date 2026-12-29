// Gera as paginas de manual (manuais/<id>.html) a partir do conteudo abaixo.
// Rodar depois de editar: node scripts/build-manuais.js
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "manuais");
const WHATS = "https://wa.me/5541984330694";
const SITE = "https://weltec3d-site.vercel.app";

const step = (items) => `<ol class="manual-steps">${items.map((i) => `<li>${i}</li>`).join("")}</ol>`;
const table = (head, rows) => `<table class="manual-table"><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const note = (title, text, warn) => `<div class="manual-note${warn ? " warn" : ""}"><b>${title}</b>${text}</div>`;
const faq = (items) => `<div class="manual-faq">${items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>`;

// Secoes comuns a todas as ferramentas ------------------------------------
function secaoAtivacao(t) {
  return {
    id: "ativacao", title: "Ativação e licença",
    html: `
      <p>Na primeira vez que você usar ${t.ondeAtiva}, aparece a janela <b>Ative sua ferramenta</b>.</p>
      ${step([
        `Entre na <a href="../cliente.html">Área do Cliente</a> com o seu e-mail e copie a chave da ferramenta (formato <code>WT3D-XXXX-XXXX-XXXX-XXXX</code>) no botão <b>Copiar</b>.`,
        `Cole a chave na janela e clique em <b>ATIVAR</b>. Se a chave já estiver copiada, ela aparece preenchida.`,
        `Pronto: ${t.ondeDias}`
      ])}
      <h3>Como funciona o teste grátis</h3>
      <ul>
        <li><b>14 dias</b> com todas as funções liberadas, contados a partir da confirmação do seu e-mail.</li>
        <li>A chave de teste vale para <b>1 computador</b>. Cada computador tem direito a um teste por ferramenta.</li>
        <li>A ferramenta confere a licença pela internet e continua funcionando por até <b>3 dias sem internet</b>.</li>
        <li>No fim do teste ela é bloqueada automaticamente, <b>sem nenhuma cobrança</b>. Para continuar, adquira a licença pela Área do Cliente ou pelo WhatsApp: a mesma chave passa a valer como licença paga.</li>
        <li>Em rede com proxy ou firewall, peça para liberar o acesso a <code>${SITE}</code>.</li>
        <li>Para trocar de computador, fale com o suporte.</li>
      </ul>`
  };
}

function secaoAtualizacao(t) {
  const app = t.id === "well-translation";
  return {
    id: "atualizacao", title: "Atualizações",
    html: `
      <p>A partir da versão ${t.version}, a ferramenta avisa quando sai uma versão nova. Você não precisa baixar nada: o aviso aparece no canto da tela.</p>
      <ul>
        ${app
          ? "<li><b>Atualizar agora</b>: o programa fecha, atualiza em alguns segundos e abre de novo. Seus ajustes, a chave da IA e o histórico continuam.</li>"
          : "<li><b>Atualizar ao fechar</b>: continue trabalhando. A versão nova é instalada quando você fechar todas as janelas do " + t.programas + ".</li>"}
        <li><b>Agora não</b>: o aviso volta outro dia.</li>
      </ul>
      <p>A atualização precisa de internet e de licença ou teste ativo. Quem tem uma versão anterior precisa baixar esta uma vez pela <a href="../cliente.html">Área do Cliente</a>.</p>`
  };
}

function secaoSuporte(t) {
  return {
    id: "suporte", title: "Suporte",
    html: `
      <p>Dúvida, erro ou sugestão de melhoria? Fale direto com quem desenvolve a ferramenta.</p>
      <ul>
        <li>WhatsApp: <a href="${WHATS}?text=${encodeURIComponent(`Olá Wellinson, preciso de ajuda com a ferramenta ${t.name}.`)}" target="_blank" rel="noopener">(41) 98433-0694</a></li>
        <li>E-mail: <a href="mailto:welltec3d@outlook.com">welltec3d@outlook.com</a></li>
        <li>Área do Cliente: <a href="../cliente.html">${SITE}/cliente.html</a></li>
      </ul>
      <p>Ao pedir ajuda, informe a versão do ${t.programas} e, se possível, mande um print da mensagem.</p>`
  };
}

// Conteudo de cada ferramenta ----------------------------------------------
const TOOLS = [
  {
    id: "arvore-projeto",
    name: "Árvore do Projeto",
    tag: "REVIT · C# · ORGANIZAÇÃO DE PROJETO",
    icon: "arvore-projeto.png",
    video: "arvore-projeto.mp4",
    version: "1.1.1",
    programas: "Revit",
    resumo: "Veja todas as famílias do projeto organizadas por disciplina, com cada elemento identificado pelo TAG. Busque, selecione e dê zoom em qualquer item sem caçar no modelo.",
    meta: ["Revit 2025 e 2026", "Requer pyRevit", "Versão 1.1.1"],
    ondeAtiva: "a Árvore do Projeto",
    ondeDias: "o título da janela da Árvore do Projeto mostra quantos dias faltam no teste.",
    sections: [
      {
        id: "requisitos", title: "Requisitos",
        html: `<ul>
          <li>Autodesk <b>Revit 2025 ou 2026</b>.</li>
          <li><b>pyRevit</b> instalado e carregado no Revit (a ferramenta aparece na faixa do pyRevit). Se ainda não tem, baixe gratuitamente em <a href="https://github.com/pyrevitlabs/pyRevit/releases" target="_blank" rel="noopener">github.com/pyrevitlabs/pyRevit</a>.</li>
          <li>Internet no momento da ativação.</li>
          <li>Não precisa de administrador: tudo é instalado só para o seu usuário do Windows.</li>
        </ul>`
      },
      {
        id: "instalacao", title: "Instalação",
        html: step([
          "Feche o Revit.",
          "Baixe o instalador na <a href=\"../cliente.html\">Área do Cliente</a> e execute <code>WellTec3D_ArvoreProjeto_Setup_v1.1.1.exe</code>.",
          "Mantenha o caminho padrão e conclua a instalação.",
          "Abra o Revit e um projeto.",
          "Na faixa do pyRevit, abra a aba <b>Weltec3D</b>, painel <b>Automacao</b>, e clique em <b>Árvore do Projeto</b>."
        ])
      },
      {
        id: "uso", title: "Como usar",
        html: `
          <p>A janela mostra as <b>famílias agrupadas por disciplina</b>. Abrindo cada grupo, os elementos aparecem pelo <b>TAG</b>.</p>
          ${table(["Botão", "O que faz"], [
            ["Buscar", "Filtra a árvore. Digite parte do TAG, família, item, planta ou tipo e clique em Buscar."],
            ["Selecionar", "Seleciona no Revit os elementos marcados na árvore."],
            ["Selecionar grupo", "Seleciona no Revit todos os elementos do grupo marcado."],
            ["Zoom seguro", "Aproxima a vista ativa nos elementos marcados, sem mudar de vista."],
            ["Recolher", "Fecha todos os grupos da árvore."],
            ["Atualizar", "Lê o modelo de novo (use depois de criar, apagar ou editar elementos)."],
            ["Fechar", "Fecha a janela."]
          ])}
          <p>Dica: o <b>duplo clique</b> em um elemento também dá zoom nele.</p>
          <h3>Parâmetros que a árvore lê</h3>
          ${table(["Informação", "Parâmetros procurados no elemento"], [
            ["Disciplina", "<code>DISCIPLINA</code> ou <code>A1_DISCIPLINA</code> (sem valor, vai para \"SEM DISCIPLINA\")"],
            ["TAG", "<code>TAG</code> ou <code>A1_TAG</code>"],
            ["Item", "<code>ITEM</code>"],
            ["Planta", "<code>N° PLANTA</code> ou <code>PLANTA</code>"]
          ])}
          ${note("Dica", "Quanto mais completos esses parâmetros, mais útil fica a árvore. Elementos sem TAG aparecem como \"SEM TAG - ID\" seguido do ID do elemento no Revit.")}`
      }
    ],
    faq: [
      ["O botão não aparece no Revit", "Confira se o pyRevit está carregado (aba pyRevit visível). Depois use pyRevit &gt; Reload, ou feche e abra o Revit."],
      ["Aparece \"Abra um projeto do Revit\"", "A ferramenta precisa de um projeto aberto e ativo; a tela inicial do Revit não basta."],
      ["Criei elementos e eles não aparecem", "Clique em Atualizar para a árvore ler o modelo de novo."]
    ]
  },
  {
    id: "wel-spda",
    name: "WEL SPDA",
    tag: "REVIT · SPDA · NBR 5419",
    icon: "wel-spda.svg",
    video: null,
    version: "1.4.1",
    programas: "Revit",
    resumo: "Projete o sistema de proteção contra descargas atmosféricas direto no Revit: malha de captação automática, captores, descidas, anel de aterramento, simulação da esfera rolante, folha de proteção e memorial de cálculo, seguindo a NBR 5419.",
    meta: ["Revit 2025 e 2026", "NBR 5419", "Versão 1.4.1"],
    ondeAtiva: "um comando da aba WEL SPDA",
    ondeDias: "a ferramenta fica liberada e o teste já está contando.",
    sections: [
      {
        id: "requisitos", title: "Requisitos",
        html: `<ul>
          <li>Autodesk <b>Revit 2025 ou 2026</b>.</li>
          <li>Um projeto com <b>pelo menos um tipo de eletroduto</b> carregado (de preferência \"com conexões\"). Os condutores do SPDA são eletrodutos: a ferramenta cria sozinha os tipos <code>SPDA - Captação</code>, <code>SPDA - Descida</code> e <code>SPDA - Aterramento</code> a partir dele.</li>
          <li>Para o memorial em PDF: Microsoft Edge instalado (padrão do Windows). Sem ele, o memorial sai em HTML.</li>
          <li>Internet no momento da ativação. Não precisa de administrador.</li>
        </ul>`
      },
      {
        id: "instalacao", title: "Instalação",
        html: step([
          "Feche o Revit.",
          "Baixe o instalador na <a href=\"../cliente.html\">Área do Cliente</a> e execute <code>WellTec3D_WelSpda_Setup_v1.4.1.exe</code>.",
          "Conclua a instalação (ela serve para o Revit 2025 e 2026 ao mesmo tempo).",
          "Abra o Revit. Na primeira vez ele pergunta se carrega o add-in WEL SPDA: clique em <b>Sempre carregar</b>.",
          "Aparece a aba <b>WEL SPDA</b> com os painéis Projeto, Captação, Descidas, Aterramento, Proteção, Documentação, Verificação e Seleção."
        ])
      },
      {
        id: "fluxo", title: "Fluxo recomendado",
        html: step([
          "<b>Configurar</b>: escolha a classe de proteção (I a IV), o material, os diâmetros, o nível do terreno e a profundidade e o afastamento do anel. Fica gravado no próprio modelo.",
          "<b>Malha Automática</b>: clique na cobertura/laje plana. Cria o perímetro e a malha interna com o vão máximo da classe (5, 10, 15 ou 20 m).",
          "<b>Distribuir Descidas</b>: clique na cobertura. Cria descidas nos cantos e intermediárias respeitando o espaçamento da classe.",
          "<b>Anel de Aterramento</b> e <b>Ligar ao Anel</b>: cria o anel enterrado em volta do prédio e liga a base de cada descida a ele. Depois, <b>Caixas de Inspeção</b> e <b>Hastes</b>.",
          "<b>Esfera Rolante</b> ou <b>Simulação Total</b>: confira o que está protegido (verde/azul) e o que está exposto (vermelho). Complete com captores onde precisar.",
          "<b>Verificar Malha</b>: confere vão, espaçamento entre descidas, pontas soltas e continuidade.",
          "<b>Folha de Proteção</b> e <b>Memorial de Cálculo</b>: gere a documentação para entregar."
        ])
      },
      {
        id: "uso", title: "Botões da aba WEL SPDA",
        html: `
          <h3>Projeto e captação</h3>
          ${table(["Botão", "O que faz"], [
            ["Configurar", "Classe de proteção (NBR 5419), material, diâmetros, nível do terreno, profundidade e afastamento do anel."],
            ["Malha Automática", "Clique numa cobertura/laje plana: cria o condutor de perímetro e a malha interna, alinhada com a maior aresta do prédio."],
            ["Linha em Condutor", "Converte linhas de modelo (retas ou arcos) em condutores de captação, descida ou aterramento, com cotovelo nos cantos. As linhas são apagadas."],
            ["Captor Franklin", "Clique onde fica o pé do mastro: cria o mastro com a altura configurada e desenha a zona de proteção dele. Repete até Esc."],
            ["Mini-captores", "Coloca minicaptores (terminais aéreos) sobre os condutores de captação, nas pontas e intermediários até o espaçamento configurado."]
          ])}
          <h3>Descidas e aterramento</h3>
          ${table(["Botão", "O que faz"], [
            ["Descida", "Clique num ponto do condutor de captação: cria a descida vertical até a cota do anel. Repete até Esc."],
            ["Distribuir Descidas", "Cria descidas em todos os cantos e intermediárias, sem passar do espaçamento máximo da classe."],
            ["Anel de Aterramento", "Clique na laje/cobertura que define o contorno: cria o anel enterrado com o afastamento e a profundidade configurados."],
            ["Ligar ao Anel", "Liga a base de cada descida ao ponto mais próximo do anel."],
            ["Caixas de Inspeção", "Coloca uma caixa de inspeção no pé de cada descida que ainda não tem."],
            ["Hastes", "Crava uma haste no pé de cada descida que ainda não tem (comprimento em Configurar)."]
          ])}
          <h3>Proteção (esfera rolante)</h3>
          ${table(["Botão", "O que faz"], [
            ["Área de Proteção", "Prévia rápida: desenha a cúpula verde formada pelos condutores de captação e protetores naturais."],
            ["Protetores Naturais", "Marca partes metálicas do modelo ou de vínculos (telha metálica, platibanda, guarda-corpo, mastro) que funcionam como captação natural."],
            ["Zona do Captor", "Desenha o volume protegido em volta de captores grandes (mastro, Franklin, haste) e passa a contá-los como captação."],
            ["Esfera Rolante", "Escolha o prédio: pinta de verde (protegido), azul (protegido pela malha na cobertura) ou vermelho (exposto) e desenha a cúpula."],
            ["Simulação Total", "Roda a esfera rolante e abre uma vista 3D sombreada com o resultado."],
            ["Mostrar/Ocultar", "Liga e desliga, na vista ativa, tudo o que a simulação desenhou."],
            ["Apagar Simulação", "Apaga o mapa de proteção, a superfície da esfera e a vista 3D da simulação."]
          ])}
          <h3>Documentação, verificação e seleção</h3>
          ${table(["Botão", "O que faz"], [
            ["Proteção na Vista", "Desenha a proteção na vista aberta com linhas de detalhe: contorno em planta, perfil da esfera em corte ou elevação."],
            ["Folha de Proteção", "Cria os cortes longitudinal e transversal pelo centro do prédio, desenha a proteção e monta uma folha com os dois."],
            ["Memorial de Cálculo", "Gera o memorial (NBR 5419-3): critérios, materiais, captação, descidas, aterramento, esfera rolante, verificação e quantitativo."],
            ["Verificar Malha", "Confere vão da malha, espaçamento entre descidas, pontas soltas e continuidade. Os condutores com problema ficam selecionados."],
            ["Pontas Soltas / Ligar Pontas", "Seleciona condutores que terminam sem tocar em outro e liga cada ponta ao condutor mais próximo (até 1 m)."],
            ["Quantitativo", "Metros de condutor por função, conexões, descidas e caixas. Pode salvar em CSV."],
            ["Selecionar SPDA", "Seleciona por função: captação, descidas, aterramento ou tudo, com as conexões."]
          ])}
          ${note("Classes de proteção", "Vão máximo da malha: 5 m (classe I), 10 m (II), 15 m (III) e 20 m (IV). O raio da esfera rolante e o espaçamento das descidas também seguem a classe escolhida em Configurar.")}`
      }
    ],
    faq: [
      ["\"Carregue um tipo de eletroduto\"", "O projeto não tem nenhum tipo de eletroduto. Carregue um (de preferência com conexões) e rode o comando de novo."],
      ["A malha não foi criada na cobertura", "A Malha Automática precisa de uma cobertura ou laje plana. Em telhados inclinados, desenhe linhas de modelo e use Linha em Condutor."],
      ["A esfera rolante ficou lenta", "Em modelos grandes a simulação leva alguns minutos. Use Área de Proteção para uma prévia rápida e rode a Simulação Total no fim."],
      ["Quero apagar o que a simulação desenhou", "Use Apagar Simulação. Para só esconder, use Mostrar/Ocultar."]
    ]
  },
  {
    id: "roda-cabos",
    name: "Roda Cabos",
    tag: "NAVISWORKS · ROTEAMENTO DE CABOS",
    icon: "roda-cabos.png",
    video: "roda-cabos.mp4",
    version: "1.1.9",
    programas: "Navisworks",
    resumo: "Calcule a rota de cada cabo pela infraestrutura do modelo (leitos, eletrocalhas, eletrodutos e conexões) a partir da planilha de cabos, com comprimento, folga e gravação do resultado de volta na planilha.",
    meta: ["Navisworks Manage/Simulate 2025 e 2026", "Planilha Excel .xlsx", "Versão 1.1.9"],
    ondeAtiva: "o Roda Cabos",
    ondeDias: "o cabeçalho do painel mostra <code>WellTec3D · v1.1.9</code> e os dias restantes do teste.",
    sections: [
      {
        id: "requisitos", title: "Requisitos",
        html: `<ul>
          <li>Autodesk <b>Navisworks Manage ou Simulate 2025 ou 2026</b>.</li>
          <li>Modelo com a infraestrutura de cabos vinda do Revit (NWC/NWD/NWF): bandejas/leitos, eletrocalhas, eletrodutos e suas conexões.</li>
          <li>Planilha de cabos em Excel (<code>.xlsx</code>). Veja o formato abaixo.</li>
          <li>Internet no momento da ativação. Não precisa de administrador.</li>
        </ul>`
      },
      {
        id: "instalacao", title: "Instalação",
        html: step([
          "Feche o Navisworks.",
          "Baixe o instalador na <a href=\"../cliente.html\">Área do Cliente</a> e execute <code>WellTec3D_RodaCabos_Setup_v1.1.9.exe</code>.",
          "Conclua a instalação (ela serve para o Navisworks 2025 e 2026 ao mesmo tempo).",
          "Abra o Navisworks: aparece a aba <b>Roda Cabos</b> com o botão <b>WELL_CABLE_ROUTING</b>, que abre o painel."
        ])
      },
      {
        id: "planilha", title: "Planilha de cabos",
        html: `
          <p>A planilha usa a <b>primeira aba</b>, com cabeçalho na linha 1 e um cabo por linha a partir da linha 2. As colunas de A a I você preenche; de J em diante o Roda Cabos grava os resultados.</p>
          ${table(["Coluna", "Conteúdo"], [
            ["A", "TAG do cabo"], ["B", "Origem"], ["C", "Destino"], ["D", "Formação"], ["E", "Seção"],
            ["H", "Diâmetro externo (mm). Vazio: estimado pela seção"], ["I", "Nível de tensão"],
            ["J / K", "Gate de origem / Gate de destino (ID do elemento)"], ["L", "Rota (TAGs dos trechos, separados por \" - \")"],
            ["M / N", "Comprimento (m) / Comprimento com folga (m)"], ["O", "Status"], ["P", "IDs dos trechos da rota"]
          ])}
          ${note("Formato elétrico", "Também é aceita a lista de cabos no formato elétrico (dados a partir da linha 14); o Roda Cabos detecta o formato sozinho ao importar.")}`
      },
      {
        id: "uso", title: "Como usar",
        html: `
          <h3>Fluxo básico</h3>
          ${step([
            "Abra o modelo no Navisworks e clique em <b>WELL_CABLE_ROUTING</b>.",
            "Clique em <b>⟳ Ler Modelo</b>. O painel lê os trechos e conexões de infraestrutura. Se você mudar o modelo, o aviso <i>Modelo atualizado</i> pede para ler de novo.",
            "Na aba <b>Cabos</b>, clique em <b>📂 Importar planilha</b> e escolha o arquivo.",
            "Escolha um cabo na lista. Defina os <b>gates</b> (o trecho da infraestrutura onde o cabo entra e onde sai): selecione o trecho no modelo e use <b>→ Origem</b> e <b>→ Destino</b>.",
            "Clique em <b>▶ CALCULAR ROTA</b>. A rota aparece destacada no modelo com o comprimento.",
            "Revise e clique em <b>💾 Salvar na planilha</b> para gravar rota, comprimento e status."
          ])}
          <h3>Controlando o caminho</h3>
          ${table(["Botão", "O que faz"], [
            ["＋ Passar por (seleção)", "Obriga a rota a passar pelos trechos selecionados no modelo."],
            ["⛔ Não passar por (seleção)", "Proíbe a rota de usar os trechos selecionados."],
            ["🔗 Conectar 2 selecionados / Conectar o vão", "Cria uma ligação manual entre dois trechos que no modelo não se encostam."],
            ["Respeitar nível de tensão", "A rota só usa leitos e conexões do mesmo nível de tensão do gate (eletroduto nunca é bloqueado)."],
            ["Comp. (m) ✎", "Clique no valor (ou F2) para digitar o comprimento real de um trecho, só para aquele cabo."],
            ["📋 Copiar p/ este cabo / vários", "Reaproveita a rota de um cabo em outros cabos com o mesmo caminho."]
          ])}
          <h3>Abas do painel</h3>
          ${table(["Aba", "Para que serve"], [
            ["Cabos", "Importar a planilha, escolher o cabo, ver a rota salva e salvar na planilha."],
            ["Lote", "<b>▶ RODAR LOTE</b> calcula todos os cabos de uma vez. Opção para pular cabos que já têm rota. Nada é gravado até você revisar e usar Salvar na planilha."],
            ["Rota", "Detalhe do cabo atual: gates, vias obrigatórias, trechos proibidos e comprimentos."],
            ["Infraestrutura", "Lista os trechos lidos e quantas ligações cada um tem; mostra peças soltas."],
            ["Diagnóstico", "Inspecionar a seleção e conferir como o Roda Cabos enxerga cada peça."],
            ["Ocupação", "<b>▶ Calcular ocupação</b> e <b>Pintar no modelo</b> para ver a taxa de ocupação dos leitos."]
          ])}
          <p>Também é possível salvar as rotas aprovadas como <b>Selection Sets</b> do Navisworks (<b>🗂 Salvar Sets dos OK</b>).</p>`
      },
      {
        id: "config", title: "Configuração avançada",
        html: `
          <p>Os nomes de parâmetros e tolerâncias ficam em <code>%APPDATA%\\RodaCabosNavisworks\\config.json</code>, que você abre pelo botão <b>Abrir config</b> e aplica com <b>Recarregar config</b>. O padrão já reconhece modelos do Revit em português e inglês.</p>
          ${table(["Ajuste", "Padrão"], [
            ["Tolerância de ligação entre trechos", "0,05 m"],
            ["Vão máximo considerado \"ponte\"", "0,20 m"],
            ["Folga somada ao comprimento", "10%"],
            ["Parâmetro de TAG", "<code>TAG</code> / <code>A1_TAG</code> / Marca"],
            ["Parâmetro de nível de tensão", "<code>Nivel de Tensao</code> e variações"]
          ])}`
      }
    ],
    faq: [
      ["A rota não fecha (sem caminho)", "Veja na aba Infraestrutura se há peças soltas. Use 🔗 Conectar para ligar trechos que não se encostam no modelo, ou confira se o nível de tensão dos leitos bate com o do gate."],
      ["O painel diz \"Modelo não lido\"", "Clique em ⟳ Ler Modelo. Repita sempre que anexar ou atualizar arquivos no Navisworks."],
      ["Calculei e a planilha não mudou", "O cálculo fica como \"Calculado (não salvo)\" até você clicar em 💾 Salvar na planilha. Feche a planilha no Excel antes de salvar."],
      ["O botão não aparece", "Feche o Navisworks por completo e abra de novo. Confirme que é o Manage ou Simulate 2025/2026."]
    ]
  },
  {
    id: "draw-2d",
    name: "Draw 2D",
    tag: "NAVISWORKS · AUTOCAD · DXF",
    icon: "exportar-dwg.png",
    video: "draw-2d.mp4",
    version: "1.2.11",
    programas: "Navisworks e do AutoCAD",
    resumo: "Gere vistas 2D limpas do modelo (planta, elevações, isométricas e câmera) e mande direto para o AutoCAD ou salve em DXF. Inclui envio da seleção 3D para o CAD e exportação de coordenadas.",
    meta: ["Navisworks Manage/Simulate 2025 e 2026", "AutoCAD 2023 a 2026", "Versão 1.2.11"],
    ondeAtiva: "o Draw 2D (painel, Sel. 3D > CAD ou Exportar Coordenadas)",
    ondeDias: "a ferramenta fica liberada e o teste já está contando.",
    sections: [
      {
        id: "requisitos", title: "Requisitos",
        html: `<ul>
          <li>Autodesk <b>Navisworks Manage ou Simulate 2025 ou 2026</b>.</li>
          <li>Para enviar ao AutoCAD: <b>AutoCAD 2023, 2024, 2025 ou 2026</b> aberto com um desenho. Sem AutoCAD, você ainda pode salvar em DXF.</li>
          <li>Internet no momento da ativação. Não precisa de administrador.</li>
        </ul>`
      },
      {
        id: "instalacao", title: "Instalação",
        html: step([
          "Feche o Navisworks e o AutoCAD.",
          "Baixe o instalador na <a href=\"../cliente.html\">Área do Cliente</a> e execute <code>WellTec3D_Draw2D_Setup_v1.2.11.exe</code>.",
          "Conclua a instalação. Ela coloca o Draw 2D no Navisworks 2025/2026 e o importador que leva os desenhos ao AutoCAD.",
          "Abra o Navisworks: no menu <b>Add-Ins</b> aparecem <b>Draw 2D</b>, <b>Sel. 3D &gt; CAD</b> e <b>Exportar Coordenadas</b>."
        ])
      },
      {
        id: "uso", title: "Painel Draw 2D (vistas)",
        html: `
          <p>Abra pelo <b>Add-Ins &gt; Draw 2D</b> ou pelo atalho <kbd>Ctrl+Shift+D</kbd>. O painel guarda uma lista de <b>vistas</b>; cada vista tem a sua <b>DrawList</b> (o conjunto de objetos que ela desenha).</p>
          ${step([
            "Clique em <b>＋ Nova vista ▾</b> e escolha o tipo: Planta (vista de cima), Elevação Norte/Sul/Leste/Oeste, Isométrica NE/NO/SE/SO ou Câmera atual do Navis.",
            "Defina o conteúdo: selecione objetos no Navisworks e clique em <b>+ Adicionar</b> para montar a DrawList. Vazia, a vista usa a seleção atual ou tudo que está visível.",
            "Clique em <b>👁 Gerar pré-visualização</b> (ou duplo clique na vista) para ver o desenho.",
            "Clique em <b>➜ Enviar ao AutoCAD</b> e, no AutoCAD, clique o ponto de inserção. Ou use <b>Salvar DXF...</b>.",
            "Para mandar várias vistas de uma vez, use <b>Enviar todas</b>."
          ])}
          <h3>Configurar a vista (⚙ Configurar)</h3>
          ${table(["Opção", "O que faz"], [
            ["Escala 1:", "Escala do desenho enviado."],
            ["Limpeza", "Bruto (toda aresta da malha), Limpo, <b>Bem limpo (recomendado)</b> ou Mais leve."],
            ["Linhas ocultas", "Esconde o que está embaixo de outra peça."],
            ["Suavizar (arcos)", "Polígonos viram círculos e arcos de verdade."],
            ["Faixa / Cortar / limitar", "Desenha só uma faixa de altura ou respeita a caixa de corte do Navisworks."],
            ["Separar layers por categoria", "Cada categoria do modelo vai para um layer próprio no CAD."],
            ["Simbologia", "Insere símbolos dos instrumentos (TAG), tabela de instrumentos ao lado da planta, bandeirola de gate e chamada de equipamentos."],
            ["Rodar OVERKILL", "Limpa linhas sobrepostas no AutoCAD depois de inserir."]
          ])}
          <p>As vistas criam conjuntos de seleção no Navisworks (pasta em <b>Sets</b>), então ficam salvas junto com o arquivo NWF.</p>`
      },
      {
        id: "sel3d", title: "Sel. 3D > CAD e Exportar Coordenadas",
        html: `
          <h3>Sel. 3D &gt; CAD</h3>
          <p>Selecione objetos no Navisworks e use <b>Add-Ins &gt; Sel. 3D &gt; CAD</b> (atalho <kbd>Ctrl+Shift+C</kbd>). A seleção vai para o AutoCAD aberto como desenho 2D editável.</p>
          <h3>Exportar Coordenadas</h3>
          ${step([
            "Selecione zonas, grupos ou objetos na árvore do Navisworks.",
            "Use <b>Add-Ins &gt; Exportar Coordenadas</b>.",
            "Escolha a referência: <b>Item</b> (nome exibido na árvore) ou <b>Name</b> (nome interno).",
            "Salve o CSV com referência, X, Y e Z (centro de cada objeto)."
          ])}`
      }
    ],
    faq: [
      ["\"O AutoCAD não aceitou o envio agora\"", "Deixe o AutoCAD aberto com um desenho ativo, sem comando em andamento (Esc duas vezes), e envie de novo. Se preferir, salve em DXF e abra no AutoCAD."],
      ["\"Nada para desenhar nesta vista\"", "Confira a DrawList da vista, os itens ocultos no Navisworks e a faixa/corte configurados."],
      ["O desenho ficou pesado", "Use a limpeza \"Bem limpo\" ou \"Mais leve\" e marque Suavizar (arcos)."],
      ["Instrumentos saem como círculo + TAG em vez de blocos", "Os blocos vêm do template <code>TEMPLANTEBLOCOPLANTAS1.dwg</code>, que o instalador coloca em <code>%APPDATA%\\WellTec3D\\Draw2D</code>. Se o arquivo sumiu, reinstale o Draw 2D. Para usar blocos próprios, edite esse arquivo mantendo os nomes dos blocos."]
    ]
  },
  {
    id: "revit-navisworks",
    name: "ModelFlow · Navisworks → Revit",
    tag: "NAVISWORKS · REVIT · C#",
    icon: "revit-navisworks.png",
    video: "enviando-geometria-revit.mp4",
    version: "1.2.9",
    programas: "Navisworks e do Revit",
    resumo: "Envie geometria, linhas de rota, estruturas, instrumentos e pontos do Navisworks direto para o projeto Revit aberto, sem remodelar. E mande a seleção do Revit de volta para o Navisworks.",
    meta: ["Navisworks 2025 e 2026", "Revit 2025 e 2026", "Versão 1.2.9"],
    ondeAtiva: "um botão do ModelFlow no Navisworks",
    ondeDias: "a ferramenta fica liberada e o teste já está contando.",
    sections: [
      {
        id: "requisitos", title: "Requisitos",
        html: `<ul>
          <li>Autodesk <b>Navisworks Manage ou Simulate</b> e <b>Revit</b> da <b>mesma versão</b>: 2025 com 2025, ou 2026 com 2026.</li>
          <li>Os dois programas abertos no mesmo computador.</li>
          <li>Para <b>Enviar instrumentos</b>: a família <code>INSTRUMENTO-GENERICO</code> carregada no projeto Revit.</li>
          <li>Internet no momento da ativação. Não precisa de administrador.</li>
        </ul>`
      },
      {
        id: "instalacao", title: "Instalação",
        html: `${step([
          "Feche o Revit e o Navisworks (o instalador avisa se algum estiver aberto).",
          "Baixe o instalador na <a href=\"../cliente.html\">Área do Cliente</a> e execute <code>WellTec3D_ModelFlow_Setup_v1.2.9.exe</code>.",
          "Conclua a instalação. Ela coloca o ModelFlow no Navisworks 2025/2026 e o add-in no Revit 2025/2026.",
          "No Navisworks aparece a aba <b>ModelFlow_WellTec3D</b>. No Revit, a aba <b>Suplementos (Add-Ins)</b> ganha o painel <b>ModelFlow</b>.",
          "Na primeira vez que abrir o Revit, ele pergunta se carrega o add-in: clique em <b>Sempre carregar</b>."
        ])}`
      },
      {
        id: "ordem", title: "Ordem certa para usar",
        html: `${step([
          "Abra <b>primeiro o Revit</b> e o projeto de destino (a tela inicial não basta: precisa ter um projeto ativo).",
          "Abra o <b>Navisworks</b> da mesma versão e o modelo.",
          "Selecione os itens no Navisworks (vista 3D ou Selection Tree) e clique no botão desejado.",
          "Acompanhe a barra de progresso e confira o resultado no Revit."
        ])}
        ${note("Importante", "Mantenha o Revit aberto com o projeto de destino ativo durante toda a transferência.", true)}`
      },
      {
        id: "uso", title: "Botões e o que cada um faz",
        html: `
          ${table(["Botão (Navisworks)", "O que faz no Revit"], [
            ["Enviar geometria", "Cria a geometria selecionada como DirectShape (Modelos Genéricos). Pergunta se combina tudo em uma peça por lote ou mantém cada item separado."],
            ["Enviar linhas de rota", "Estima a linha de centro de cada item (tubos, eletrodutos, leitos) e cria como Linha de Modelo."],
            ["Enviar estrutura", "Decide entre caixa (viga, pilar, laje) ou cilindro (tubo, vaso, tanque) e cria um sólido simplificado. Ótimo a partir de nuvem de pontos. Envie uma peça isolada por vez."],
            ["Enviar instrumentos", "Posiciona um <code>INSTRUMENTO-GENERICO</code> na posição de cada item. Antes, você escolhe qual propriedade do Navisworks vira o Tag. Nunca duplica Tag: se já existe, só reposiciona."],
            ["Enviar pontos", "Envia os pontos da medição atual (Review &gt; Measure &gt; Point to Point). O Revit cria marcadores de 10 mm."]
          ])}
          <h3>Do Revit para o Navisworks</h3>
          <p>No Revit, selecione elementos e clique em <b>Suplementos &gt; ModelFlow &gt; Enviar seleção para Navis</b>. Eles são exportados e anexados no Navisworks aberto, na mesma coordenada compartilhada.</p>
          <h3>Combinar ou não combinar (Enviar geometria)</h3>
          ${table(["Opção", "Quando usar"], [
            ["Combinar", "Referência visual e seleções grandes; fica mais organizado e leve."],
            ["Não combinar", "Quando você precisa selecionar, ocultar ou apagar peças individualmente no Revit."]
          ])}
          ${note("Modelos grandes", "A transferência é dividida em lotes de até 100.000 triângulos. Mesmo combinando, podem ser criados vários DirectShapes. O botão Cancelar para no próximo ponto seguro; lotes já enviados ficam no Revit.")}
          <p>A geometria enviada é uma <b>referência coordenada</b>: ela não vira parede, tubo ou família paramétrica automaticamente.</p>`
      }
    ],
    faq: [
      ["\"O Revit não respondeu\"", "Abra o Revit, abra um projeto e só depois use o botão no Navisworks. Confirme que os dois são da mesma versão."],
      ["A geometria apareceu em outro lugar", "Confira unidades, ponto de origem e coordenadas compartilhadas entre o modelo do Navisworks e o projeto Revit."],
      ["\"A família INSTRUMENTO-GENERICO não está carregada\"", "Carregue essa família no projeto Revit antes de usar Enviar instrumentos."],
      ["O Revit ficou lento", "Envie seleções menores ou use a opção Combinar."],
      ["Os botões não aparecem", "Feche e abra o Navisworks. Confirme que a instalação terminou e que é a versão 2025 ou 2026."]
    ]
  },
  {
    id: "arvore-itens-revit",
    name: "Árvore Itens Revit",
    tag: "NAVISWORKS · C#",
    icon: "buscador-elementos.png",
    video: null,
    version: "0.2.1",
    programas: "Navisworks",
    resumo: "Encontre no Navisworks qualquer item que veio do Revit: a lista agrupa por família e disciplina, mostra cada elemento pelo TAG e seleciona ou dá zoom direto no modelo.",
    meta: ["Navisworks Manage/Simulate 2025 e 2026", "Modelos exportados do Revit", "Versão 0.2.1"],
    ondeAtiva: "a Árvore Itens Revit",
    ondeDias: "a janela da ferramenta abre e o teste já está contando.",
    sections: [
      {
        id: "requisitos", title: "Requisitos",
        html: `<ul>
          <li>Autodesk <b>Navisworks Manage ou Simulate 2025 ou 2026</b>.</li>
          <li>Modelo vindo do Revit (NWC/NWD/NWF). Quanto mais parâmetros o Revit exportar (TAG, família, disciplina, Element ID), melhor a lista.</li>
          <li>Internet no momento da ativação. Não precisa de administrador.</li>
        </ul>`
      },
      {
        id: "instalacao", title: "Instalação",
        html: step([
          "Feche o Navisworks.",
          "Baixe o instalador na <a href=\"../cliente.html\">Área do Cliente</a> e execute <code>WellTec3D_ArvoreItensRevit_Setup_v0.2.1.exe</code>.",
          "Conclua a instalação (ela serve para o Navisworks 2025 e 2026 ao mesmo tempo).",
          "Abra o Navisworks e o modelo. No menu <b>Add-Ins</b>, clique em <b>Árvore Itens Revit</b>."
        ])
      },
      {
        id: "uso", title: "Como usar",
        html: `
          <p>Ao abrir, a ferramenta lê o modelo e monta a lista <b>Itens do Revit no Navisworks</b>. Cada grupo é <b>Família - Disciplina</b>, com o número de instâncias; abrindo o grupo, cada item aparece como <code>TAG (ITEM) | Tipo | ID</code>.</p>
          ${table(["Controle", "O que faz"], [
            ["Origem da lista", "<b>Automático</b> (usa as propriedades do Revit; se não houver, usa a árvore de seleção), <b>Atributos</b> (só propriedades do Revit) ou <b>Árvore de seleção</b> (nomes dos nós)."],
            ["Buscar / Buscar em", "Filtra a lista pelo texto digitado. Escolha em qual campo buscar: todos, TAG, família, tipo, categoria, disciplina, item, Element ID, nome ou caminho do nó, ou qualquer propriedade do modelo."],
            ["Disciplina", "Mostra só os itens de uma disciplina, ou todas."],
            ["Só categorias de equipamento/instrumento", "Deixa na lista só equipamentos, instrumentos e dispositivos. Desmarque se a lista vier vazia."],
            ["Selecionar", "Seleciona no Navisworks o item marcado na lista."],
            ["Selecionar grupo", "Seleciona no Navisworks todos os itens do grupo marcado."],
            ["Zoom seguro", "Seleciona o item e aproxima a vista nele."],
            ["Atualizar", "Lê o modelo de novo (use depois de anexar ou atualizar arquivos)."],
            ["Diagnóstico", "Mostra quais categorias e propriedades foram encontradas e por que itens ficaram de fora. Útil quando a lista vem vazia."]
          ])}
          <h3>Parâmetros que a ferramenta reconhece</h3>
          ${table(["Informação", "Nomes procurados"], [
            ["TAG", "<code>TAG</code>, <code>A1_TAG</code>, Marca/Mark"],
            ["Disciplina", "<code>DISCIPLINA</code> (sem valor, vai para \"SEM DISCIPLINA\")"],
            ["Família / Tipo", "Nome da família e nome do tipo exportados pelo Revit"],
            ["Element ID", "ID do elemento no Revit"]
          ])}
          ${note("Dica", "As preferências (origem da lista, campo de busca e filtro de categorias) ficam salvas e voltam na próxima vez.")}`
      }
    ],
    faq: [
      ["A lista veio vazia", "Troque a Origem da lista para Árvore de seleção, desmarque \"Só categorias de equipamento\" ou clique em Diagnóstico para ver o que o modelo trouxe."],
      ["Itens aparecem como \"(sem TAG)\"", "O parâmetro de TAG não veio na exportação do Revit. Confira se o NWC foi exportado com as propriedades do elemento."],
      ["Anexei um arquivo e ele não aparece", "Clique em Atualizar."],
      ["O comando não aparece em Add-Ins", "Feche o Navisworks por completo e abra de novo. Confirme que é o Manage ou Simulate 2025/2026."]
    ]
  },
  {
    id: "well-translation",
    name: "Well Translation",
    tag: "WINDOWS · TRADUÇÃO · IA",
    icon: "well-translation.png",
    video: null,
    version: "1.0.2",
    programas: "Windows",
    resumo: "Tradutor que fica perto do relógio do Windows: traduz o texto que você seleciona em qualquer programa, corrige o inglês, lê texto de imagens e escreve com IA.",
    meta: ["Windows 10 ou 11 (64 bits)", "Funciona em qualquer programa", "Versão 1.0.2"],
    ondeAtiva: "o Well Translation (logo ao abrir)",
    ondeDias: "o Well Translation abre perto do relógio e o teste já está contando.",
    sections: [
      {
        id: "requisitos", title: "Requisitos",
        html: `<ul>
          <li><b>Windows 10 ou 11, 64 bits</b>.</li>
          <li><b>.NET 10 Desktop Runtime</b> da Microsoft. Se não tiver, o instalador baixa e instala sozinho (pede permissão de administrador só nessa etapa).</li>
          <li>Internet para traduzir e na ativação.</li>
          <li>Opcional: chave do <b>Google Gemini</b> (tem plano grátis) ou do <b>Claude</b> para as funções de IA. Sem chave, a tradução usa os tradutores gratuitos.</li>
        </ul>`
      },
      {
        id: "instalacao", title: "Instalação",
        html: step([
          "Baixe o instalador na <a href=\"../cliente.html\">Área do Cliente</a> e execute <code>WellTec3D_WellTranslation_Setup_v1.0.2.exe</code>.",
          "Se aparecer a etapa do .NET 10, confirme a instalação da Microsoft e aguarde.",
          "Escolha se quer atalho na Área de Trabalho e se o programa abre junto com o Windows.",
          "Ao abrir pela primeira vez, ative com a chave do seu teste. Depois o ícone fica perto do relógio."
        ])
      },
      {
        id: "chave-gemini", title: "Como criar a chave grátis do Gemini",
        html: `<p>Para <b>traduzir</b> você não precisa de chave. Ela só é necessária para a <b>Escrita com IA</b> (Revisão, Resumo, Amigável, Profissional, Conciso e Gerador de texto). Basta fazer uma vez.</p>
          ${step([
            "No Well Translation, abra <b>Ajustes</b>. Enquanto não houver chave, o passo a passo aparece no topo da tela.",
            "Clique em <b>Abrir o site do Gemini</b> (ou acesse <a href=\"https://aistudio.google.com/apikey\" target=\"_blank\" rel=\"noopener\">aistudio.google.com/apikey</a>), entre com a sua conta Google e aceite os termos.",
            "Conta nova já pode vir com uma chave pronta na lista. Se não tiver, clique em <b>Create API key</b> (Criar chave de API). Copie a chave inteira.",
            "Volte ao Well Translation e clique em <b>Colar chave e testar</b>. Quando aparecer <b>Funcionando!</b>, a IA está liberada."
          ])}
          ${note("Não compartilhe a sua chave", "Ela funciona como uma senha. Se alguém tiver acesso, apague a chave no site do Gemini e crie outra.")}
          ${note("Plano grátis do Google", "Tem limite de pedidos por minuto e por dia. Nele, o Google pode usar os textos enviados para melhorar os produtos dele: não envie textos sigilosos nem dados pessoais. O Google exige 18 anos ou mais.", true)}`
      },
      {
        id: "uso", title: "Como usar",
        html: `
          ${table(["Função", "Como fazer"], [
            ["Traduzir o que está selecionado", "Selecione o texto em qualquer programa e aperte <b>Ctrl+C duas vezes</b>. A tradução aparece na hora."],
            ["Lápis", "Ao selecionar um texto aparece um <b>lápis</b>; clique nele para abrir a <b>Escrita com IA</b> (revisão, reescrever, resumo, tom profissional, amigável ou conciso)."],
            ["Texto dentro de imagem", "Aperte <b>Ctrl+Alt+I</b> (ou \"Capturar a tela e traduzir\"), marque a área da tela e o texto é lido e traduzido."],
            ["Janela Traduzir", "Digite ou cole o texto, escolha o idioma e clique em Traduzir. Botões para ouvir, copiar e substituir."],
            ["Inglês corrigido", "Se você escrever em inglês com erro, aparece a <b>frase certa</b> junto da tradução."],
            ["Histórico", "Todas as traduções e textos da IA ficam salvos e podem ser pesquisados."]
          ])}
          <h3>Ajustes</h3>
          ${table(["Ajuste", "O que faz"], [
            ["De onde vem a tradução", "Automático, Google, Microsoft, MyMemory, Lingva, DeepL ou LibreTranslate, ou IA (Gemini/Claude)."],
            ["Qual IA usar", "Google Gemini ou Claude da Anthropic, com a sua chave. A chave fica guardada criptografada só no seu computador."],
            ["Programas sem o lápis", "Lista de programas em que o lápis não aparece (ex.: AutoCAD, Revit, Navisworks)."],
            ["Atalho da captura", "Troque o atalho de capturar a tela."],
            ["Abrir com o Windows", "Deixa o programa sempre pronto perto do relógio."]
          ])}
          ${note("Privacidade", "O texto que você traduz vai para o serviço de tradução ou IA escolhido nos Ajustes. As chaves e o histórico ficam só no seu computador.")}`
      }
    ],
    faq: [
      ["Ctrl+C duas vezes não traduz", "Confira em Ajustes se \"Traduzir com Ctrl+C duas vezes\" está ligado e se o programa está aberto (ícone perto do relógio)."],
      ["A IA diz que a chave foi recusada", "Se você acabou de criar a chave do Gemini, espere 1 minuto e clique em Testar de novo. Se continuar, copie a chave inteira outra vez e use Colar chave e testar, em Ajustes."],
      ["O lápis atrapalha em algum programa", "Coloque o nome do programa em \"Programas sem o lápis\" nos Ajustes."],
      ["O instalador parou no .NET 10", "Instale o \".NET Desktop Runtime 10\" pelo site da Microsoft e rode o instalador de novo."]
    ]
  }
];

// Pagina --------------------------------------------------------------------
function render(t) {
  const sections = [
    ...(t.video ? [{ id: "video", title: "Vídeo de demonstração", html: `<video controls preload="metadata"><source src="../assets/videos/${t.video}" type="video/mp4">Seu navegador não suporta vídeo HTML5.</video>` }] : []),
    ...t.sections,
    secaoAtivacao(t),
    secaoAtualizacao(t),
    { id: "duvidas", title: "Problemas comuns", html: faq(t.faq) },
    secaoSuporte(t)
  ];
  const toc = sections.map((s) => `<a href="#${s.id}">${s.title}</a>`).join("\n          ");
  const body = sections.map((s, i) => `
        <section id="${s.id}">
          <h2><span class="num">${String(i + 1).padStart(2, "0")}</span>${s.title}</h2>
          ${s.html.trim()}
        </section>`).join("");

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Manual da ferramenta ${t.name} da WellTec3D: instalação, ativação e uso.">
  <title>Manual ${t.name} | WellTec3D</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../styles.css">
  <link rel="stylesheet" href="manual.css">
</head>
<body class="manual-page">
  <!-- Gerado por scripts/build-manuais.js: edite la, nao aqui. -->
  <header class="site-header">
    <a class="brand" href="../index.html" aria-label="WellTec3D - Início">
      <span class="brand-mark" aria-hidden="true"><span></span><span></span><span></span></span>
      <span class="brand-copy"><strong>WELLTEC3D</strong><small>SOLUÇÕES EM DETALHAMENTO</small></span>
    </a>
    <a class="button button-small button-outline" href="../cliente.html">Área do cliente</a>
  </header>

  <main>
    <section class="manual-hero">
      <div class="container manual-hero-inner">
        <div class="manual-icon" aria-hidden="true"><img src="../assets/plugin-icons/${t.icon}" alt=""></div>
        <div>
          <small>MANUAL · ${t.tag}</small>
          <h1>${t.name}</h1>
          <p>${t.resumo}</p>
          <div class="manual-meta">${t.meta.map((m) => `<span>${m}</span>`).join("")}</div>
          <div class="manual-actions">
            <a class="button button-primary" href="../teste-gratis.html?ferramenta=${t.id}">Testar 14 dias grátis <span>↗</span></a>
            <button class="button button-small button-outline" type="button" onclick="window.print()">Salvar em PDF / imprimir</button>
          </div>
        </div>
      </div>
    </section>

    <div class="container manual-layout">
      <nav class="manual-toc" aria-label="Conteúdo do manual">
        <strong>CONTEÚDO</strong>
          ${toc}
      </nav>
      <div class="manual-body">${body}
      </div>
    </div>
  </main>

  <footer class="manual-footer">
    <div class="container">WellTec3D · ${t.name} v${t.version} · <a href="../index.html">weltec3d-site.vercel.app</a></div>
  </footer>
</body>
</html>
`;
}

fs.mkdirSync(outDir, { recursive: true });
for (const t of TOOLS) {
  fs.writeFileSync(path.join(outDir, `${t.id}.html`), render(t));
  console.log(`manuais/${t.id}.html`);
}
