// const API_URL = "http://localhost:5191";

// // === 1️⃣ CADASTRO DE USUÁRIO ===
// document.getElementById("formCadastroUsuario").onsubmit = async (e) => {
//   e.preventDefault();

//   const body = new FormData();
//   body.append("nome", document.getElementById("nome").value);
//   body.append("email", document.getElementById("email").value);
//   body.append("senha", document.getElementById("senha").value);

//   const resp = await fetch(`${API_URL}/Usuario/cadastrar`, {
//     method: "POST",
//     body,
//   });

//   alert(await resp.text());
// };

// // === 2️⃣ LOGIN ===
// document.getElementById("formLogin").onsubmit = async (e) => {
//   e.preventDefault();

//   const body = new FormData();
//   body.append("email", document.getElementById("loginEmail").value);
//   body.append("senha", document.getElementById("loginSenha").value);

//   const resp = await fetch(`${API_URL}/Usuario/login`, {
//     method: "POST",
//     body,
//   });

//   const data = await resp.json();
//   console.log("Usuário logado:", data);
//   alert("Login realizado com sucesso! ID: " + data.id);
// };

// // === 3️⃣ CADASTRAR MÚSICA ===
// document.getElementById("formMusica").onsubmit = async (e) => {
//   e.preventDefault();

//   const body = new FormData();
//   body.append("titulo", document.getElementById("titulo").value);
//   body.append("artista", document.getElementById("artista").value);
//   body.append("usuarioId", document.getElementById("usuarioId").value);
//   body.append("imagem", document.getElementById("imagem").files[0]);
//   body.append("musica", document.getElementById("musica").files[0]);

//   const resp = await fetch(`${API_URL}/Musicas/cadastrar`, {
//     method: "POST",
//     body,
//   });

//   alert(await resp.text());
// };

// // === 4️⃣ BUSCAR POR TÍTULO ===
// document.getElementById("btnBuscar").onclick = async () => {
//   const termo = document.getElementById("campoBusca").value.trim();
//   const container = document.getElementById("resultadoBusca");

//   const resp = await fetch(
//     `${API_URL}/Musicas/buscarPorTitulo?termo=${encodeURIComponent(termo)}`
//   );
//   const musicas = await resp.json();

//   container.innerHTML = "";
//   if (musicas.length === 0) {
//     container.innerHTML = "<p>Nenhuma música encontrada.</p>";
//     return;
//   }

//   musicas.forEach((m) => {
//     const div = document.createElement("div");
//     div.innerHTML = `
//       <p><strong>${m.titulo}</strong> — ${m.artista}</p>
//       <img src="${API_URL}${m.caminhoImagem}" width="100"><br>
//       <audio controls src="${API_URL}${m.caminhoMusica}"></audio>
//       <hr>
//     `;
//     container.appendChild(div);
//   });
// };

// // === 5️⃣ EDITAR MÚSICA ===
// document.getElementById("formEditarMusica").onsubmit = async (e) => {
//   e.preventDefault();

//   const id = document.getElementById("idEditar").value;
//   const usuarioId = document.getElementById("usuarioIdEditar").value;
//   if (!id || !usuarioId) {
//     alert("Informe o ID da música e o ID do usuário.");
//     return;
//   }

//   const body = new FormData();
//   body.append("titulo", document.getElementById("novoTitulo").value);
//   body.append("artista", document.getElementById("novoArtista").value);
//   body.append("usuarioId", usuarioId);

//   if (document.getElementById("novaImagem").files[0]) {
//     body.append("imagem", document.getElementById("novaImagem").files[0]);
//   }

//   if (document.getElementById("novaMusica").files[0]) {
//     body.append("musica", document.getElementById("novaMusica").files[0]);
//   }

//   const resp = await fetch(`${API_URL}/Musicas/editar/${id}`, {
//     method: "PUT",
//     body,
//   });

//   alert(await resp.text());
// };

// // === 6️⃣ DELETAR MÚSICA ===
// document.getElementById("formDeletarMusica").onsubmit = async (e) => {
//   e.preventDefault();

//   const id = document.getElementById("idDeletar").value;
//   const usuarioId = document.getElementById("usuarioIdDeletar").value;

//   if (!id || !usuarioId) {
//     alert("Informe o ID da música e o ID do usuário.");
//     return;
//   }

//   const resp = await fetch(
//     `${API_URL}/Musicas/deletar/${id}?usuarioId=${usuarioId}`,
//     {
//       method: "DELETE",
//     }
//   );

//   alert(await resp.text());
// };
