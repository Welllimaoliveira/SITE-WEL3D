// Catalogo das ferramentas pagas com teste gratuito.
// installer: caminho do arquivo no bucket privado do Supabase Storage (SUPABASE_BUCKET).
// Deixe null enquanto o instalador nao estiver pronto: o painel mostra "em preparacao".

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
    installer: "arvore-projeto/WellTec3D_ArvoreProjeto_Setup_v1.1.0.exe",
    version: "1.1.0",
    stage: "pronto"
  },
  {
    id: "revit-navisworks",
    line: "navisworks",
    name: "Revit → Navisworks",
    platform: "REVIT · NAVISWORKS · C#",
    summary: "Envie a geometria do Revit para o Navisworks com menos etapas manuais na coordenação.",
    icon: "assets/plugin-icons/revit-navisworks.png",
    video: "assets/videos/enviando-geometria-revit.mp4",
    installer: null,
    version: "1.0.0",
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
  }
];

const LINES = {
  revit: { name: "Linha Revit", tag: "REVIT" },
  navisworks: { name: "Navis Suite", tag: "NAVISWORKS" }
};

function findProduct(id) {
  return PRODUCTS.find((product) => product.id === id) || null;
}

function publicProduct(product) {
  const { installer, ...rest } = product;
  return { ...rest, hasInstaller: Boolean(installer) };
}

module.exports = { TRIAL_DAYS, PRODUCTS, LINES, findProduct, publicProduct };
