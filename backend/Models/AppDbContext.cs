using Microsoft.EntityFrameworkCore;
using DogWalkingApp.Api.Models;

namespace DogWalkingApp.Api.Models;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users { get; set; }
    public DbSet<Dog> Dogs { get; set; }
    public DbSet<Order> Orders { get; set; }
    public DbSet<OrderApplication> OrderApplications { get; set; }
    public DbSet<UserSession> UserSessions { get; set; }
    public DbSet<Review> Reviews { get; set; }
    public DbSet<SupportTicket> SupportTickets { get; set; }
    public DbSet<SupportMessage> SupportMessages { get; set; }
    public DbSet<Announcement> Announcements { get; set; }
    public DbSet<Warning> Warnings { get; set; }
    public DbSet<OrderMessage> OrderMessages { get; set; }
    public DbSet<Notification> Notifications { get; set; }
    protected override void OnModelCreating(ModelBuilder modelBuilder)

    
    {
        base.OnModelCreating(modelBuilder);
        
        modelBuilder.Entity<UserSession>().HasIndex(s => s.TokenHash).IsUnique();
        modelBuilder.Entity<OrderApplication>()
            .HasIndex(a => new { a.OrderId, a.WalkerId }).IsUnique();
            
        modelBuilder.Entity<Order>().Property(o => o.City).HasMaxLength(120);
        modelBuilder.Entity<Order>().Property(o => o.Street).HasMaxLength(300);
        modelBuilder.Entity<Order>().Property(o => o.HouseNumber).HasMaxLength(10);
        modelBuilder.Entity<Order>().Property(o => o.Description).HasMaxLength(2000);
        modelBuilder.Entity<Announcement>().Property(a => a.Category).HasMaxLength(30);
        modelBuilder.Entity<Notification>().HasIndex(n => new { n.UserId, n.IsRead, n.CreatedAt });
        
        // Настройка связей для Warning
        modelBuilder.Entity<Warning>()
            .HasOne(w => w.User)
            .WithMany()
            .HasForeignKey(w => w.UserId)
            .OnDelete(DeleteBehavior.Cascade);
            
        modelBuilder.Entity<Warning>()
            .HasOne(w => w.IssuedBy)
            .WithMany()
            .HasForeignKey(w => w.IssuedById)
            .OnDelete(DeleteBehavior.Restrict);
    }
}