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

    // 2. Получить все обращения (только для поддержки/админа)
    [HttpGet("tickets")]
    [Authorize(Roles = "Support,Admin")]
    public async Task<IActionResult> GetAllTickets()
    {
        var tickets = await _context.SupportTickets
            .Include(t => t.User)
            .OrderByDescending(t => t.CreatedAt)
            .ToListAsync();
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
}

// DTO для создания тикета
public class CreateTicketDto
{
    public string Subject { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
}