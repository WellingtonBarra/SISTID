const modelos = [
  {
    "id": "010",
    "tipo": "hbar",
    "nome": "Barras horizontais",
    "descricao": "Comprimentos proporcionais aos valores.",
    "familia": "Barras horizontais",
    "nivel": "simples",
    "campos": [
      {
        "nome": "Categoria",
        "tipo": "t"
      },
      {
        "nome": "Valor",
        "tipo": "n"
      }
    ],
    "dados": [],
    "estrutura": "individual"
  },
  {
    "id": "026",
    "tipo": "donut",
    "nome": "Rosca de composição",
    "descricao": "Participações com total no centro.",
    "familia": "Participação circular",
    "nivel": "simples",
    "campos": [
      {
        "nome": "Categoria",
        "tipo": "t"
      },
      {
        "nome": "Quantidade",
        "tipo": "n"
      }
    ],
    "dados": [],
    "estrutura": "individual"
  }
];
const familias = [...new Set(modelos.map(m=>m.familia))];
