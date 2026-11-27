using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DogWalkingApp.Api.Models;

[Table("user_contacts")]
public class UserContact
{
    [Key, Column("id")]            public long     Id         { get; set; }
    [Column("user_id")]            public long     UserId     { get; set; }
    [Column("contact_id")]         public long     ContactId  { get; set; }
    [Column("is_favorite")]        public bool     IsFavorite { get; set; } = true;
    [Column("is_mutual")]          public bool     IsMutual   { get; set; }
    [Column("note")]               public string?  Note       { get; set; }
    [Column("created_at")]         public DateTime CreatedAt  { get; set; } = DateTime.UtcNow;
    [Column("updated_at")]         public DateTime UpdatedAt  { get; set; } = DateTime.UtcNow;
}