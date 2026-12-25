using System.ComponentModel.DataAnnotations;
using DogWalkingApp.Api.Models;

namespace DogWalkingApp.Api.Models;

public class Payment
{
    public int Id { get; set; }

    [Required]
    public int OrderId { get; set; }
    public Order? Order { get; set; }

    public decimal Amount { get; set; }
    public decimal PlatformFee { get; set; }
    public decimal PayoutAmount { get; set; }

    [MaxLength(100)]
    public string? ProviderPaymentId { get; set; }

    [MaxLength(30)]
    public string Status { get; set; } = "Pending";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? PaidAt { get; set; }
    public DateTime? PayoutAt { get; set; }
}