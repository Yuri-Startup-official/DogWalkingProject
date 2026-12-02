using System.ComponentModel.DataAnnotations;

namespace DogWalkingApp.Api.Models;

public class Review
{
    public int Id { get; set; } 
    public int OrderId { get; set; }
    public Order? Order { get; set; }
    public int ReviewerId { get; set; }
    public User? Reviewer { get; set; } 
    public int RevieweeId { get; set; }
    public User? Reviewee { get; set; } 
    [Range(1, 5)]
    public int Rating { get; set; } 
    [MaxLength(1000)]
    public string? Comment { get; set; } 
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}