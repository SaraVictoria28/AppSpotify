// =============================
// 🎵 PLAYER GLOBAL - MySpotify
// =============================

window.API_URL = window.API_URL || "http://localhost:5191";

// === Seletores principais ===
const playerAudio = document.getElementById("playerAudio");
const playerTitulo = document.getElementById("playerTitulo");
const playerArtista = document.getElementById("playerArtista");
const playerCapa = document.getElementById("playerCapa");

// =============================
// 🧩 Corrige caminhos de mídia
// =============================
function corrigirCaminho(arquivo) {
  if (!arquivo) return "";
  // Se já for URL completa ou contiver /uploads/, usa direto
  if (arquivo.startsWith("http") || arquivo.startsWith("/uploads/")) {
    return arquivo.startsWith("http") ? arquivo : `${API_URL}${arquivo}`;
  }
  // Caso o backend tenha salvo apenas o nome do arquivo
  return `${API_URL}/uploads/${arquivo}`;
}

// =============================
// ▶️ Tocar música no player global
// =============================
function tocarNoPlayerGlobal(musica) {
  if (!musica || !musica.caminhoMusica) {
    console.warn("⚠️ Música inválida recebida:", musica);
    return;
  }

  const caminhoMusica = corrigirCaminho(musica.caminhoMusica);
  const caminhoImagem = corrigirCaminho(musica.caminhoImagem);

  // Atualiza o conteúdo do player
  playerTitulo.textContent = musica.titulo || "Música sem título";
  playerArtista.textContent = musica.artista || "Artista desconhecido";
  playerCapa.src = caminhoImagem || "./images/capa-default.png";
  playerAudio.src = caminhoMusica;

  // Força o recarregamento do áudio
  playerAudio.load();

  playerAudio
    .play()
    .then(() => {
      console.log(`🎶 Tocando agora: ${musica.titulo}`);
      animarPlayer(true);
    })
    .catch((err) => {
      console.warn("Erro ao tentar reproduzir o áudio:", err);
      animarPlayer(false);
    });
}

// =============================
// ⏸️ Parar e resetar player
// =============================
function resetarPlayer() {
  playerTitulo.textContent = "Nenhuma música tocando";
  playerArtista.textContent = "—";
  playerCapa.src = "./images/capa-default.png";
  playerAudio.src = "";
  animarPlayer(false);
}

// =============================
// 💫 Animação visual no player
// =============================
function animarPlayer(tocando) {
  const player = document.getElementById("playerGlobal");

  if (tocando) {
    player.style.background = "linear-gradient(90deg, #1db954 0%, #0f0f0f 100%)";
    player.style.transition = "background 0.6s ease-in-out";
  } else {
    player.style.background = "#181818";
  }
}

// =============================
// 🎧 Eventos automáticos do player
// =============================
playerAudio.addEventListener("ended", () => {
  animarPlayer(false);
  console.log("🎵 Reprodução finalizada.");
});

playerAudio.addEventListener("pause", () => {
  animarPlayer(false);
});

playerAudio.addEventListener("play", () => {
  animarPlayer(true);
});

// =============================
// 🧠 Exporta funções globais
// =============================
window.tocarNoPlayerGlobal = tocarNoPlayerGlobal;
window.resetarPlayer = resetarPlayer;
