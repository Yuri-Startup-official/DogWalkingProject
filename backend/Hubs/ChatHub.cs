using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.Authorization;

namespace DogWalkingApp.Api.Hubs;

[Authorize]
public class ChatHub : Hub
{
    public async Task JoinOrderGroup(string orderId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, orderId);
    }

    public async Task SendMessage(string orderId, string userId, string text)
    {
        await Clients.Group(orderId).SendAsync("ReceiveMessage", userId, text, DateTime.UtcNow);
    }
}