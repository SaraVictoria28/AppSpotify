using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace AppSpotify.Models
{
    public class UsuarioInputDTO
    {
        public string Nome { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Senha { get; set; } = string.Empty;
    }
}