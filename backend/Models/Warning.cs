using System.ComponentModel.DataAnnotations;

namespace DogWalkingApp.Api.Models;

public class Warning
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(500)]
    public string Message { get; set; } = string.Empty;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public int UserId { get; set; }
    public User? User { get; set; }
    
    public int? IssuedById { get; set; }
    public User? IssuedBy { get; set; }
}