using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace AppSpotify.Models
{
    public class Musica
    {
        [Key]
        public int Id { get; set; }

        public string Titulo { get; set; }
        public string Artista { get; set; }
        public string CaminhoImagem { get; set; }
        public string CaminhoMusica { get; set; }

        // 🔹 relação com o usuário que cadastrou
        public int UsuarioId { get; set; }

        [ForeignKey("UsuarioId")]
        public Usuario Usuario { get; set; }
    }
}