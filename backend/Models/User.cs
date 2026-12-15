using System.Text.Json.Serialization;

namespace DogWalkingApp.Api.Models;

public class User
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    [JsonIgnore]
    public string PasswordHash { get; set; } = string.Empty;
    public string Role { get; set; } = "Owner"; 
    public string? PhotoBase64 { get; set; }
    public DateTime? BirthDate { get; set; }
    public string? Gender { get; set; }
    public string? City { get; set; }
    public string? About { get; set; }
    
    // Новые поля для безопасности
    public bool IsBlocked { get; set; } = false;
    public DateTime? BlockedAt { get; set; }
    public string? BlockedReason { get; set; }
    public int WarningCount { get; set; } = 0;
}