const portal = document.getElementById('portal');
const cartao = document.getElementById('cartao');
const imagemPersonagem = document.getElementById('imagem-personagem');
const nomePersonagem = document.getElementById('nome-personagem');
const statusPersonagem = document.getElementById('status-personagem');
const especiePersonagem = document.getElementById('especie-personagem');
const personalidadePersonagem = document.getElementById('personalidade-personagem');
const frasePersonagem = document.getElementById('frase-personagem');
const painelPersonagens = document.getElementById('painel-personagens');
const botaoRerolar = document.getElementById('botao-rerolar');

const personalidades = [
    "Corajoso como Rick",
    "Curioso como Morty",
    "Irônico como Summer",
    "Genial e caótico como Rick",
    "Aventureiro como Morty"
];

const frases = [
    "Wubba Lubba Dub-Dub!",
    "Nada importa, Morty.",
    "O universo é um caos controlado.",
    "A ciência é meu Deus!",
    "As aventuras nunca acabam!"
];

function traduzirStatus(status) {
    if (status === 'Alive') return 'Vivo';
    if (status === 'Dead') return 'Morto';
    return 'Desconhecido';
}

portal.addEventListener('click', async () => {
    portal.style.transform = "scale(1.3)";
    setTimeout(() => portal.style.transform = "scale(1)", 500);

    const idAleatorio = Math.floor(Math.random() * 826) + 1;
    const resposta = await fetch(`https://rickandmortyapi.com/api/character/${idAleatorio}`);
    const dados = await resposta.json();

    imagemPersonagem.src = dados.image;
    nomePersonagem.textContent = dados.name;
    statusPersonagem.textContent = `Status: ${traduzirStatus(dados.status)}`;
    especiePersonagem.textContent = `Espécie: ${dados.species}`;
    personalidadePersonagem.textContent = personalidades[Math.floor(Math.random() * personalidades.length)];
    frasePersonagem.textContent = frases[Math.floor(Math.random() * frases.length)];

    cartao.classList.remove('oculto');
});

function gerarIdsUnicos(qtd, max) {
    const set = new Set();
    while (set.size < qtd) set.add(Math.floor(Math.random() * max) + 1);
    return Array.from(set);
}

async function buscarPersonagens(ids) {
    const resp = await fetch(`https://rickandmortyapi.com/api/character/${ids.join(',')}`);
    const dados = await resp.json();
    return Array.isArray(dados) ? dados : [dados];
}

async function buscarNomeEpisodio(url) {
    const resp = await fetch(url);
    const ep = await resp.json();
    return ep.name || 'Desconhecido';
}

function toggleFavorito(botao, personagem) {
    const favoritos = JSON.parse(localStorage.getItem('favoritos') || '[]');
    const existe = favoritos.find(f => f.id === personagem.id);

    if (existe) {
        const novos = favoritos.filter(f => f.id !== personagem.id);
        localStorage.setItem('favoritos', JSON.stringify(novos));
        botao.classList.remove('ativo');
    } else {
        favoritos.push(personagem);
        localStorage.setItem('favoritos', JSON.stringify(favoritos));
        botao.classList.add('ativo');
    }
}

async function montarCards() {
    const quantidade = 8;
    const ids = gerarIdsUnicos(quantidade, 826);
    const personagens = await buscarPersonagens(ids);
    const promEps = personagens.map(p => buscarNomeEpisodio(p.episode[0]));
    const nomesEps = await Promise.all(promEps);

    painelPersonagens.innerHTML = '';
    personagens.forEach((p, i) => {
        const tema = Math.random() < 0.5 ? 'rick' : 'morty';

        const div = document.createElement('div');
        div.className = `card-personagem tema-${tema}`;

        const img = document.createElement('img');
        img.className = 'thumb';
        img.src = p.image;

        const conteudo = document.createElement('div');
        conteudo.className = 'card-conteudo';

        const cabecalho = document.createElement('div');
        cabecalho.className = 'cabecalho-card';

        const nome = document.createElement('h3');
        nome.className = 'nome';
        nome.textContent = p.name;

        const botaoFav = document.createElement('button');
        botaoFav.className = 'botao-favorito';
        botaoFav.textContent = '⭐';

        const favoritos = JSON.parse(localStorage.getItem('favoritos') || '[]');
        if (favoritos.some(f => f.id === p.id)) {
            botaoFav.classList.add('ativo');
        }

        botaoFav.addEventListener('click', () => toggleFavorito(botaoFav, p));

        cabecalho.appendChild(nome);
        cabecalho.appendChild(botaoFav);

        const linha = document.createElement('div');
        linha.className = 'linha-info';

        const status = document.createElement('div');
        status.textContent = `${traduzirStatus(p.status)} • ${p.species}`;

        const local = document.createElement('div');
        local.className = 'local';
        local.textContent = `Última localização: ${p.location.name}`;

        const episodio = document.createElement('div');
        episodio.className = 'episodio';
        episodio.textContent = `Primeira aparição: ${nomesEps[i]}`;

        linha.appendChild(status);
        linha.appendChild(local);
        linha.appendChild(episodio);

        conteudo.appendChild(cabecalho);
        conteudo.appendChild(linha);

        div.appendChild(img);
        div.appendChild(conteudo);

        painelPersonagens.appendChild(div);
    });
}

document.addEventListener('DOMContentLoaded', montarCards);

document.getElementById("ano-atual").textContent = new Date().getFullYear();

botaoRerolar.addEventListener('click', montarCards);
