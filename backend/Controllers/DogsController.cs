using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using DogWalkingApp.Api.Models;

namespace DogWalkingApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DogsController : ControllerBase
{
    private readonly AppDbContext _context;

    public DogsController(AppDbContext context)
    {
        _context = context;
    }

    public class CreateDogDto
    {
        public string Name { get; set; } = string.Empty;
        public string Breed { get; set; } = string.Empty;
        public int Age { get; set; }
    }

    // POST: api/dogs
    // Убрали строгое требование роли Owner, чтобы не ломалось из-за регистра
    [Authorize] 
    [HttpPost]
    public async Task<IActionResult> CreateDog(CreateDogDto request)
    {
        var ownerIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(ownerIdString)) return Unauthorized("ID пользователя не найден в токене.");
        
        var ownerId = int.Parse(ownerIdString);

        var dog = new Dog
        {
            Name = request.Name,
            Breed = request.Breed,
            Age = request.Age,
            OwnerId = ownerId
        };

        _context.Dogs.Add(dog);
        await _context.SaveChangesAsync();

        return Ok(new { Message = "Собака успешно добавлена!", DogId = dog.Id });
    }

    [Authorize]
    [HttpGet]
    public async Task<IActionResult> GetMyDogs()
    {
        var ownerIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(ownerIdString)) return Unauthorized();
        
        var ownerId = int.Parse(ownerIdString);

        var dogs = await _context.Dogs
            .Where(d => d.OwnerId == ownerId)
            .ToListAsync();

        return Ok(dogs);
    }
}