using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.ComponentModel.DataAnnotations;
using DogWalkingApp.Api.Models;
using DogWalkingApp.Api.Services;

namespace DogWalkingApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SupportController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly NotificationService _notificationService;

    public SupportController(AppDbContext context, NotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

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

    public class UpdateStatusDto
    {
        public string Status { get; set; } = string.Empty;
    }

    private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private bool IsSupport => User.IsInRole("Admin") || User.IsInRole("Support");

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

        // Первое сообщение обращения сохраняем в историю
        _context.SupportMessages.Add(new SupportMessage
        {
            SupportTicketId = ticket.Id,
            UserId = CurrentUserId,
            Text = dto.Message,
            CreatedAt = ticket.CreatedAt,
            IsRead = false
        });
        await _context.SaveChangesAsync();

        var staffIds = await _context.Users
            .Where(u => (u.Role == "Support" || u.Role == "Admin") && u.Id != CurrentUserId)
            .Select(u => u.Id)
            .ToListAsync();

        foreach (var id in staffIds)
            await _notificationService.SendAsync(id, "support", "Новое обращение", dto.Subject, "/support");

        return Ok(new { message = "Обращение создано", ticketId = ticket.Id });
    }

    [HttpGet("tickets")]
    public async Task<IActionResult> GetTickets()
    {
        var userId = CurrentUserId;
        var isSupport = IsSupport;

        var query = _context.SupportTickets.AsQueryable();
        if (!isSupport) query = query.Where(t => t.UserId == userId);

        var tickets = await query
            .OrderByDescending(t => t.CreatedAt)
            .Include(t => t.User)
            .Select(t => new
            {
                t.Id,
                t.UserId,
                t.Subject,
                t.Status,
                t.CreatedAt,
                UserName = t.User != null ? t.User.Name : "Пользователь",
                UserPhoto = t.User != null ? t.User.PhotoBase64 : null,
                UnreadCount = _context.SupportMessages.Count(m =>
                    m.SupportTicketId == t.Id &&
                    m.UserId != userId &&
                    !m.IsRead)
            })
            .ToListAsync();

        return Ok(tickets);
    }

    [HttpGet("tickets/count")]
    public async Task<IActionResult> GetNewTicketsCount()
    {
        var count = await _context.SupportTickets.CountAsync(t => t.Status == "New");
        return Ok(new { count });
    }

    [HttpGet("tickets/{ticketId:int}/messages")]
    public async Task<IActionResult> GetMessages(int ticketId)
    {
        var ticket = await _context.SupportTickets
            .Include(t => t.User)
            .FirstOrDefaultAsync(t => t.Id == ticketId && (IsSupport || t.UserId == CurrentUserId));
        if (ticket == null) return NotFound("Тикет не найден.");

        var currentUserId = CurrentUserId;

        // Помечаем входящие сообщения прочитанными
        await _context.SupportMessages
            .Where(m => m.SupportTicketId == ticketId && m.UserId != currentUserId && !m.IsRead)
            .ExecuteUpdateAsync(s => s.SetProperty(m => m.IsRead, true));

        var messages = await _context.SupportMessages
            .Where(m => m.SupportTicketId == ticketId)
            .Include(m => m.User)
            .OrderBy(m => m.CreatedAt)
            .Select(m => new
            {
                m.Id,
                m.Text,
                m.CreatedAt,
                m.UserId,
                UserName = m.User!.Name,
                UserPhoto = m.User.PhotoBase64,
                IsSupportMessage = m.User.Role == "Admin" || m.User.Role == "Support"
            })
            .ToListAsync();

        // Fallback для старых тикетов без сохранённых сообщений
        if (messages.Count == 0 && !string.IsNullOrWhiteSpace(ticket.Message))
        {
            messages.Add(new
            {
                Id = 0,
                Text = ticket.Message,
                CreatedAt = ticket.CreatedAt,
                UserId = ticket.UserId,
                UserName = ticket.User?.Name ?? "Пользователь",
                UserPhoto = ticket.User?.PhotoBase64,
                IsSupportMessage = false
            });
        }

        return Ok(messages);
    }

    [HttpPost("tickets/{ticketId:int}/messages")]
    public async Task<IActionResult> SendMessage(int ticketId, [FromBody] SendMessageDto dto)
    {
        var ticket = await _context.SupportTickets
            .FirstOrDefaultAsync(t => t.Id == ticketId && (IsSupport || t.UserId == CurrentUserId));
        if (ticket == null) return NotFound("Тикет не найден.");

        var message = new SupportMessage
        {
            Text = dto.Text,
            UserId = CurrentUserId,
            SupportTicketId = ticketId,
            IsRead = false
        };

        _context.SupportMessages.Add(message);

        if (IsSupport && ticket.Status == "New")
            ticket.Status = "InProgress";

        await _context.SaveChangesAsync();

        if (IsSupport)
        {
            await _notificationService.SendAsync(
                ticket.UserId,
                "support",
                "Ответ поддержки",
                $"Обращение «{ticket.Subject}»",
                "/my-support");
        }
        else
        {
            var staffIds = await _context.Users
                .Where(u => (u.Role == "Support" || u.Role == "Admin") && u.Id != CurrentUserId)
                .Select(u => u.Id)
                .ToListAsync();

            foreach (var id in staffIds)
                await _notificationService.SendAsync(id, "support", "Новое сообщение в обращении", $"«{ticket.Subject}»", "/support");
        }

        return Ok(new { message = "Сообщение отправлено" });
    }

    [HttpPatch("tickets/{id}/status")]
    [Authorize(Roles = "Support,Admin")]
    public async Task<IActionResult> UpdateTicketStatus(int id, [FromBody] UpdateStatusDto dto)
    {
        var allowedStatuses = new[] { "New", "InProgress", "Closed" };
        if (!allowedStatuses.Contains(dto.Status))
            return BadRequest("Недопустимый статус. Разрешены: New, InProgress, Closed.");

        var ticket = await _context.SupportTickets.FindAsync(id);
        if (ticket == null) return NotFound("Тикет не найден.");

        ticket.Status = dto.Status;
        await _context.SaveChangesAsync();

        await _notificationService.SendAsync(
            ticket.UserId,
            "support",
            "Статус обращения изменён",
            $"Обращение «{ticket.Subject}»: {dto.Status}",
            "/my-support");

        return Ok(new { message = "Статус обновлен", status = ticket.Status });
    }
}