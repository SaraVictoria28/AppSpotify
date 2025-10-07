const API_URL = "http://localhost:5191";

document.addEventListener("DOMContentLoaded", () => {
  const formLogin = document.getElementById("formLogin");
  const formCadastro = document.getElementById("formCadastro");

  // === LOGIN ===
  if (formLogin) {
    formLogin.onsubmit = async (e) => {
      e.preventDefault();

      const email = document.getElementById("email").value.trim();
      const senha = document.getElementById("senha").value.trim();

      try {
        const resp = await fetch(`${API_URL}/Usuarios/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, senha }),
        });

        if (!resp.ok) {
          if (resp.status === 401) {
            alert("Usuário ou senha incorretos!");
          } else if (resp.status === 404) {
            alert(
              "Rota não encontrada. Verifique se a API está rodando em /Usuarios/login"
            );
          } else {
            alert("Erro ao tentar fazer login.");
          }
          return;
        }

        const user = await resp.json();
        localStorage.setItem("usuarioId", user.id);
        localStorage.setItem("usuarioNome", user.nome);
        window.location.href = "index.html";
      } catch (err) {
        console.error(err);
        alert("Erro de conexão com o servidor.");
      }
    };
  }

  // === CADASTRO ===
  if (formCadastro) {
    formCadastro.onsubmit = async (e) => {
      e.preventDefault();

      const nome = document.getElementById("nome").value.trim();
      const email = document.getElementById("email").value.trim();
      const senha = document.getElementById("senha").value.trim();

      if (!nome || !email || !senha) {
        alert("Preencha todos os campos!");
        return;
      }

      try {
        const resp = await fetch(`${API_URL}/Usuarios/cadastrar`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nome, email, senha }),
        });

        if (!resp.ok) {
          if (resp.status === 400) {
            alert("E-mail já cadastrado!");
          } else if (resp.status === 404) {
            alert("Rota /Usuarios/cadastrar não encontrada na API.");
          } else {
            alert("Erro ao cadastrar usuário!");
          }
          return;
        }

        const user = await resp.json();
        localStorage.setItem("usuarioId", user.id);
        localStorage.setItem("usuarioNome", user.nome);

        alert("Cadastro realizado com sucesso!");
        window.location.href = "index.html"; // ✅ Redireciona direto para a página principal
      } catch (err) {
        console.error(err);
        alert("Erro de conexão com o servidor.");
      }
    };
  }
}); // 👈 ESTA CHAVE FINAL FALTAVA
