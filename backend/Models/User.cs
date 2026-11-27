using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DogWalkingApp.Api.Models;

[Table("users")]
public class User
{
    [Key, Column("id")]                  public long      Id              { get; set; }
    [Column("public_id")]                public Guid      PublicId        { get; set; } = Guid.NewGuid();
    [Column("email")]                    public string    Email           { get; set; } = null!;
    [Column("phone")]                    public string?   Phone           { get; set; }
    [Column("password_hash")]            public string    PasswordHash    { get; set; } = null!;
    [Column("name")]                     public string    Name            { get; set; } = null!;
    [Column("avatar_url")]               public string?   AvatarUrl       { get; set; }
    [Column("role")]                     public string    Role            { get; set; } = "owner";
    [Column("email_verified")]           public bool      EmailVerified   { get; set; }
    [Column("phone_verified")]           public bool      PhoneVerified   { get; set; }
    [Column("rating_as_sitter")]         public decimal   RatingAsSitter  { get; set; }
    [Column("reviews_as_sitter")]        public int       ReviewsAsSitter { get; set; }
    [Column("rating_as_owner")]          public decimal   RatingAsOwner   { get; set; }
    [Column("reviews_as_owner")]         public int       ReviewsAsOwner  { get; set; }
    [Column("created_at")]               public DateTime  CreatedAt       { get; set; } = DateTime.UtcNow;
    [Column("updated_at")]               public DateTime  UpdatedAt       { get; set; } = DateTime.UtcNow;
    [Column("deleted_at")]               public DateTime? DeletedAt       { get; set; }
}