using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace AppSpotify.DTOs.MusicaDTOs
{
    public class MusicaInputDTO
    {
        public string? Titulo { get; set; }
        public string? Artista { get; set; }
        public int UsuarioId { get; set; }
        public IFormFile? Imagem { get; set; }
        public IFormFile? Musica { get; set; }
    }
}