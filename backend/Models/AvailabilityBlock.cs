using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DogWalkingApp.Api.Models;

[Table("availability_blocks")]
public class AvailabilityBlock
{
    [Key, Column("id")]      public long     Id        { get; set; }
    [Column("sitter_id")]    public long     SitterId  { get; set; }
    [Column("start_date")]   public DateTime StartDate { get; set; }
    [Column("end_date")]     public DateTime EndDate   { get; set; }
    [Column("reason")]       public string?  Reason    { get; set; }
}