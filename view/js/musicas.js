window.API_URL = window.API_URL || "http://localhost:5191";

// === VERIFICA SE O USUÁRIO ESTÁ LOGADO ===
document.addEventListener("DOMContentLoaded", async () => {
  const nomeUsuario = localStorage.getItem("usuarioNome");
  const usuarioId = localStorage.getItem("usuarioId");

  if (!usuarioId) {
    alert("Você precisa fazer login!");
    window.location.href = "login.html";
    return;
  }

  document.getElementById("nomeUsuario").textContent = nomeUsuario;
  await carregarMusicas();
});

// === LOGOUT ===
document.getElementById("btnLogout").onclick = () => {
  localStorage.clear();
  window.location.href = "login.html";
};

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("formMusica");
  if (form) {
    form.onsubmit = async (e) => {
      e.preventDefault();
      document.getElementById("formMusica").onsubmit = async (e) => {
        e.preventDefault();

        const usuarioId = localStorage.getItem("usuarioId");
        const body = new FormData();
        body.append("titulo", document.getElementById("titulo").value);
        body.append("artista", document.getElementById("artista").value);
        body.append("usuarioId", usuarioId);
        body.append("imagem", document.getElementById("imagem").files[0]);
        body.append("musica", document.getElementById("musica").files[0]);

        try {
          const resp = await fetch(`${API_URL}/Musicas/cadastrar`, {
            method: "POST",
            body,
          });

          if (!resp.ok) throw new Error("Erro ao cadastrar música");
          alert("Música cadastrada com sucesso!");
          await carregarMusicas();
          e.target.reset();
        } catch (err) {
          console.error(err);
          alert("Erro ao cadastrar a música.");
        }
      };
    };
  }
});
// === CADASTRAR MÚSICA ===

// === LISTAR MÚSICAS DO USUÁRIO LOGADO ===
async function carregarMusicas() {
  const container = document.getElementById("listaMusicas");
  container.innerHTML = "<p>Carregando suas músicas...</p>";

  try {
    const usuarioId = localStorage.getItem("usuarioId");
    const resp = await fetch(`${API_URL}/Musicas/usuario/${usuarioId}`);
    if (!resp.ok) throw new Error("Erro ao carregar músicas");

    const musicas = await resp.json();

    if (musicas.length === 0) {
      container.innerHTML = "<p>Você ainda não cadastrou nenhuma música.</p>";
      return;
    }

    container.innerHTML = "";

    musicas.forEach((m) => {
      const card = document.createElement("div");
      card.classList.add("musica-card", "minha-musica");

      // 🔹 Estrutura visual da música (sem <audio>)
      card.innerHTML = `
        <div class="musica-header">
          <img src="${API_URL}${m.caminhoImagem}" width="150" height="150" class="capa">
          <div class="musica-info">
            <h3>${m.titulo}</h3>
            <p>${m.artista}</p>
          </div>
          <div class="menu-container">
            <button class="menu-btn">⋮</button>
            <div class="menu-options hidden">
              <button class="editar-btn" data-id="${m.id}" data-titulo="${m.titulo}" data-artista="${m.artista}">Editar</button>
              <button class="deletar-btn" data-id="${m.id}">Deletar</button>
            </div>
          </div>
        </div>
      `;

      // 🔹 Guarda dados da música no card
      card.dataset.musica = `${API_URL}${m.caminhoMusica}`;
      card.dataset.titulo = m.titulo;
      card.dataset.artista = m.artista;
      card.dataset.imagem = `${API_URL}${m.caminhoImagem}`;

      // 🔹 Clicando no card inteiro → toca no player global
      card.addEventListener("click", (e) => {
        // Evita conflito com clique nos botões do menu
        if (
          e.target.classList.contains("menu-btn") ||
          e.target.classList.contains("editar-btn") ||
          e.target.classList.contains("deletar-btn")
        )
          return;

        tocarNoPlayerGlobal(card);
      });

      container.appendChild(card);
      card.addEventListener("click", () => {
        tocarNoPlayerGlobal(m);
      });
    });

    ativarMenus();
  } catch (err) {
    console.error(err);
    container.innerHTML = "<p>Erro ao carregar suas músicas.</p>";
  }
}

