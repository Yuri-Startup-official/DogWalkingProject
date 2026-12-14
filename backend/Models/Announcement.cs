using System.ComponentModel.DataAnnotations;

namespace DogWalkingApp.Api.Models;

public class Announcement
{
    public int Id { get; set; }

    [Required]
    [MaxLength(150)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [MaxLength(2000)]
    public string Content { get; set; } = string.Empty;

    public List<string>? ImageUrls { get; set; } 

    [MaxLength(20)]
    public string Status { get; set; } = "Approved"; // Пока без модерации

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public int AuthorId { get; set; }
    public User? Author { get; set; }
}