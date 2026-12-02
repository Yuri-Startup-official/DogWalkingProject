using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DogWalkingApp.Api.Models;

public class Order
{
    public int Id { get; set; }
    public Guid PublicId { get; set; } = Guid.NewGuid();
    
    // Прогулка или передержка
    [MaxLength(10)]
    public string ServiceType { get; set; } = null!;
    
    // Связи с пользователями
    public int OwnerId { get; set; }
    public User? Owner { get; set; }

    public int? WalkerId { get; set; }
    public User? Walker { get; set; }

    // Для передержки (из новой версии)
    public int? SitterId { get; set; }
    public User? Sitter { get; set; }

    // Связь с собакой
    public int DogId { get; set; }
    public Dog? Dog { get; set; }

    // Статус и время
    [MaxLength(20)]
    public string Status { get; set; } = "Pending";
    
    public DateTime StartAt { get; set; }
    public DateTime? EndAt { get; set; }
    public int? DurationMinutes { get; set; }

    // Детали заказа
    public string City { get; set; } = string.Empty;
    public string Street { get; set; } = string.Empty;
    public string HouseNumber { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string? ReportText { get; set; }

    // Отклики на заказ
    public ICollection<OrderApplication> Applications { get; set; } = new List<OrderApplication>();
    
    // Поля оплаты
    [Column(TypeName = "decimal(10,2)")]
    public decimal? TotalPrice { get; set; }
    
    [Column(TypeName = "decimal(10,2)")]
    public decimal? PlatformFee { get; set; }
    
    public string? PaymentIntentId { get; set; }
    public string? PaymentStatus { get; set; } = "pending";
    public DateTime? PaidAt { get; set; }
    
    // Системные поля
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CancelledAt { get; set; }
    public string? CancelReason { get; set; }
}