using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DogWalkingApp.Api.Models;

[Table("incidents")]
public class Incident
{
    [Key, Column("id")]            public long     Id          { get; set; }
    [Column("order_id")]           public long     OrderId     { get; set; }
    [Column("reported_by")]        public long     ReportedBy  { get; set; }
    [Column("type")]               public string   Type        { get; set; } = null!;
    [Column("description")]        public string?  Description { get; set; }
    [Column("media_url")]          public string?  MediaUrl    { get; set; }
    [Column("resolved")]           public bool     Resolved    { get; set; }
    [Column("resolution")]         public string?  Resolution  { get; set; }
    [Column("created_at")]         public DateTime CreatedAt   { get; set; } = DateTime.UtcNow;
}