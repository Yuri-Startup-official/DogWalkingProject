using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DogWalkingApp.Api.Models;

[Table("order_updates")]
public class OrderUpdate
{
    [Key, Column("id")]         public long     Id        { get; set; }
    [Column("order_id")]        public long     OrderId   { get; set; }
    [Column("author_id")]       public long     AuthorId  { get; set; }
    [Column("text")]            public string?  Text      { get; set; }
    [Column("media_url")]       public string?  MediaUrl  { get; set; }
    [Column("location")]        public string?  Location  { get; set; }
    [Column("created_at")]      public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}