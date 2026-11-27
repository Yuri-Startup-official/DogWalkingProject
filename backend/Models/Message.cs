using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DogWalkingApp.Api.Models;

[Table("messages")]
public class Message
{
    [Key, Column("id")]              public long      Id            { get; set; }
    [Column("order_id")]             public long      OrderId       { get; set; }
    [Column("sender_id")]            public long      SenderId      { get; set; }
    [Column("message_type")]         public string    MessageType   { get; set; } = "text";
    [Column("text")]                 public string?   Text          { get; set; }
    [Column("media_url")]            public string?   MediaUrl      { get; set; }
    [Column("media_metadata")]       public string?   MediaMetadata { get; set; }
    [Column("read_at")]              public DateTime? ReadAt        { get; set; }
    [Column("created_at")]           public DateTime  CreatedAt     { get; set; } = DateTime.UtcNow;
}