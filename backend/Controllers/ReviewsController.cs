using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using DogWalkingApp.Api.Models;

namespace DogWalkingApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ReviewsController : ControllerBase
{
    private readonly AppDbContext _context;
    public ReviewsController(AppDbContext context) { _context = context; }

    public class CreateReviewDto { public int Rating { get; set; } public string? Comment { get; set; } }

    [Authorize]
    [HttpPost("order/{orderId:int}")]
    public async Task<IActionResult> CreateReview(int orderId, [FromBody] CreateReviewDto request)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var order = await _context.Orders.FirstOrDefaultAsync(o => o.Id == orderId);
        
        if (order == null || order.Status != "Completed") 
            return BadRequest("Оставить отзыв можно только о завершенном заказе.");

        // Кто оставляет отзыв? Если владелец — пишет о выгульщике. Если выгульщик — о владельце.
        int revieweeId;
        if (order.OwnerId == userId) {
            if (order.WalkerId == null) return BadRequest("Исполнитель не назначен.");
            revieweeId = order.WalkerId.Value;
        } else if (order.WalkerId == userId) {
            revieweeId = order.OwnerId;
        } else {
            return Forbid();
        }

        // Проверяем, не оставляли ли уже отзыв
        var alreadyReviewed = await _context.Reviews.AnyAsync(r => r.OrderId == orderId && r.ReviewerId == userId);
        if (alreadyReviewed) return BadRequest("Вы уже оставили отзыв об этом заказе.");

        var review = new Review {
            OrderId = orderId,
            ReviewerId = userId,
            RevieweeId = revieweeId,
            Rating = request.Rating,
            Comment = request.Comment
        };

        _context.Reviews.Add(review);
        await _context.SaveChangesAsync();
        return Ok(new { message = "Отзыв добавлен!" });
    }

    [HttpGet("user/{userId:int}")]
    public async Task<IActionResult> GetUserReviews(int userId)
    {
        var reviews = await _context.Reviews
            .Where(r => r.RevieweeId == userId)
            .Include(r => r.Reviewer)
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new { 
                r.Id, r.Rating, r.Comment, r.CreatedAt,
                ReviewerName = r.Reviewer!.Name,
                ReviewerPhoto = r.Reviewer!.PhotoBase64
            })
            .ToListAsync();

        var averageRating = reviews.Any() ? reviews.Average(r => r.Rating) : 0;
        return Ok(new { reviews, averageRating });
    }
}