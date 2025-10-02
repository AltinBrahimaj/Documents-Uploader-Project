using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Documents.Core.DTOs
{
    public class CreateUserDto
    {
        public string Username { get; set; } = default!;
        public string Password { get; set; } = default!;
        public List<string>? Roles { get; set; }
    }
}
