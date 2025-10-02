using Microsoft.AspNetCore.Identity;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Documents.Core.Entities
{
    public class Role 
    {
        public int Id { get; set; }
        public string Name { get; set; } = null!; // "uploader" / "viewer"
        public ICollection<UserRole> UserRoles { get; set; } = new List<UserRole>();
    }
}
