using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace AppSpotify.Models
{
    public class UsuarioOutputDTO
    {
        public int Id { get; set; }
        public string Nome { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
    }
}