using System.ComponentModel.DataAnnotations;

namespace DogWalkingApp.Api.Models;

public class SupportTicket
{
    public int Id { get; set; }

    [Required]
    public string Subject { get; set; } = string.Empty;

    [Required]
    public string Message { get; set; } = string.Empty;

    // Статус: "New", "InProgress", "Closed"
    public string Status { get; set; } = "New";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Внешний ключ на пользователя
    public int UserId { get; set; }
    public User? User { get; set; }
    public List<SupportMessage> Messages { get; set; } = new();
}