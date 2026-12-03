using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace DogWalkingApp.Api.Models;

public class Dog
{
    public int Id { get; set; }
    
    [Required, MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(20)]
    public string Species { get; set; } = "Собака";

    [MaxLength(100)]
    public string? Breed { get; set; } // Если другое животное, сюда пишем, кто это

    public DateOnly? BirthDate { get; set; }
    public decimal? WeightKg { get; set; }
    
    [MaxLength(10)]
    public string? Sex { get; set; }
    
    public bool Sterilized { get; set; }
    public bool Vaccinated { get; set; }

    public string? MedicalNotes { get; set; }
    public string? BehaviorNotes { get; set; }

     public string? PhotoBase64 { get; set; }
     public int OwnerId { get; set; }
    
    [JsonIgnore] 
    public User? Owner { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? DeletedAt { get; set; }
}