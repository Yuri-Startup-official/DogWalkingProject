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
        // Берем ID пользователя из авторизованного контекста (WebSocket токена)
        var userId = Context.UserIdentifier;
        
        // ВАЛИДАЦИЯ БЕЗОПАСНОСТИ: ограничиваем длину сообщения (защита от DoS)
        if (string.IsNullOrWhiteSpace(text) || text.Length > 1000) return;

        await Clients.Group(orderId).SendAsync("ReceiveMessage", userId, text, DateTime.UtcNow);
    }
}