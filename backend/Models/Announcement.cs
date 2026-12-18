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

    [MaxLength(30)]
    public string Category { get; set; } = "other";

    [MaxLength(100)]
    public string? City { get; set; }

    public List<string>? ImageUrls { get; set; } = new();

    [MaxLength(20)]
    public string Status { get; set; } = "Pending";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public int AuthorId { get; set; }
    public User? Author { get; set; }
}