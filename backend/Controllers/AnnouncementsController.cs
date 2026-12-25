using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.ComponentModel.DataAnnotations;
using DogWalkingApp.Api.Models;
using DogWalkingApp.Api.Services;

namespace DogWalkingApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AnnouncementsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly NotificationService _notificationService;

    public AnnouncementsController(AppDbContext context, NotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private bool IsModerator => User.IsInRole("Support") || User.IsInRole("Admin");

    private static readonly string[] AllowedCategories =
    {
        "lost_found", "adoption", "flea_market", "charity", "other"
    };

    public class ModerateDto { [Required] public string Action { get; set; } = string.Empty; }

    [HttpPost]
    public async Task<IActionResult> CreateAnnouncement([FromForm] List<IFormFile>? files)
    {
        var title = Request.Form["title"].ToString().Trim();
        var content = Request.Form["content"].ToString().Trim();
        var category = Request.Form["category"].ToString().Trim();
        var city = Request.Form["city"].ToString().Trim();

        if (string.IsNullOrWhiteSpace(title)) return BadRequest("Заголовок не может быть пустым.");
        if (title.Length > 150) return BadRequest("Заголовок не должен превышать 150 символов.");
        if (string.IsNullOrWhiteSpace(content)) return BadRequest("Текст объявления не может быть пустым.");
        if (content.Length > 2000) return BadRequest("Текст объявления не должен превышать 2000 символов.");
        if (!AllowedCategories.Contains(category)) category = "other";
        if (city.Length > 100) return BadRequest("Город не должен превышать 100 символов.");

        var imageUrls = await SaveFiles(files);
        if (imageUrls == null) return BadRequest("Один из файлов не является допустимым изображением или слишком большой.");

        var announcement = new Announcement
        {
            AuthorId = CurrentUserId,
            Title = title,
            Content = content,
            Category = category,
            City = string.IsNullOrWhiteSpace(city) ? null : city,
            ImageUrls = imageUrls,
            Status = "Pending"
        };

        _context.Announcements.Add(announcement);
        await _context.SaveChangesAsync();

        await NotifyStaffAsync("Новое объявление на модерации", title, "/support");

        return Ok(new { message = "Объявление отправлено на модерацию!", id = announcement.Id });
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateAnnouncement(int id, [FromForm] List<IFormFile>? files)
    {
        var announcement = await _context.Announcements.FindAsync(id);
        if (announcement == null) return NotFound("Объявление не найдено.");

        if (announcement.AuthorId != CurrentUserId && !IsModerator)
            return Forbid("Вы не можете редактировать это объявление.");

        var title = Request.Form["title"].ToString().Trim();
        var content = Request.Form["content"].ToString().Trim();
        var category = Request.Form["category"].ToString().Trim();
        var city = Request.Form["city"].ToString().Trim();

        if (string.IsNullOrWhiteSpace(title)) return BadRequest("Заголовок не может быть пустым.");
        if (title.Length > 150) return BadRequest("Заголовок не должен превышать 150 символов.");
        if (string.IsNullOrWhiteSpace(content)) return BadRequest("Текст объявления не может быть пустым.");
        if (content.Length > 2000) return BadRequest("Текст объявления не должен превышать 2000 символов.");
        if (!AllowedCategories.Contains(category)) category = "other";
        if (city.Length > 100) return BadRequest("Город не должен превышать 100 символов.");

        announcement.Title = title;
        announcement.Content = content;
        announcement.Category = category;
        announcement.City = string.IsNullOrWhiteSpace(city) ? null : city;

        if (files != null && files.Any())
        {
            var newUrls = await SaveFiles(files);
            if (newUrls == null) return BadRequest("Один из файлов не является допустимым изображением или слишком большой.");

            DeleteFiles(announcement.ImageUrls);
            announcement.ImageUrls = newUrls;
        }

        if (!IsModerator)
        {
            announcement.Status = "Pending";
            await NotifyStaffAsync("Объявление отправлено на модерацию", title, "/support");
        }

        await _context.SaveChangesAsync();
        return Ok(new { message = "Объявление обновлено!" });
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteAnnouncement(int id)
    {
        var announcement = await _context.Announcements.FindAsync(id);
        if (announcement == null) return NotFound("Объявление не найдено.");

        if (announcement.AuthorId != CurrentUserId && !IsModerator)
            return Forbid("Вы не можете удалить это объявление.");

        DeleteFiles(announcement.ImageUrls);
        _context.Announcements.Remove(announcement);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpGet]
    public async Task<IActionResult> GetAnnouncements(
        [FromQuery] string? category,
        [FromQuery] string? search,
        [FromQuery] string? city,
        [FromQuery] string sort = "newest",
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 12)
    {
        if (page < 1) page = 1;
        if (pageSize < 1 || pageSize > 50) pageSize = 12;

        var baseQuery = _context.Announcements.AsQueryable();

        if (!IsModerator)
        {
            baseQuery = baseQuery.Where(a => a.Status == "Approved" || a.AuthorId == CurrentUserId);
        }

        var cities = await baseQuery
            .Where(a => a.City != null && a.City != "")
            .Select(a => a.City!)
            .Distinct()
            .OrderBy(c => c)
            .ToListAsync();

        var pendingCount = IsModerator
            ? await _context.Announcements.CountAsync(a => a.Status == "Pending")
            : 0;

        var query = baseQuery;

        if (!string.IsNullOrWhiteSpace(city))
            query = query.Where(a => a.City == city);

        var categoryCounts = new Dictionary<string, int>();
        categoryCounts["all"] = await query.CountAsync();
        foreach (var c in AllowedCategories)
            categoryCounts[c] = await query.CountAsync(a => a.Category == c);

        if (!string.IsNullOrWhiteSpace(category) && AllowedCategories.Contains(category))
            query = query.Where(a => a.Category == category);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.ToLower();
            query = query.Where(a => a.Title.ToLower().Contains(s) || a.Content.ToLower().Contains(s));
        }

        var total = await query.CountAsync();

        query = sort == "oldest"
            ? query.OrderBy(a => a.CreatedAt)
            : query.OrderByDescending(a => a.CreatedAt);

        var items = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Include(a => a.Author)
            .Select(a => new
            {
                a.Id,
                a.AuthorId,
                a.Title,
                a.Content,
                a.Category,
                a.City,
                a.ImageUrls,
                a.Status,
                a.CreatedAt,
                AuthorName = a.Author != null ? a.Author.Name : "Пользователь",
                AuthorPhoto = a.Author != null ? a.Author.PhotoBase64 : null
            })
            .ToListAsync();

        return Ok(new { items, total, page, pageSize, categoryCounts, pendingCount, cities });
    }

    [Authorize(Roles = "Support,Admin")]
    [HttpGet("pending-count")]
    public async Task<IActionResult> GetPendingCount()
    {
        var count = await _context.Announcements.CountAsync(a => a.Status == "Pending");
        return Ok(new { count });
    }

    [Authorize(Roles = "Support,Admin")]
    [HttpPut("{id:int}/moderate")]
    public async Task<IActionResult> ModerateAnnouncement(int id, [FromBody] ModerateDto dto)
    {
        var announcement = await _context.Announcements.FindAsync(id);
        if (announcement == null) return NotFound("Объявление не найдено.");

        if (dto.Action == "approve") announcement.Status = "Approved";
        else if (dto.Action == "reject") announcement.Status = "Rejected";
        else return BadRequest("Неизвестное действие. Используйте 'approve' или 'reject'.");

        await _context.SaveChangesAsync();

        var statusText = announcement.Status == "Approved" ? "одобрено" : "отклонено";
        await _notificationService.SendAsync(
            announcement.AuthorId,
            "moderation",
            $"Объявление {statusText}",
            $"Ваше объявление «{announcement.Title}» {statusText}",
            "/announcements");

        return Ok(new { message = $"Объявление {announcement.Status}" });
    }

    [AllowAnonymous]
    [HttpGet("image/{fileName}")]
    public IActionResult GetImage(string fileName)
    {
        if (fileName.Contains("..") || fileName.Contains("/") || fileName.Contains("\\"))
            return BadRequest("Недопустимое имя файла.");

        var filePath = Path.Combine(Directory.GetCurrentDirectory(), "Storage", "Announcements", fileName);
        if (!System.IO.File.Exists(filePath)) return NotFound("Файл не найден.");

        var extension = Path.GetExtension(fileName).ToLowerInvariant();
        var contentType = extension switch
        {
            ".png" => "image/png",
            ".webp" => "image/webp",
            _ => "image/jpeg"
        };
        return PhysicalFile(filePath, contentType);
    }

    private async Task<List<string>?> SaveFiles(List<IFormFile>? files)
    {
        var urls = new List<string>();
        if (files == null || !files.Any()) return urls;

        var uploadPath = Path.Combine(Directory.GetCurrentDirectory(), "Storage", "Announcements");
        if (!Directory.Exists(uploadPath)) Directory.CreateDirectory(uploadPath);

        foreach (var file in files)
        {
            if (!FileValidator.IsValidImage(file)) return null;
            if (file.Length > 5 * 1024 * 1024) return null;

            var fileName = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
            var filePath = Path.Combine(uploadPath, fileName);

            using var stream = new FileStream(filePath, FileMode.Create);
            await file.CopyToAsync(stream);
            urls.Add(fileName);
        }

        return urls;
    }

    private void DeleteFiles(List<string>? fileNames)
    {
        if (fileNames == null || !fileNames.Any()) return;

        var uploadPath = Path.Combine(Directory.GetCurrentDirectory(), "Storage", "Announcements");
        foreach (var fileName in fileNames)
        {
            if (string.IsNullOrWhiteSpace(fileName)) continue;
            if (fileName.Contains("..") || fileName.Contains("/") || fileName.Contains("\\")) continue;

            var filePath = Path.Combine(uploadPath, fileName);
            try { if (System.IO.File.Exists(filePath)) System.IO.File.Delete(filePath); }
            catch { }
        }
    }

    private async Task NotifyStaffAsync(string title, string message, string link)
    {
        var staffIds = await _context.Users
            .Where(u => (u.Role == "Support" || u.Role == "Admin") && u.Id != CurrentUserId)
            .Select(u => u.Id)
            .ToListAsync();

        foreach (var id in staffIds)
            await _notificationService.SendAsync(id, "moderation", title, message, link);
    }
}