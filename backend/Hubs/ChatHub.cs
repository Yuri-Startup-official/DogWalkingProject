using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.Authorization;
using DogWalkingApp.Api.Models;
using System.Threading.Tasks;

namespace DogWalkingApp.Api.Hubs;

[Authorize]
public class ChatHub : Hub
{
    private readonly AppDbContext _context;

    public ChatHub(AppDbContext context)
    {
        _context = context;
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
    }
}