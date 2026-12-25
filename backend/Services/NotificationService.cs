using Microsoft.AspNetCore.SignalR;
using DogWalkingApp.Api.Hubs;
using DogWalkingApp.Api.Models;

namespace DogWalkingApp.Api.Services;

public class NotificationService
{
    private readonly AppDbContext _context;
    private readonly IHubContext<NotificationHub> _hub;

    public NotificationService(AppDbContext context, IHubContext<NotificationHub> hub)
    {
        _context = context;
        _hub = hub;
    }

    public async Task SendAsync(int userId, string type, string title, string message, string? link = null)
    {
        var notification = new Notification
        {
            UserId = userId,
            Type = type,
            Title = title,
            Message = message,
            Link = link
        };

        _context.Notifications.Add(notification);
        await _context.SaveChangesAsync();

        var payload = new
        {
            id = notification.Id,
            type = notification.Type,
            title = notification.Title,
            message = notification.Message,
            link = notification.Link,
            isRead = notification.IsRead,
            createdAt = notification.CreatedAt
        };

        await _hub.Clients.User(userId.ToString()).SendAsync("ReceiveNotification", payload);
    }
}