using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using AppSpotify.Context;
using AppSpotify.Models;
using System.Security.Cryptography;
using System.Text;


namespace AppSpotify.Controllers
{
    [ApiController]
    [Route("Usuarios")] // 👈 rotas no plural
    public class UsuariosController : ControllerBase
    {
        private readonly SpotifyContext _context;

        public UsuariosController(SpotifyContext context)
        {
            _context = context;
        }

        // === CADASTRAR USUÁRIO ===
        [HttpPost("cadastrar")]
        public IActionResult Cadastrar([FromBody] UsuarioInputDTO dto)
        {
            if (_context.Usuarios.Any(u => u.Email == dto.Email))
                return BadRequest("E-mail já cadastrado!");

            var usuario = new Usuario
            {
                Nome = dto.Nome,
                Email = dto.Email,
                SenhaHash = HashSenha(dto.Senha)
            };

            _context.Usuarios.Add(usuario);
            _context.SaveChanges();

            return Ok(new UsuarioOutputDTO
            {
                Id = usuario.Id,
                Nome = usuario.Nome,
                Email = usuario.Email
            });
        }

        // === LOGIN ===
        [HttpPost("login")]
        public IActionResult Login([FromBody] UsuarioInputDTO dto)
        {
            var user = _context.Usuarios.FirstOrDefault(u => u.Email == dto.Email);
            if (user == null)
                return Unauthorized("Usuário não encontrado.");

            if (user.SenhaHash != HashSenha(dto.Senha))
                return Unauthorized("Senha incorreta.");

            return Ok(new UsuarioOutputDTO
            {
                Id = user.Id,
                Nome = user.Nome,
                Email = user.Email
            });
        }

        // === HASH DA SENHA (SHA256) ===
        private string HashSenha(string senha)
        {
            using var sha = SHA256.Create();
            var bytes = sha.ComputeHash(Encoding.UTF8.GetBytes(senha));
            return BitConverter.ToString(bytes).Replace("-", "").ToLower();
        }

        // === RESUMO ===
        [HttpGet("resumo")]
        public IActionResult ObterResumo([FromQuery] int? usuarioId = null)
        {
            int totalUsuarios = _context.Usuarios.Count();

            if (usuarioId.HasValue)
            {
                var musicasUsuario = _context.Musicas
                    .Where(m => m.UsuarioId == usuarioId)
                    .Select(m => new
                    {
                        m.Id,
                        m.Titulo,
                        m.Artista,
                        m.CaminhoImagem,
                        m.CaminhoMusica
                    })
                    .ToList();

                return Ok(new
                {
                    totalUsuarios,
                    totalMusicas = musicasUsuario.Count,
                    mensagem = $"Usuário {usuarioId} possui {musicasUsuario.Count} músicas cadastradas.",
                    musicas = musicasUsuario
                });
            }

            var musicas = _context.Musicas
                .Select(m => new
                {
                    m.Id,
                    m.Titulo,
                    m.Artista,
                    m.CaminhoImagem,
                    m.CaminhoMusica,
                    Usuario = new
                    {
                        m.Usuario.Id,
                        m.Usuario.Nome,
                        m.Usuario.Email
                    }
                })
                .ToList();

            return Ok(new
            {
                totalUsuarios,
                totalMusicas = musicas.Count,
                mensagem = "Resumo geral do sistema.",
                musicas
            });
        }

        // === LISTAR TODOS ===
        [HttpGet("cadastrados")]
        public IActionResult ListarUsuariosCadastrados()
        {
            var usuarios = _context.Usuarios
                .Select(u => new
                {
                    u.Id,
                    u.Nome,
                    u.Email
                })
                .ToList();

            if (usuarios.Count == 0)
                return NotFound("Nenhum usuário cadastrado no sistema.");

            return Ok(usuarios);
        }
    }
}

   