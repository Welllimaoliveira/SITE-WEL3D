// Catalogo das ferramentas pagas com teste gratuito.
// installer: caminho do arquivo no bucket privado do Supabase Storage (SUPABASE_BUCKET).
// Deixe null enquanto o instalador nao estiver pronto: o painel mostra "em preparacao".
// stage: "pronto" (teste liberado) | "beta" | "breve" (aparece na vitrine, sem teste ainda).

const TRIAL_DAYS = 14;

const PRODUCTS = [
  {
    id: "arvore-projeto",
    line: "revit",
    name: "Árvore do Projeto",
    platform: "REVIT · C#",
    summary: "Organize e navegue por vistas, folhas e estrutura do projeto em uma árvore dedicada.",
    icon: "assets/plugin-icons/arvore-projeto.png",
    video: "assets/videos/arvore-projeto.mp4",
    installer: "arvore-projeto/WellTec3D_ArvoreProjeto_Setup_v1.1.0.exe", // conteudo da v1.1.1: no Supabase foi substituido mantendo o nome
    fileName: "WellTec3D_ArvoreProjeto_Setup_v1.1.1.exe",
    version: "1.1.1",
    sha256: "8ae0faefbb3d50510ffb8db5f88a08d5b4cab7253c3e94a9740ca1312a838df5",
    size: 2130847,
    notes: "Agora a ferramenta avisa e se atualiza sozinha.",
    manual: "manuais/arvore-projeto.html",
    stage: "pronto"
  },
  {
    id: "wel-spda",
    line: "revit",
    name: "WEL SPDA",
    platform: "REVIT · SPDA · NBR 5419",
    summary: "Projete o SPDA no Revit: malha de captação automática, captores, descidas, anel de aterramento, esfera rolante, folha de proteção e memorial de cálculo pela NBR 5419.",
    icon: "assets/plugin-icons/wel-spda.svg",
    video: null,
    installer: "wel-spda/WellTec3D_WelSpda_Setup_v1.4.0.exe", // conteudo da v1.4.1: no Supabase foi substituido mantendo o nome
    fileName: "WellTec3D_WelSpda_Setup_v1.4.1.exe",
    version: "1.4.1",
    sha256: "607cabadeb0d486b2232f6f3339bd1f374742a21a79db63b8a82d1c086ea1aef",
    size: 2202268,
    notes: "Agora a ferramenta avisa e se atualiza sozinha.",
    manual: "manuais/wel-spda.html",
    stage: "pronto"
  },
  {
    id: "roda-cabos",
    line: "navisworks",
    name: "Roda Cabos",
    platform: "NAVISWORKS · ROTEAMENTO",
    summary: "Calcule a rota dos cabos no modelo a partir da planilha: origem, destino, gates, vias obrigatórias e trechos proibidos, com lista de materiais para Excel.",
    icon: "assets/plugin-icons/roda-cabos.png",
    video: "assets/videos/roda-cabos.mp4",
    installer: "Roda_cabos/WellTec3D_RodaCabos_Setup_v1.1.8.exe", // conteudo da v1.1.9: no Supabase foi substituido mantendo o nome
    fileName: "WellTec3D_RodaCabos_Setup_v1.1.9.exe",
    version: "1.1.9",
    sha256: "1b3029ba5f915ace321b5981ae4d04532f6a086736609d7bf57d778670efb84d",
    size: 2215660,
    notes: "Agora a ferramenta avisa e se atualiza sozinha.",
    manual: "manuais/roda-cabos.html",
    stage: "pronto"
  },
  {
    id: "draw-2d",
    line: "navisworks",
    name: "Draw 2D",
    platform: "NAVISWORKS · AUTOCAD · DXF",
    summary: "Gere vistas 2D limpas (planta, elevações, isométricas) e plantas em DXF a partir do modelo, envie a seleção para o AutoCAD e exporte coordenadas.",
    icon: "assets/plugin-icons/exportar-dwg.png",
    video: "assets/videos/draw-2d.mp4",
    installer: "draw-2d/WellTec3D_Draw2D_Setup_v1.2.10.exe", // conteudo da v1.2.11: no Supabase foi substituido mantendo o nome
    fileName: "WellTec3D_Draw2D_Setup_v1.2.11.exe",
    version: "1.2.11",
    sha256: "0d95ca9261c5f8763d077885ea0cb9b1ece0f567746a0800fa7452901d0d8c11",
    size: 2261297,
    notes: "Agora a ferramenta avisa e se atualiza sozinha.",
    manual: "manuais/draw-2d.html",
    stage: "pronto"
  },
  {
    id: "revit-navisworks",
    line: "navisworks",
    name: "ModelFlow · Navisworks → Revit",
    platform: "NAVISWORKS · REVIT · C#",
    summary: "Envie geometria, linhas de rota, estruturas, instrumentos e pontos do Navisworks direto para o documento Revit aberto, e a seleção do Revit de volta para o Navisworks.",
    icon: "assets/plugin-icons/revit-navisworks.png",
    video: "assets/videos/enviando-geometria-revit.mp4",
    installer: "revit-navisworks/WellTec3D_ModelFlow_Setup_v1.2.8.exe", // conteudo da v1.2.9: no Supabase foi substituido mantendo o nome
    fileName: "WellTec3D_ModelFlow_Setup_v1.2.9.exe",
    version: "1.2.9",
    sha256: "c737d88c637227c73cc1bc0dcbb4d7dcedf13b4ff2ed513d350ca636b1a71897",
    size: 2165334,
    notes: "Agora a ferramenta avisa e se atualiza sozinha.",
    manual: "manuais/revit-navisworks.html",
    stage: "pronto"
  },
  {
    id: "arvore-itens-revit",
    line: "navisworks",
    name: "Árvore Itens Revit",
    platform: "NAVISWORKS · C#",
    summary: "Busque, agrupe e selecione no Navisworks os itens exportados do Revit, por categoria, família e parâmetro.",
    icon: "assets/plugin-icons/buscador-elementos.png",
    video: null,
    installer: "arvore-itens-revit/WellTec3D_ArvoreItensRevit_Setup_v0.2.0.exe", // conteudo da v0.2.1: no Supabase foi substituido mantendo o nome
    fileName: "WellTec3D_ArvoreItensRevit_Setup_v0.2.1.exe",
    version: "0.2.1",
    sha256: "9c9b6a70ae06d83a3a6c9d1423e2c3cffad8ccbfe8abf4fed7e3c915b6ac46e0",
    size: 2130222,
    notes: "Agora a ferramenta avisa e se atualiza sozinha.",
    manual: "manuais/arvore-itens-revit.html",
    stage: "pronto"
  },
  {
    id: "extrator-e3d",
    line: "navisworks",
    name: "Extrator de Conexões E3D",
    platform: "NAVISWORKS · E3D · CSV",
    summary: "Varra o modelo no Navisworks e exporte a conectividade dos elementos em CSV para análise.",
    icon: "assets/plugin-icons/extrator-e3d.png",
    video: null,
    installer: null,
    version: "beta",
    stage: "beta"
  },
  {
    id: "roteador-e3d",
    line: "navisworks",
    name: "Roteador E3D",
    platform: "NAVISWORKS · GRAFOS",
    summary: "Encontre caminhos entre elementos usando grafos de conexões e regras de projeto.",
    icon: "assets/plugin-icons/roteador-e3d.png",
    video: null,
    installer: null,
    version: "beta",
    stage: "beta"
  },
  {
    id: "well-translation",
    line: "windows",
    name: "Well Translation",
    platform: "WINDOWS · TRADUÇÃO · IA",
    summary: "Tradutor que fica perto do relógio: selecione um texto em qualquer programa e traduza com Ctrl+C duas vezes, corrija o inglês, capture texto de imagens e escreva com IA (Gemini ou Claude).",
    icon: "assets/plugin-icons/well-translation.png",
    video: null,
    installer: "well-translation/WellTec3D_WellTranslation_Setup_v1.0.1.exe", // conteudo da v1.0.2: no Supabase foi substituido mantendo o nome
    fileName: "WellTec3D_WellTranslation_Setup_v1.0.2.exe",
    version: "1.0.2",
    sha256: "cbdd98eac4a5c2bbe09b5f87cc5bff0944bb165d7fb5d07eecb688665c2ad69a",
    size: 9300912,
    notes: "Agora a ferramenta avisa e se atualiza sozinha.",
    manual: "manuais/well-translation.html",
    stage: "pronto"
  }
];

const LINES = {
  revit: { name: "Linha Revit", tag: "REVIT" },
  navisworks: { name: "Navis Suite", tag: "NAVISWORKS" },
  windows: { name: "Apps para Windows", tag: "WINDOWS" }
};

function findProduct(id) {
  return PRODUCTS.find((product) => product.id === id) || null;
}

function publicProduct(product) {
  const { installer, fileName, sha256, size, notes, ...rest } = product;
  return { ...rest, hasInstaller: Boolean(installer) };
}

module.exports = { TRIAL_DAYS, PRODUCTS, LINES, findProduct, publicProduct };
