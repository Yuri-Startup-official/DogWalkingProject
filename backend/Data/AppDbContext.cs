using DogWalkingApp.Api.Models; 
using Microsoft.EntityFrameworkCore;

namespace DogWalkingApp.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User>             Users             => Set<User>();
    public DbSet<SitterProfile>    SitterProfiles    => Set<SitterProfile>();
    public DbSet<OwnerProfile>     OwnerProfiles     => Set<OwnerProfile>();
    public DbSet<Pet>              Pets              => Set<Pet>();
    public DbSet<Order>            Orders            => Set<Order>();
    public DbSet<WalkingOrder>     WalkingOrders     => Set<WalkingOrder>();
    public DbSet<BoardingOrder>    BoardingOrders    => Set<BoardingOrder>();
    public DbSet<OrderPet>         OrderPets         => Set<OrderPet>();
    public DbSet<AvailabilityBlock>AvailabilityBlocks=> Set<AvailabilityBlock>();
    public DbSet<Review>           Reviews           => Set<Review>();
    public DbSet<OrderUpdate>      OrderUpdates      => Set<OrderUpdate>();
    public DbSet<Incident>         Incidents         => Set<Incident>();
    public DbSet<Message>          Messages          => Set<Message>();
    public DbSet<UserContact>      UserContacts      => Set<UserContact>();

    protected override void OnModelCreating(ModelBuilder mb)
    {
        mb.Entity<OrderPet>().HasKey(x => new { x.OrderId, x.PetId });
        base.OnModelCreating(mb);
    }
}