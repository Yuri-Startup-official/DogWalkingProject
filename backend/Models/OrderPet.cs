using System.ComponentModel.DataAnnotations.Schema;

namespace DogWalkingApp.Api.Models;

[Table("order_pets")]
public class OrderPet
{
    [Column("order_id")] public long OrderId { get; set; }
    [Column("pet_id")]   public long PetId   { get; set; }
}