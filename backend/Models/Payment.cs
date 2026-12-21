public class Payment
{
    public int Id { get; set; }
    public int OrderId { get; set; }
    public Order? Order { get; set; }

    public decimal Amount { get; set; }        // сколько заплатил заказчик (с комиссией)
    public decimal PlatformFee { get; set; }   // комиссия
    public decimal PayoutAmount { get; set; }  // сколько получит исполнитель

    public string? ProviderPaymentId { get; set; } // id платежа в ЮKassa
    public string Status { get; set; } = "Pending"; // Pending, Held, PaidOut, Refunded, Failed

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? PaidAt { get; set; }
    public DateTime? PayoutAt { get; set; }
}