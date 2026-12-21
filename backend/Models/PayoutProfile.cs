public class PayoutProfile
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public User? User { get; set; }

    public string? CardToken { get; set; }       // синоним карты из виджета ЮKassa
    public string? YooMoneyWallet { get; set; }  // номер кошелька ЮMoney
    public string? SbPhone { get; set; }         // телефон для СБП
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}