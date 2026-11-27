using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DogWalkingApp.Api.Models;

[Table("owner_profiles")]
public class OwnerProfile
{
    [Key, Column("user_id")]       public long     UserId      { get; set; }
    [Column("bio")]                public string?  Bio         { get; set; }
    [Column("location")]           public string?  Location    { get; set; }
    [Column("address_text")]       public string?  AddressText { get; set; }
    [Column("updated_at")]         public DateTime UpdatedAt   { get; set; } = DateTime.UtcNow;
}