using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using DogWalkingApp.Api.Models;
using System.Security.Claims;

namespace DogWalkingApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SupportController : ControllerBase
{
    private readonly AppDbContext _context;

    public SupportController(AppDbContext context)
    {
        _context = context;
    }

    // 1. Создать обращение (доступно авторизованным пользователям)
    [HttpPost("tickets")]
    [Authorize]
    public async Task<IActionResult> CreateTicket([FromBody] CreateTicketDto dto)
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userIdClaim == null) return Unauthorized();

        var ticket = new SupportTicket
        {
            Subject = dto.Subject,
            Message = dto.Message,
            UserId = int.Parse(userIdClaim)
        };

        _context.SupportTickets.Add(ticket);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Обращение создано", ticketId = ticket.Id });
    }

    // Получить обращения (админ видит все, пользователь — только свои)
    [HttpGet("tickets")]
    [Authorize] // Теперь пускаем всех авторизованных
    public async Task<IActionResult> GetTickets()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userIdClaim == null) return Unauthorized();
        var userId = int.Parse(userIdClaim);

        // Проверяем, является ли пользователь поддержкой или админом
        var isSupport = User.IsInRole("Admin") || User.IsInRole("Support");

        var query = _context.SupportTickets.Include(t => t.User).AsQueryable();

        // Если это обычный пользователь, фильтруем тикеты только по его ID
        if (!isSupport)
        {
            query = query.Where(t => t.UserId == userId);
        }

        var tickets = await query.OrderByDescending(t => t.CreatedAt).ToListAsync();
        return Ok(tickets);
    }

    // 3. Получить количество новых обращений (счётчик)
    [HttpGet("tickets/count")]
    [Authorize(Roles = "Support,Admin")]
    public async Task<IActionResult> GetNewTicketsCount()
    {
        var count = await _context.SupportTickets.CountAsync(t => t.Status == "New");
        return Ok(new { count });
    }
    
    // Сменить статус тикета (доступно только Админу/Поддержке)
    [HttpPatch("tickets/{id}/status")]
    [Authorize(Roles = "Support,Admin")]
    public async Task<IActionResult> UpdateTicketStatus(int id, [FromBody] UpdateStatusDto dto)
    {
        // Разрешенные статусы (защита от опечаток)
        var allowedStatuses = new[] { "New", "InProgress", "Closed" };
        if (!allowedStatuses.Contains(dto.Status))
        {
            return BadRequest("Недопустимый статус. Разрешены: New, InProgress, Closed.");
        }

        var ticket = await _context.SupportTickets.FindAsync(id);
        if (ticket == null) return NotFound("Тикет не найден.");

        ticket.Status = dto.Status;
        await _context.SaveChangesAsync();

        return Ok(new { message = "Статус обновлен", status = ticket.Status });
    }
}

// DTO для создания тикета
public class CreateTicketDto
{
    public string Subject { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
}

public class UpdateStatusDto
{
    public string Status { get; set; } = string.Empty;
}