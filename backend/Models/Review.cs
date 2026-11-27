using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DogWalkingApp.Api.Models;

[Table("reviews")]
public class Review
{
    [Key, Column("id")]                   public long      Id                 { get; set; }
    [Column("order_id")]                  public long      OrderId            { get; set; }
    [Column("reviewer_id")]               public long      ReviewerId         { get; set; }
    [Column("reviewee_id")]               public long      RevieweeId         { get; set; }
    [Column("reviewer_role")]             public string    ReviewerRole       { get; set; } = null!;
    [Column("rating")]                    public short     Rating             { get; set; }
    [Column("comment")]                   public string?   Comment            { get; set; }
    [Column("punctuality")]               public short?    Punctuality        { get; set; }
    [Column("care_quality")]              public short?    CareQuality        { get; set; }
    [Column("communication")]             public short?    Communication      { get; set; }
    [Column("cleanliness")]               public short?    Cleanliness        { get; set; }
    [Column("pet_behavior")]              public short?    PetBehavior        { get; set; }
    [Column("owner_communication")]       public short?    OwnerCommunication { get; set; }
    [Column("payment_punctuality")]       public short?    PaymentPunctuality { get; set; }
    [Column("is_public")]                 public bool      IsPublic           { get; set; } = true;
    [Column("created_at")]                public DateTime  CreatedAt          { get; set; } = DateTime.UtcNow;
}