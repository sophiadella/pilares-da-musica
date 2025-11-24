const cardContainer = document.querySelector(".card-container");
const campoBusca = document.querySelector("#campo-busca");
// Adiciona um "escutador" de eventos ao campo de busca
campoBusca.addEventListener("input", iniciarbusca);

let dados = [];

// Função para carregar os dados do JSON ao iniciar a página
async function carregarDados() {
    let resposta = await fetch("data.json");
    dados = await resposta.json();
    renderizarCards(dados);
}

// Função principal de busca, chamada pelo botão
function iniciarbusca() { 
    const termoBusca = campoBusca.value.toLowerCase();

    if (!termoBusca) {
        renderizarCards(dados); // Se a busca estiver vazia, mostra todos os cards
        return;
    }

    const resultados = dados.filter(dado =>
        dado.nome.toLowerCase().includes(termoBusca) ||
        dado.descricao.toLowerCase().includes(termoBusca)
    );

    renderizarCards(resultados);
}

function renderizarCards(dados) {
    cardContainer.innerHTML = ""; // Limpa os cards existentes antes de renderizar novos

    if (dados.length === 0) {
        cardContainer.innerHTML = "<p>Nenhum resultado encontrado.</p>";
        return;
    }

    for (let dado of dados) {
        let article = document.createElement("article");
        article.classList.add("card");
        article.innerHTML = ` 
            <h2>${dado.nome}</h2>
            <p><strong>Ano de início:</strong> ${dado.ano}</p>
            <p><strong>Gravadora:</strong> ${dado.gravadora}</p>
            <p>${dado.descricao}</p>
            <a href="${dado.link}" target="_blank">Leia mais</a>
            ${dado.audioSrc ? `
            <div class="audio-container">
                <div class="custom-controls">
                    <button class="play-pause-btn">
                        <svg class="icon-play" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                        <svg class="icon-pause" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                    </button>
                    <div class="visualizer">
                        <div class="bar"></div>
                        <div class="bar"></div>
                        <div class="bar"></div>
                        <div class="bar"></div>
                        <div class="bar"></div>
                    </div>
                    <div class="progress-bar-container"><div class="progress-bar"></div></div>
                    <div class="time-display"><span class="current-time">0:00</span> / <span class="total-time">0:00</span></div>
                    <div class="volume-control"><svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg><input type="range" class="volume-slider" min="0" max="100" value="100"></div>
                </div>
                <audio src="${dado.audioSrc}" class="audio-player"></audio>
            </div>
            ` : ''}
        `;
        cardContainer.appendChild(article);
    }

    // Adiciona a lógica para pausar outras músicas
    const players = document.querySelectorAll('.audio-player');
    players.forEach(player => {
        const container = player.closest('.audio-container');
        const playPauseBtn = container.querySelector('.play-pause-btn');
        const progressBarContainer = container.querySelector('.progress-bar-container');
        const progressBar = container.querySelector('.progress-bar');
        const currentTimeDisplay = container.querySelector('.current-time');
        const totalTimeDisplay = container.querySelector('.total-time');
        const volumeSlider = container.querySelector('.volume-slider');

        // Função para formatar o tempo de segundos para MM:SS
        function formatTime(seconds) {
            const minutes = Math.floor(seconds / 60);
            const secs = Math.floor(seconds % 60);
            return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
        }
        
        playPauseBtn.addEventListener('click', () => {
            if (player.paused) {
                player.play();
            } else {
                player.pause();
            }
        });

        player.addEventListener('play', () => {
            container.classList.add('playing'); // Adiciona a classe 'playing'
            // Pausa todos os outros players e cancela suas animações
            players.forEach(otherPlayer => {
                if (otherPlayer !== player) {
                    otherPlayer.pause();
                }
            });
        });

        player.addEventListener('pause', () => {
            container.classList.remove('playing'); // Remove a classe 'playing'
        });

        player.addEventListener('ended', () => {
             container.classList.remove('playing'); // Remove a classe 'playing'
        });

        // Atualiza a barra de progresso e o tempo
        player.addEventListener('timeupdate', () => {
            const progressPercent = (player.currentTime / player.duration) * 100;
            progressBar.style.width = `${progressPercent}%`;
            currentTimeDisplay.textContent = formatTime(player.currentTime);
        });

        // Define o tempo total quando os metadados da música são carregados
        player.addEventListener('loadedmetadata', () => {
            totalTimeDisplay.textContent = formatTime(player.duration);
        });

        // Controla o volume
        volumeSlider.addEventListener('input', (e) => {
            player.volume = e.target.value / 100;
        });

        // Permite clicar na barra de progresso para avançar/retroceder
        progressBarContainer.addEventListener('click', (e) => {
            const rect = progressBarContainer.getBoundingClientRect();
            const clickPosition = e.clientX - rect.left;
            player.currentTime = (clickPosition / rect.width) * player.duration;
        });
    });
}

// Chama a função para carregar os dados assim que o script for lido
carregarDados();

// ronaldo UH