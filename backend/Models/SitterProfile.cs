using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DogWalkingApp.Api.Models;

[Table("sitter_profiles")]
public class SitterProfile
{
    [Key, Column("user_id")]              public long      UserId            { get; set; }
    [Column("bio")]                        public string?   Bio               { get; set; }
    [Column("offers_walking")]             public bool      OffersWalking     { get; set; }
    [Column("walking_hourly_rate")]        public decimal?  WalkingHourlyRate { get; set; }
    [Column("walking_radius_m")]           public int       WalkingRadiusM    { get; set; } = 5000;
    [Column("max_dogs_per_walk")]          public int       MaxDogsPerWalk    { get; set; } = 1;
    [Column("offers_boarding")]            public bool      OffersBoarding    { get; set; }
    [Column("boarding_daily_rate")]        public decimal?  BoardingDailyRate { get; set; }
    [Column("max_pets")]                   public int       MaxPets           { get; set; } = 1;
    [Column("accepts_dogs")]               public bool      AcceptsDogs       { get; set; }
    [Column("accepts_cats")]               public bool      AcceptsCats       { get; set; }
    [Column("accepts_birds")]              public bool      AcceptsBirds      { get; set; }
    [Column("accepts_rodents")]            public bool      AcceptsRodents    { get; set; }
    [Column("accepts_reptiles")]           public bool      AcceptsReptiles   { get; set; }
    [Column("accepts_fish")]               public bool      AcceptsFish       { get; set; }
    [Column("accepts_other")]              public bool      AcceptsOther      { get; set; }
    [Column("has_yard")]                   public bool      HasYard           { get; set; }
    [Column("has_own_pets")]               public bool      HasOwnPets        { get; set; }
    [Column("own_pets_notes")]             public string?   OwnPetsNotes      { get; set; }
    [Column("has_children")]               public bool      HasChildren       { get; set; }
    [Column("can_give_meds")]              public bool      CanGiveMeds       { get; set; }
    [Column("can_handle_special")]         public bool      CanHandleSpecial  { get; set; }
    [Column("id_verified")]                public bool      IdVerified        { get; set; }
    [Column("verified_at")]                public DateTime? VerifiedAt        { get; set; }
    [Column("location")]                   public string?   Location          { get; set; }
    [Column("address_text")]               public string?   AddressText       { get; set; }
    [Column("updated_at")]                 public DateTime  UpdatedAt         { get; set; } = DateTime.UtcNow;
}