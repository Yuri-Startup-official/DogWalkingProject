using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using DogWalkingApp.Api.Models;
using DogWalkingApp.Api.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DogWalkingApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IPasswordHasher<User> _passwordHasher;

    public UsersController(AppDbContext context, IPasswordHasher<User> passwordHasher)
    {
        _context = context;
        _passwordHasher = passwordHasher;
    }

    public class RegisterDto
    {
        [Required] [MaxLength(100)] public string Name { get; set; } = string.Empty;
        [Required] [EmailAddress] [MaxLength(150)] public string Email { get; set; } = string.Empty;
        [Required] [MinLength(8)] [MaxLength(100)] public string Password { get; set; } = string.Empty;
        public string Role { get; set; } = "Owner";
    }

    public class LoginDto
    {
        [Required] [EmailAddress] public string Email { get; set; } = string.Empty;
        [Required] public string Password { get; set; } = string.Empty;
    }

    public class UpdateProfileDto
    {
        [MaxLength(100)] public string? Name { get; set; }
        [MaxLength(2000000)] public string? PhotoBase64 { get; set; }
        public DateTime? BirthDate { get; set; }
        [MaxLength(20)] public string? Gender { get; set; }
        [MaxLength(100)] public string? City { get; set; }
        [MaxLength(1000)] public string? About { get; set; }
    }

    public class WarnDto { [Required] [MaxLength(500)] public string Message { get; set; } = string.Empty; }
    public class BlockDto { [Required] [MaxLength(500)] public string Reason { get; set; } = string.Empty; }

    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> GetMe()
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var user = await _context.Users.Where(u => u.Id == userId)
            .Select(u => new { u.Id, u.Name, u.Email, u.Role, u.PhotoBase64, u.City })
            .FirstOrDefaultAsync();
        if (user == null) return Unauthorized();
        return Ok(user);
    }

    [Authorize]
    [HttpGet("profile")]
    public async Task<IActionResult> GetMyProfile()
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var user = await _context.Users.Where(u => u.Id == userId)
            .Select(u => new { u.Id, u.Name, u.Email, u.Role, u.PhotoBase64, u.BirthDate, u.Gender, u.City, u.About })
            .FirstOrDefaultAsync();
        if (user == null) return NotFound("Пользователь не найден.");
        return Ok(user);
    }

    [Authorize]
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetUserProfile(int id)
    {
        var user = await _context.Users.Where(u => u.Id == id)
            .Select(u => new { u.Id, u.Name, u.Role, u.PhotoBase64, u.BirthDate, u.Gender, u.City, u.About })
            .FirstOrDefaultAsync();
        if (user == null) return NotFound("Пользователь не найден.");
        return Ok(user);
    }

    [Authorize]
    [HttpPut("profile")]
    public async Task<IActionResult> UpdateProfile(UpdateProfileDto request)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var user = await _context.Users.FindAsync(userId);
        if (user == null) return NotFound();

        if (request.Name != null) user.Name = request.Name;
        if (request.PhotoBase64 != null) user.PhotoBase64 = request.PhotoBase64;
        if (request.BirthDate != null) user.BirthDate = DateTime.SpecifyKind(request.BirthDate.Value, DateTimeKind.Utc);
        if (request.Gender != null) user.Gender = request.Gender;
        if (request.City != null) user.City = request.City;
        if (request.About != null) user.About = request.About;

        await _context.SaveChangesAsync();
        return Ok(new { message = "Профиль обновлен!" });
    }

    [AllowAnonymous]
    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto request)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var role = request.Role?.Trim().ToLowerInvariant() switch
        {
            "owner" => "Owner",
            "walker" => "Walker",
            _ => string.Empty
        };
        if (string.IsNullOrWhiteSpace(request.Name)) return BadRequest("Укажите имя.");
        if (role.Length == 0) return BadRequest("Роль должна быть Owner или Walker.");
        if (await _context.Users.AnyAsync(u => u.Email.ToLower() == email))
            return Conflict("Пользователь с таким email уже существует.");

        var user = new User { Name = request.Name.Trim(), Email = request.Email, Role = request.Role };
        user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);
        _context.Users.Add(user);
        await _context.SaveChangesAsync();
        return Ok(new { Message = "Пользователь успешно зарегистрирован!", UserId = user.Id });
    }

    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto request)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await _context.Users.FirstOrDefaultAsync(item => item.Email.ToLower() == email);
        if (user is null) return Unauthorized("Неверный email или пароль.");

        var verification = PasswordVerificationResult.Failed;
        try { verification = _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password); }
        catch (FormatException) { return Unauthorized("Неверный email или пароль."); }

        if (verification == PasswordVerificationResult.Failed) return Unauthorized("Неверный email или пароль.");
        if (verification == PasswordVerificationResult.SuccessRehashNeeded)
            user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);

        // НОВОЕ: Проверка блокировки
        if (user.IsBlocked)
            return StatusCode(403, new { message = "Аккаунт заблокирован. Обратитесь в поддержку." });

        var accessToken = SessionToken.Create();
        var now = DateTime.UtcNow;
        var expiresAt = now.AddDays(14);
        _context.UserSessions.Add(new UserSession
        {
            UserId = user.Id, TokenHash = SessionToken.Hash(accessToken),
            CreatedAt = now, ExpiresAt = expiresAt
        });
        await _context.SaveChangesAsync();

        Response.Cookies.Append("access_token", accessToken, new CookieOptions
        {
            HttpOnly = true, Secure = false, SameSite = SameSiteMode.Lax, Expires = expiresAt
        });

        return Ok(new { Message = "Вход выполнен.", User = new { user.Id, user.Name, user.Email, user.Role } });
    }

    [Authorize]
    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        if (Request.Cookies.TryGetValue("access_token", out var token))
        {
            var tokenHash = SessionToken.Hash(token);
            var session = await _context.UserSessions.FirstOrDefaultAsync(item => item.TokenHash == tokenHash);
            if (session is not null && session.RevokedAt is null)
            {
                session.RevokedAt = DateTime.UtcNow;
                await _context.SaveChangesAsync();
            }
        }
        Response.Cookies.Delete("access_token");
        return NoContent();
    }

    // ========== МЕТОДЫ ДЛЯ СОТРУДНИКОВ ==========

    [Authorize(Roles = "Support,Admin")]
    [HttpGet("staff/list")]
    public async Task<IActionResult> GetUsersForStaff([FromQuery] string? search)
    {
        var query = _context.Users.AsQueryable();
        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.ToLower();
            query = query.Where(u => u.Name.ToLower().Contains(s) || u.Email.ToLower().Contains(s));
        }
        var users = await query.OrderBy(u => u.Id)
            .Select(u => new { u.Id, u.Name, u.Email, u.Role, u.IsBlocked, u.WarningCount })
            .ToListAsync();
        return Ok(users);
    }

    [Authorize(Roles = "Support,Admin")]
    [HttpPost("{id:int}/warn")]
    public async Task<IActionResult> WarnUser(int id, [FromBody] WarnDto dto)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return NotFound();
        var issuerId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        _context.Warnings.Add(new Warning { UserId = id, Message = dto.Message, IssuedById = issuerId });
        user.WarningCount++;
        await _context.SaveChangesAsync();
        return Ok(new { message = "Предупреждение отправлено." });
    }

    [Authorize(Roles = "Support,Admin")]
    [HttpPost("{id:int}/block")]
    public async Task<IActionResult> BlockUser(int id, [FromBody] BlockDto dto)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return NotFound();
        if (user.Role == "Support" || user.Role == "Admin")
            return BadRequest("Нельзя заблокировать сотрудника.");
        user.IsBlocked = true;
        user.BlockedAt = DateTime.UtcNow;
        user.BlockedReason = dto.Reason;
        await _context.SaveChangesAsync();
        return Ok(new { message = "Пользователь заблокирован." });
    }

    [Authorize(Roles = "Support,Admin")]
    [HttpPost("{id:int}/unblock")]
    public async Task<IActionResult> UnblockUser(int id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return NotFound();
        user.IsBlocked = false;
        user.BlockedAt = null;
        user.BlockedReason = null;
        await _context.SaveChangesAsync();
        return Ok(new { message = "Пользователь разблокирован." });
    }
}