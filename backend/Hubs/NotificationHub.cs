using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.Authorization;

namespace DogWalkingApp.Api.Hubs;

[Authorize]
public class NotificationHub : Hub
{
}