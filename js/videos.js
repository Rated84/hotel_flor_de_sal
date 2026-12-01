/**
 * FLOR DE SAL HOTEL — LISTA DE VÍDEOS DA GALERIA (galeria.html e index.html)
 *
 * COMO ADICIONAR UM VÍDEO:
 *   1. Comprima o arquivo em MP4 (H.264, yuv420p, faststart) e salve em videos/.
 *      Use nomes minúsculos, sem acentos e sem espaços: "fachada.mp4".
 *   2. Salve a imagem de capa (.webp) em videos/posters/.
 *   3. Copie um bloco abaixo e troque os dados.
 *
 *   src       → caminho do vídeo (relativo, SEM "/" no início)
 *   poster    → imagem de capa exibida antes da reprodução
 *   titulo    → nome que aparece no card e no player
 *   categoria → usada nos filtros da aba Vídeos (uma categoria nova cria um botão sozinha)
 *   duracao   → tempo exibido no selo do card (ex.: "0:10")
 *   legenda   → descrição exibida ao abrir o vídeo em tela cheia
 *   destaque  → true para aparecer na aba Vídeos da página inicial (ideal até 4)
 *
 * A ordem da lista é a ordem em que os vídeos aparecem.
 */
const VIDEOS_GALERIA = [
    {
        src: "videos/fachada.mp4",
        poster: "videos/posters/fachada.webp",
        titulo: "Fachada & Chegada ao Hotel",
        categoria: "Arquitetura",
        duracao: "0:10",
        legenda: "Pórtico de acesso em pedra natural, marquise em madeira e chegada ao Flor de Sal Hotel sob a luz da Costa Branca.",
        destaque: true
    },
    {
        src: "videos/percurso-area-externa.mp4",
        poster: "videos/posters/percurso-area-externa.webp",
        titulo: "Percurso — Piscinas & Bar Molhado",
        categoria: "Lazer",
        duracao: "0:30",
        legenda: "Passeio arquitetônico em 3D pela área externa, espreguiçadeiras dentro d'água, coqueiros e o bar molhado central.",
        destaque: true
    },
    {
        src: "videos/area-de-lazer.mp4",
        poster: "videos/posters/area-de-lazer.webp",
        titulo: "Área de Lazer & Espreguiçadeiras",
        categoria: "Lazer",
        duracao: "0:05",
        legenda: "Convivência ao redor da piscina de formas orgânicas com espreguiçadeiras submersas e sombra dos coqueiros.",
        destaque: true
    },
    {
        src: "videos/piscina-lazer.mp4",
        poster: "videos/posters/piscina-lazer.webp",
        titulo: "Piscina Principal",
        categoria: "Lazer",
        duracao: "0:05",
        legenda: "Hóspedes desfrutando da piscina principal emoldurada pelos blocos de hospedagem em tons minerais e terracota.",
        destaque: false
    },
    {
        src: "videos/restaurante-noite.mp4",
        poster: "videos/posters/restaurante-noite.webp",
        titulo: "Restaurante à Noite",
        categoria: "Gastronomia",
        duracao: "0:05",
        legenda: "Atmosfera intimista do salão gastronômico com iluminação cênica, grandes janelas pivotantes e vista para os jardins.",
        destaque: true
    },
    {
        src: "videos/restaurante-dia.mp4",
        poster: "videos/posters/restaurante-dia.webp",
        titulo: "Restaurante de Dia",
        categoria: "Gastronomia",
        duracao: "0:05",
        legenda: "Salão banhado por luz natural filtrada por toldos tensionados com ventilação cruzada voltada para o paisagismo.",
        destaque: false
    },
    {
        src: "videos/varanda-quarto.mp4",
        poster: "videos/posters/varanda-quarto.webp",
        titulo: "Varanda dos Quartos",
        categoria: "Quartos",
        duracao: "0:05",
        legenda: "Vista privilegiada da varanda privativa com guarda-corpo em madeira natural e rede de descanso voltada para a piscina.",
        destaque: false
    },
    {
        src: "videos/espaco-kids.mp4",
        poster: "videos/posters/espaco-kids.webp",
        titulo: "Espaço Kids",
        categoria: "Esportes & Kids",
        duracao: "0:05",
        legenda: "Playground ao ar livre integrado ao gramado e às árvores para o lazer seguro de toda a família.",
        destaque: false
    },
    {
        src: "videos/quadra-esportes.mp4",
        poster: "videos/posters/quadra-esportes.webp",
        titulo: "Quadra Poliesportiva",
        categoria: "Esportes & Kids",
        duracao: "0:05",
        legenda: "Quadra poliesportiva integrada à quadra de vôlei de areia em meio à área verde do resort.",
        destaque: false
    },
    {
        src: "videos/percurso-esportes-area-verde.mp4",
        poster: "videos/posters/percurso-esportes-area-verde.webp",
        titulo: "Percurso — Esportes & Área Verde",
        categoria: "Esportes & Kids",
        duracao: "0:28",
        legenda: "Caminhada em 3D pelos passeios em pedra natural que conectam as quadras esportivas aos jardins tropicais.",
        destaque: false
    }
];
