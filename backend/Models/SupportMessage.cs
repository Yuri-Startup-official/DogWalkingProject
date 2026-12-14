using System.ComponentModel.DataAnnotations;

namespace DogWalkingApp.Api.Models;

public class SupportMessage
{
    public int Id { get; set; }

    [Required]
    public string Text { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Кто отправил сообщение (пользователь или сотрудник поддержки)
    public int UserId { get; set; }
    public User? User { get; set; }

    // К какому тикету относится сообщение
    public int SupportTicketId { get; set; }
    public SupportTicket? SupportTicket { get; set; }
}