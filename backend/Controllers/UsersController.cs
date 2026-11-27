using DogWalkingApp.Api.Data;
using DogWalkingApp.Api.Models;
using DogWalkingApp.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DogWalkingApp.Api.Controllers; 

// DTO 
public record RegisterRequest(string Name, string Email, string Password, string? Role);
public record LoginRequest(string Email, string Password);
public record UserDto(Guid PublicId, string Name, string Email, string Role);
public record AuthResponse(string Token, UserDto User);

[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly JwtService _jwt;

    public UsersController(AppDbContext db, JwtService jwt)
    {
        _db = db;
        _jwt = jwt;
    }

    [HttpPost("register")]
    [AllowAnonymous]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name) ||
            string.IsNullOrWhiteSpace(request.Email) ||
            string.IsNullOrWhiteSpace(request.Password))
            return BadRequest(new { message = "Имя, email и пароль обязательны." });

        if (request.Password.Length < 8)
            return BadRequest(new { message = "Пароль должен быть не короче 8 символов." });

        var email = request.Email.Trim().ToLowerInvariant();
        if (await _db.Users.AnyAsync(u => u.Email == email && u.DeletedAt == null))
            return Conflict(new { message = "Пользователь с таким email уже зарегистрирован." });

        var user = new User
        {
            PublicId     = Guid.NewGuid(),
            Email        = email,
            Name         = request.Name.Trim(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            Role         = NormalizeRole(request.Role),
            CreatedAt    = DateTime.UtcNow,
            UpdatedAt    = DateTime.UtcNow
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        var token = _jwt.GenerateToken(user);
        return Ok(new AuthResponse(token, ToDto(user)));
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
            return BadRequest(new { message = "Email и пароль обязательны." });

        var email = request.Email.Trim().ToLowerInvariant();
        var user  = await _db.Users
            .FirstOrDefaultAsync(u => u.Email == email && u.DeletedAt == null);

        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            return Unauthorized(new { message = "Неверный email или пароль." });

        var token = _jwt.GenerateToken(user);
        return Ok(new AuthResponse(token, ToDto(user)));
    }

    [HttpGet]
    [Authorize]
    public async Task<IActionResult> GetAll()
    {
        var users = await _db.Users
            .Where(u => u.DeletedAt == null)
            .OrderBy(u => u.Id)
            .Select(u => new UserDto(u.PublicId, u.Name, u.Email, u.Role))
            .ToListAsync();

        return Ok(users);
    }

    private static string NormalizeRole(string? role)
    {
        var r = (role ?? "owner").Trim().ToLowerInvariant();
        return r switch
        {
            "owner"  => "owner",
            "sitter" => "sitter",
            "walker" => "sitter",
            "both"   => "both",
            _        => "owner"
        };
    }

    private static UserDto ToDto(User u) => new(u.PublicId, u.Name, u.Email, u.Role);
}