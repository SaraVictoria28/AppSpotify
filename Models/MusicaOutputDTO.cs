using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace AppSpotify.Models
{
    public class MusicaOutputDTO
    {
        public int Id { get; set; }
        public string Titulo { get; set; } = string.Empty;
        public string Artista { get; set; } = string.Empty;
        public string CaminhoImagem { get; set; } = string.Empty;
        public string CaminhoMusica { get; set; } = string.Empty;
        public int UsuarioId { get; set; }
    }
}