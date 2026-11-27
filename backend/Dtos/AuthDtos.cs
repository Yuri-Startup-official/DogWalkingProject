namespace DogWalkingApp.DTOs;

public record RegisterRequest(string Name, string Email, string Password, string? Role);

public record LoginRequest(string Email, string Password);

public record UserDto(Guid PublicId, string Name, string Email, string Role);

public record AuthResponse(string Token, UserDto User);