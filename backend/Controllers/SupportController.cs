using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.ComponentModel.DataAnnotations;
using DogWalkingApp.Api.Models;

namespace DogWalkingApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SupportController : ControllerBase
{
    private readonly AppDbContext _context;
    public SupportController(AppDbContext context) { _context = context; }

        public class CreateTicketDto
    {
        [Required]
        [MaxLength(200, ErrorMessage = "Тема не должна превышать 200 символов")]
        public string Subject { get; set; } = string.Empty;

        [Required]
        [MaxLength(2000, ErrorMessage = "Сообщение не должно превышать 2000 символов")]
        public string Message { get; set; } = string.Empty;
    }

    public class SendMessageDto
    {
        [Required]
        [MaxLength(1000)]
        public string Text { get; set; } = string.Empty;
    }

    private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private bool IsSupport => User.IsInRole("Admin") || User.IsInRole("Support");

    // 1. Создание тикета
    [HttpPost("tickets")]
    public async Task<IActionResult> CreateTicket([FromBody] CreateTicketDto dto)
    {
        var ticket = new SupportTicket
        {
            UserId = CurrentUserId,
            Subject = dto.Subject,
            Message = dto.Message,
            Status = "New",
            CreatedAt = DateTime.UtcNow
        };

        _context.SupportTickets.Add(ticket);
        await _context.SaveChangesAsync();
        return Ok(new { message = "Обращение создано", ticketId = ticket.Id });
    }

    // 2. Получение всех тикетов (для админа - все, для юзера - свои)
    [HttpGet("tickets")]
    public async Task<IActionResult> GetTickets()
    {
        var query = _context.SupportTickets.AsQueryable();
        if (!IsSupport) query = query.Where(t => t.UserId == CurrentUserId);

        var tickets = await query
            .OrderByDescending(t => t.CreatedAt)
            .Include(t => t.User) // Подтягиваем имя пользователя
            .Select(t => new {
                t.Id, t.Subject, t.Status, t.CreatedAt,
                UserName = t.User != null ? t.User.Name : "Пользователь"
            })
            .ToListAsync();

        return Ok(tickets);
    }

    // 3. Получение истории сообщений тикета
    [HttpGet("tickets/{ticketId:int}/messages")]
    public async Task<IActionResult> GetMessages(int ticketId)
    {
<<<<<<< HEAD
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
=======
        var ticket = await _context.SupportTickets.FirstOrDefaultAsync(t => t.Id == ticketId && (IsSupport || t.UserId == CurrentUserId));
        if (ticket == null) return NotFound("Тикет не найден.");

        var messages = await _context.SupportMessages
            .Where(m => m.SupportTicketId == ticketId)
            .Include(m => m.User)
            .OrderBy(m => m.CreatedAt)
            .Select(m => new {
                m.Id, m.Text, m.CreatedAt, m.UserId,
                UserName = m.User!.Name,
                IsSupportMessage = m.User.Role == "Admin" || m.User.Role == "Support"
            })
            .ToListAsync();

        return Ok(messages);
    }

    // 4. Отправка сообщения в тикет
    [HttpPost("tickets/{ticketId:int}/messages")]
    public async Task<IActionResult> SendMessage(int ticketId, [FromBody] SendMessageDto dto)
    {
        var ticket = await _context.SupportTickets.FirstOrDefaultAsync(t => t.Id == ticketId && (IsSupport || t.UserId == CurrentUserId));
        if (ticket == null) return NotFound("Тикет не найден.");

        var message = new SupportMessage
        {
            Text = dto.Text,
            UserId = CurrentUserId,
            SupportTicketId = ticketId
        };

        _context.SupportMessages.Add(message);

        // Если отвечает поддержка, а тикет "Новый" — переводим в "В работе"
        if (IsSupport && ticket.Status == "New")
        {
            ticket.Status = "InProgress";
        }

        await _context.SaveChangesAsync();
        return Ok(new { message = "Сообщение отправлено" });
    }
>>>>>>> 2113b61 (Кибербезопасность)
}