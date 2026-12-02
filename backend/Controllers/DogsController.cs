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

    public class PetDto
    {
        public string Name { get; set; } = string.Empty;
        public string Species { get; set; } = "Собака";
        public string? Breed { get; set; }
        public DateOnly? BirthDate { get; set; }
        public decimal? WeightKg { get; set; }
        public string? Sex { get; set; }
        public bool Sterilized { get; set; }
        public bool Vaccinated { get; set; }
        public string? MedicalNotes { get; set; }
        public string? BehaviorNotes { get; set; }
        public string? PhotoBase64 { get; set; } 
    }

    [Authorize]
    [HttpGet]
    public async Task<IActionResult> GetMyDogs()
    {
        var ownerId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        // Показываем только тех, кого не удалили
        var dogs = await _context.Dogs
            .Where(d => d.OwnerId == ownerId && d.DeletedAt == null)
            .ToListAsync();

        return Ok(dogs);
    }

    [Authorize]
    [HttpPost]
    public async Task<IActionResult> CreateDog(PetDto request)
    {
        var ownerId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        
        var dog = new Dog
        {
            OwnerId = ownerId,
            Name = request.Name,
            Species = request.Species,
            Breed = request.Breed,
            BirthDate = request.BirthDate,
            WeightKg = request.WeightKg,
            Sex = request.Sex,
            Sterilized = request.Sterilized,
            Vaccinated = request.Vaccinated,
            MedicalNotes = request.MedicalNotes,
            BehaviorNotes = request.BehaviorNotes,
            PhotoBase64 = request.PhotoBase64
        };

        _context.Dogs.Add(dog);
        await _context.SaveChangesAsync();

        return Ok(new { Message = "Питомец добавлен!", DogId = dog.Id });
    }

    [Authorize]
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetDogById(int id)
    {
        var dog = await _context.Dogs.FirstOrDefaultAsync(d => d.Id == id && d.DeletedAt == null);
        if (dog == null) return NotFound("Питомец не найден.");
        
        return Ok(dog);
    }

    [Authorize]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateDog(int id, PetDto request)
    {
        var ownerId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var dog = await _context.Dogs.FirstOrDefaultAsync(d => d.Id == id && d.OwnerId == ownerId && d.DeletedAt == null);
        
        if (dog == null) return NotFound("Питомец не найден.");

        dog.Name = request.Name;
        dog.Species = request.Species;
        dog.Breed = request.Breed;
        dog.BirthDate = request.BirthDate;
        dog.WeightKg = request.WeightKg;
        dog.Sex = request.Sex;
        dog.Sterilized = request.Sterilized;
        dog.Vaccinated = request.Vaccinated;
        dog.MedicalNotes = request.MedicalNotes;
        dog.BehaviorNotes = request.BehaviorNotes;
        dog.PhotoBase64 = request.PhotoBase64;

        await _context.SaveChangesAsync();
        return Ok(dog);
    }

    [Authorize]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteDog(int id)
    {
        var ownerId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var dog = await _context.Dogs.FirstOrDefaultAsync(d => d.Id == id && d.OwnerId == ownerId);
        
        if (dog == null) return NotFound("Питомец не найден.");

        dog.DeletedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        
        return NoContent();
    }
}