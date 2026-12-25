using System.ComponentModel.DataAnnotations;
using DogWalkingApp.Api.Models;

namespace DogWalkingApp.Api.Models;

public class PayoutProfile
{
    public int Id { get; set; }

    [Required]
    public int UserId { get; set; }
    public User? User { get; set; }

    [MaxLength(200)]
    public string? CardToken { get; set; }

    [MaxLength(100)]
    public string? YooMoneyWallet { get; set; }

    [MaxLength(30)]
    public string? SbPhone { get; set; }

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}