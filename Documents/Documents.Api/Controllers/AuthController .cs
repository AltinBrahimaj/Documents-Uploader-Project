using Documents.Core.DTOs;
using Documents.Core.Entities;
using Documents.Infrastructure;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace Documents.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly DocumentDbContext _db;
        private readonly IConfiguration _config;

        public AuthController(DocumentDbContext db, IConfiguration config)
        {
            _db = db;
            _config = config;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            var user = await _db.Users
                .Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
                .FirstOrDefaultAsync(u => u.Username == dto.Username);
            
            if (user == null) 
                return Unauthorized("Invalid username or password");

            // Verify password using BCrypt (same as used in AdminController)
            if (!BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
                return Unauthorized("Invalid username or password");

            // Get user roles
            var roles = user.UserRoles.Select(ur => ur.Role.Name).ToList();

            // Claims for token
            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.Name, user.Username),
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString())
            };
            claims.AddRange(roles.Select(r => new Claim(ClaimTypes.Role, r)));

            // JWT configuration
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"],
                audience: _config["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddHours(2),
                signingCredentials: creds
            );

            return Ok(new
            {
                token = new JwtSecurityTokenHandler().WriteToken(token),
                expiration = token.ValidTo,
                roles
            });
        }

        //[HttpPost("create-test-user")]
        ////public async Task<IActionResult> CreateTestUser()
        ////{
        ////    // Check if user already exists
        ////    var existingUser = await _db.Users.FirstOrDefaultAsync(u => u.Username == "besjanak@inspired-tech.info");
        ////    if (existingUser != null)
        ////    {
        ////        return Ok(new { message = "User already exists", userId = existingUser.Id });
        ////    }

        ////    // Create the user
        ////    var passwordHasher = new PasswordHasher<User>();
        ////    var user = new User
        ////    {
        ////        Username = "besjanak@inspired-tech.info",
        ////        Id = Guid.NewGuid()
        ////    };
        ////    user.PasswordHash = passwordHasher.HashPassword(user, "ramizi123");

        ////    _db.Users.Add(user);
        ////    await _db.SaveChangesAsync();

        ////    // Check if viewer role exists, create if not
        ////    var viewerRole = await _db.Roles.FirstOrDefaultAsync(r => r.Name == "viewer");
        ////    if (viewerRole == null)
        ////    {
        ////        viewerRole = new Role { Name = "viewer", Id = 1003 };
        ////        _db.Roles.Add(viewerRole);
        ////        await _db.SaveChangesAsync();
        ////    }

        ////    // Assign viewer role to user
        ////    var userRole = new UserRole
        ////    {
        ////        UserId = user.Id,
        ////        RoleId = viewerRole.Id
        ////    };
        ////    _db.UserRoles.Add(userRole);
        ////    await _db.SaveChangesAsync();

        ////    return Ok(new { message = "Test user created successfully", userId = user.Id });
        ////}
    }
}
