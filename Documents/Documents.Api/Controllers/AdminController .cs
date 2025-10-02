using Documents.Core.DTOs;
using Documents.Core.Entities;
using Documents.Infrastructure;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;
using System.Text;

namespace Documents.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AdminController : ControllerBase
    {
        private readonly DocumentDbContext _db;
        public AdminController(DocumentDbContext db)
        {
            _db = db;
        }

        [HttpPost("roles")]
        public async Task<IActionResult> CreateRole([FromBody] CreateRoleDto dto)
        {
            if (await _db.Roles.AnyAsync(r => r.Name == dto.Name))
                return BadRequest("Role already exists");

            var role = new Role { Name = dto.Name };
            _db.Roles.Add(role);
            await _db.SaveChangesAsync();
            return Ok(role);
        }
        [HttpPost("users")]
        public async Task<IActionResult> CreateUser([FromBody] CreateUserDto dto)
        {
            if (await _db.Users.AnyAsync(u => u.Username == dto.Username))
                return BadRequest("User already exists");

            // Hasho password-in me BCrypt (jo Identity)
            var hashedPassword = BCrypt.Net.BCrypt.HashPassword(dto.Password);

            var user = new User
            {
                Username = dto.Username,
                PasswordHash = hashedPassword
            };

            _db.Users.Add(user);
            await _db.SaveChangesAsync();

            // add roles
            if (dto.Roles != null)
            {
                foreach (var roleName in dto.Roles)
                {
                    var role = await _db.Roles.FirstOrDefaultAsync(r => r.Name == roleName);
                    if (role != null)
                    {
                        _db.UserRoles.Add(new UserRole { UserId = user.Id, RoleId = role.Id });
                    }
                }
                await _db.SaveChangesAsync();
            }

            return Ok(user);
        }

        private static string HashPassword(string password)
        {
            using (var sha = SHA256.Create())
            {
                var bytes = Encoding.UTF8.GetBytes(password);
                var hash = sha.ComputeHash(bytes);
                return Convert.ToBase64String(hash);
            }
        }
    }
}
