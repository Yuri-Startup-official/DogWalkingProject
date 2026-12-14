using Microsoft.EntityFrameworkCore;
using DogWalkingApp.Api.Models;

namespace DogWalkingApp.Api.Models;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users { get; set; }
    public DbSet<Dog> Dogs { get; set; }
    public DbSet<Order> Orders { get; set; }
    public DbSet<OrderApplication> OrderApplications { get; set; }
    public DbSet<UserSession> UserSessions { get; set; }
    public DbSet<Review> Reviews { get; set; }
    public DbSet<SupportTicket> SupportTickets { get; set; }
    public DbSet<SupportMessage> SupportMessages { get; set; }
    public DbSet<Announcement> Announcements { get; set; }
    
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.Entity<UserSession>().HasIndex(session => session.TokenHash).IsUnique();
        modelBuilder.Entity<OrderApplication>()
            .HasIndex(application => new { application.OrderId, application.WalkerId })
            .IsUnique();
        modelBuilder.Entity<Order>().Property(order => order.City).HasMaxLength(120);
        modelBuilder.Entity<Order>().Property(order => order.Street).HasMaxLength(300);
        modelBuilder.Entity<Order>().Property(order => order.HouseNumber).HasMaxLength(10);
        modelBuilder.Entity<Order>().Property(order => order.Description).HasMaxLength(2000);
    }
}