// === ATIVA MENUS DE 3 PONTOS ===
function ativarMenus() {
  const botoesMenu = document.querySelectorAll(".menu-btn");
  botoesMenu.forEach((btn) => {
    btn.onclick = (e) => {
      const menu = e.target.nextElementSibling;
      menu.classList.toggle("hidden");
    };
  });

  // Botão Editar
  document.querySelectorAll(".editar-btn").forEach((btn) => {
    btn.onclick = (e) => {
      const id = e.target.dataset.id;
      const titulo = e.target.dataset.titulo;
      const artista = e.target.dataset.artista;
      abrirModalEditar(id, titulo, artista);
    };
  });

  // Botão Deletar
  document.querySelectorAll(".deletar-btn").forEach((btn) => {
    btn.onclick = async (e) => {
      const id = e.target.dataset.id;
      const usuarioId = localStorage.getItem("usuarioId");

      if (!confirm("Tem certeza que deseja excluir esta música?")) return;

      try {
        const resp = await fetch(
          `${API_URL}/Musicas/deletar/${id}?usuarioId=${usuarioId}`,
          {
            method: "DELETE",
          }
        );
        if (!resp.ok) throw new Error("Erro ao deletar música");

        alert("Música deletada com sucesso!");
        await carregarMusicas();
      } catch (err) {
        console.error(err);
        alert("Erro ao deletar música.");
      }
    };
  });
}

// === MODAL DE EDIÇÃO ===
function abrirModalEditar(id, titulo, artista) {
  const modal = document.getElementById("modalEditar");
  document.getElementById("novoTitulo").value = titulo;
  document.getElementById("novoArtista").value = artista;
  modal.classList.remove("hidden");
  document.body.classList.add("blurred");

  document.getElementById("btnSalvarEdicao").onclick = async () => {
    const usuarioId = localStorage.getItem("usuarioId");
    const body = new FormData();
    body.append("titulo", document.getElementById("novoTitulo").value);
    body.append("artista", document.getElementById("novoArtista").value);
    body.append("usuarioId", usuarioId);

    const novaImagem = document.getElementById("novaImagem").files[0];
    const novaMusica = document.getElementById("novaMusica").files[0];
    if (novaImagem) body.append("imagem", novaImagem);
    if (novaMusica) body.append("musica", novaMusica);

    try {
      const resp = await fetch(`${API_URL}/Musicas/editar/${id}`, {
        method: "PUT",
        body,
      });

      if (!resp.ok) throw new Error("Erro ao editar música");
      alert("Música atualizada com sucesso!");
      modal.classList.add("hidden");
      document.body.classList.remove("blurred");
      await carregarMusicas();
    } catch (err) {
      console.error(err);
      alert("Erro ao editar música.");
    }
  };

  document.getElementById("btnCancelarEdicao").onclick = () => {
    modal.classList.add("hidden");
    document.body.classList.remove("blurred");
  };
}

// === EVENTOS DA BARRA DE PESQUISA ===
document.getElementById("btnBuscar").onclick = () => buscarMusicas();
document.getElementById("btnLimpar").onclick = async () => {
  document.getElementById("campoBusca").value = "";
  await carregarMusicas(); // volta a mostrar apenas as músicas do usuário
};

// === BUSCAR MÚSICAS NO DB ===
async function buscarMusicas() {
  const termo = document.getElementById("campoBusca").value.trim();
  const container = document.getElementById("listaMusicas");
  const player = document.getElementById("playerGlobal");

  if (termo === "") {
    await carregarMusicas();
    player.style.display = "flex";
    return;
  }

  container.innerHTML = "<p>Buscando...</p>";

  try {
    const resp = await fetch(
      `${API_URL}/Musicas/buscarPorTitulo?termo=${encodeURIComponent(termo)}`
    );
    if (!resp.ok) throw new Error("Erro na busca");

    const musicas = await resp.json();

    if (musicas.length === 0) {
      container.innerHTML = "<p>Nenhuma música encontrada.</p>";
      return;
    }

    container.innerHTML = "";
    player.style.display = "flex"; // garante que o player fixo continua visível

    musicas.forEach((m) => {
      const card = document.createElement("div");
      card.classList.add("musica-card");

      card.innerHTML = `
        <div class="musica-header">
          <img src="${API_URL}${m.caminhoImagem}" class="capa" width="150" height="150">
          <div class="musica-info">
            <h3>${m.titulo}</h3>
            <p>${m.artista}</p>
          </div>
        </div>
      `;

      // 🔹 Faz o player global tocar quando o usuário clica na música
      card.addEventListener("click", () => {
        tocarNoPlayerGlobal({
          titulo: m.titulo,
          artista: m.artista,
          caminhoMusica: `${API_URL}${m.caminhoMusica}`,
          caminhoImagem: `${API_URL}${m.caminhoImagem}`,
        });
      });

      container.appendChild(card);
    });
  } catch (err) {
    console.error(err);
    container.innerHTML = "<p>Erro ao buscar músicas.</p>";
  }
}

const conteudoPrincipal = document.getElementById("conteudoPrincipal");
const modalCriar = document.getElementById("modalCriar");
const btnCriar = document.getElementById("btnCriar");
const btnCancelarCriar = document.getElementById("btnCancelarCriar");

btnCriar.onclick = () => {
  modalCriar.classList.remove("hidden");
  conteudoPrincipal.classList.add("blurred");
};

btnCancelarCriar.onclick = () => {
  modalCriar.classList.add("hidden");
  conteudoPrincipal.classList.remove("blurred");
};
