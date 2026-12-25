using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.Authorization;
using DogWalkingApp.Api.Models;
using DogWalkingApp.Api.Services;
using Microsoft.EntityFrameworkCore;

namespace DogWalkingApp.Api.Hubs;

[Authorize]
public class ChatHub : Hub
{
    private readonly AppDbContext _context;
    private readonly NotificationService _notificationService;

    public ChatHub(AppDbContext context, NotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    public async Task JoinOrderGroup(string orderId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, orderId);
    }

    public async Task SendMessage(string orderId, string text)
    {
        var userId = Context.UserIdentifier;
        if (string.IsNullOrWhiteSpace(text) || text.Length > 1000) return;

        var message = new OrderMessage
        {
            OrderId = int.Parse(orderId),
            SenderId = int.Parse(userId!),
            Text = text.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        _context.OrderMessages.Add(message);
        await _context.SaveChangesAsync();

        await Clients.Group(orderId).SendAsync("ReceiveMessage", userId, text, message.CreatedAt);

        // Уведомление другому участнику заказа
        var order = await _context.Orders
            .Include(o => o.Owner)
            .Include(o => o.Walker)
            .FirstOrDefaultAsync(o => o.Id == message.OrderId);

        if (order != null)
        {
            int? recipientId = null;
            if (order.OwnerId == message.SenderId && order.WalkerId.HasValue)
                recipientId = order.WalkerId;
            else if (order.WalkerId == message.SenderId)
                recipientId = order.OwnerId;

            if (recipientId.HasValue)
            {
                var sender = await _context.Users.FindAsync(message.SenderId);
                await _notificationService.SendAsync(
                    recipientId.Value,
                    "chat",
                    "Новое сообщение",
                    $"{sender?.Name ?? "Пользователь"}: {message.Text}",
                    "/orders");
            }
        }
    }
}