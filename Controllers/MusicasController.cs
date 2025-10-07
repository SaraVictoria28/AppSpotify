using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.StaticFiles;
using AppSpotify.Context;
using AppSpotify.Models;
using AppSpotify.DTOs.MusicaDTOs;


namespace AppSpotify.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class MusicasController : ControllerBase
    {
        private readonly SpotifyContext _context;
        private readonly IWebHostEnvironment _env;

        public MusicasController(SpotifyContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        // === CADASTRAR MÚSICA ===
        [HttpPost("cadastrar")]
        public async Task<IActionResult> Cadastrar([FromForm] MusicaInputDTO dto)
        {
            if (dto.Imagem == null || dto.Musica == null)
                return BadRequest("Imagem e arquivo de música são obrigatórios.");

            string pastaUploads = Path.Combine(_env.WebRootPath, "uploads");
            Directory.CreateDirectory(pastaUploads);

            string nomeImagem = Guid.NewGuid() + Path.GetExtension(dto.Imagem.FileName);
            string nomeMusica = Guid.NewGuid() + Path.GetExtension(dto.Musica.FileName);

            string caminhoImagem = Path.Combine(pastaUploads, nomeImagem);
            string caminhoMusica = Path.Combine(pastaUploads, nomeMusica);

            using (var stream = new FileStream(caminhoImagem, FileMode.Create))
                await dto.Imagem.CopyToAsync(stream);

            using (var stream = new FileStream(caminhoMusica, FileMode.Create))
                await dto.Musica.CopyToAsync(stream);

            var novaMusica = new Musica
            {
                Titulo = dto.Titulo ?? "Sem título",
                Artista = dto.Artista ?? "Desconhecido",
                CaminhoImagem = "/uploads/" + nomeImagem,
                CaminhoMusica = "/uploads/" + nomeMusica,
                UsuarioId = dto.UsuarioId
            };

            _context.Musicas.Add(novaMusica);
            await _context.SaveChangesAsync();

            return Ok(new MusicaOutputDTO
            {
                Id = novaMusica.Id,
                Titulo = novaMusica.Titulo,
                Artista = novaMusica.Artista,
                CaminhoImagem = novaMusica.CaminhoImagem,
                CaminhoMusica = novaMusica.CaminhoMusica
            });
        }

        // === LISTAR TODAS AS MÚSICAS DO USUÁRIO ===
        // === LISTAR TODAS AS MÚSICAS (sem filtro, global) ===
        [HttpGet("usuario/{usuarioId}")]
        public IActionResult ListarPorUsuario(int usuarioId)
        {
            var musicas = _context.Musicas
                .Where(m => m.UsuarioId == usuarioId)
                .Select(m => new MusicaOutputDTO
                {
                    Id = m.Id,
                    Titulo = m.Titulo,
                    Artista = m.Artista,
                    CaminhoImagem = m.CaminhoImagem,
                    CaminhoMusica = m.CaminhoMusica,
                    UsuarioId = m.UsuarioId
                })
                .ToList();

            return Ok(musicas);
        }

        // === BUSCAR POR TÍTULO (sugestões) ===
        [HttpGet("buscarPorTitulo")]
        public IActionResult BuscarPorTitulo([FromQuery] string termo)
        {
            if (string.IsNullOrWhiteSpace(termo))
                return BadRequest("O termo de busca não pode estar vazio.");

            var musicas = _context.Musicas
                .Where(m => m.Titulo.Contains(termo))
                .Select(m => new MusicaOutputDTO
                {
                    Id = m.Id,
                    Titulo = m.Titulo,
                    Artista = m.Artista,
                    CaminhoImagem = m.CaminhoImagem,
                    CaminhoMusica = m.CaminhoMusica,
                    UsuarioId = m.UsuarioId
                })
                .ToList();

            return Ok(musicas);
        }



        // === EDITAR MÚSICA ===
        [HttpPut("editar/{id}")]
        public async Task<IActionResult> EditarMusica(int id, [FromForm] MusicaInputDTO dto)
        {
            var musicaExistente = await _context.Musicas.FindAsync(id);
            if (musicaExistente == null)
                return NotFound("Música não encontrada.");

            // Atualiza apenas os campos enviados
            musicaExistente.Titulo = string.IsNullOrWhiteSpace(dto.Titulo) ? musicaExistente.Titulo : dto.Titulo;
            musicaExistente.Artista = string.IsNullOrWhiteSpace(dto.Artista) ? musicaExistente.Artista : dto.Artista;

            // Atualiza imagem, se houver
            if (dto.Imagem != null)
            {
                string pastaUploads = Path.Combine(_env.WebRootPath, "uploads");
                Directory.CreateDirectory(pastaUploads);

                string nomeImagem = Guid.NewGuid() + Path.GetExtension(dto.Imagem.FileName);
                string caminhoImagem = Path.Combine(pastaUploads, nomeImagem);

                using (var stream = new FileStream(caminhoImagem, FileMode.Create))
                    await dto.Imagem.CopyToAsync(stream);

                musicaExistente.CaminhoImagem = "/uploads/" + nomeImagem;
            }

            // Atualiza música, se houver
            if (dto.Musica != null)
            {
                string pastaUploads = Path.Combine(_env.WebRootPath, "uploads");
                Directory.CreateDirectory(pastaUploads);

                string nomeMusica = Guid.NewGuid() + Path.GetExtension(dto.Musica.FileName);
                string caminhoMusica = Path.Combine(pastaUploads, nomeMusica);

                using (var stream = new FileStream(caminhoMusica, FileMode.Create))
                    await dto.Musica.CopyToAsync(stream);

                musicaExistente.CaminhoMusica = "/uploads/" + nomeMusica;
            }

            await _context.SaveChangesAsync();
            return Ok("Música atualizada com sucesso!");
        }


        // === DELETAR MÚSICA POR ID ===
        [HttpDelete("deletar/{id}")]
        public async Task<IActionResult> Deletar(int id, [FromQuery] int usuarioId)
        {
            var musica = _context.Musicas.FirstOrDefault(m => m.Id == id && m.UsuarioId == usuarioId);

            if (musica == null)
                return NotFound("Música não encontrada.");

            var caminhoImagem = Path.Combine(_env.WebRootPath, musica.CaminhoImagem.TrimStart('/'));
            var caminhoMusica = Path.Combine(_env.WebRootPath, musica.CaminhoMusica.TrimStart('/'));

            if (System.IO.File.Exists(caminhoImagem))
                System.IO.File.Delete(caminhoImagem);

            if (System.IO.File.Exists(caminhoMusica))
                System.IO.File.Delete(caminhoMusica);

            _context.Musicas.Remove(musica);
            await _context.SaveChangesAsync();

            return Ok("Música deletada com sucesso!");
        }

        // === SERVIR ARQUIVOS (imagem ou mp3) ===
        [HttpGet("arquivo/{nomeArquivo}")]
        public IActionResult BaixarArquivo(string nomeArquivo)
        {
            var caminho = Path.Combine(_env.WebRootPath, "uploads", nomeArquivo);

            if (!System.IO.File.Exists(caminho))
                return NotFound();

            new FileExtensionContentTypeProvider().TryGetContentType(caminho, out string? contentType);
            contentType ??= "application/octet-stream";

            return PhysicalFile(caminho, contentType, Path.GetFileName(caminho));
        }
    }
}