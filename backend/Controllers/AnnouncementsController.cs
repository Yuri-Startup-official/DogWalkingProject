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
    public AnnouncementsController(AppDbContext context) { _context = context; }

    private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    public class CreateAnnouncementDto
    {
        [Required]
        [MaxLength(150)]
        public string Title { get; set; } = string.Empty;

        [Required]
        [MaxLength(2000)]
        public string Content { get; set; } = string.Empty;
    }

        // 1. Создание объявления
    [HttpPost]
    public async Task<IActionResult> CreateAnnouncement([FromForm] List<IFormFile>? files)
    {
        var title = Request.Form["title"].ToString().Trim();
        var content = Request.Form["content"].ToString().Trim();

        if (string.IsNullOrWhiteSpace(title))
            return BadRequest("Заголовок не может быть пустым.");
        if (title.Length > 150)
            return BadRequest("Заголовок не должен превышать 150 символов.");
        if (string.IsNullOrWhiteSpace(content))
            return BadRequest("Текст объявления не может быть пустым.");
        if (content.Length > 2000)
            return BadRequest("Текст объявления не должен превышать 2000 символов.");

        var imageUrls = new List<string>();

        if (files != null && files.Any())
        {
            var uploadPath = Path.Combine(Directory.GetCurrentDirectory(), "Storage", "Announcements");
            if (!Directory.Exists(uploadPath)) Directory.CreateDirectory(uploadPath);

            foreach (var file in files)
            {
                if (!FileValidator.IsValidImage(file))
                    return BadRequest("Один из файлов не является допустимым изображением.");

                if (file.Length > 5 * 1024 * 1024)
                    return BadRequest("Файл слишком большой. Максимум 5 МБ.");

                var fileName = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
                var filePath = Path.Combine(uploadPath, fileName);

                using var stream = new FileStream(filePath, FileMode.Create);
                await file.CopyToAsync(stream);

                imageUrls.Add(fileName);
            }
        }

        var announcement = new Announcement
        {
            AuthorId = CurrentUserId,
            Title = title,
            Content = content,
            ImageUrls = imageUrls,
            Status = "Approved"
        };

        _context.Announcements.Add(announcement);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Объявление опубликовано!", id = announcement.Id });
    }

    // 2. Получение ленты
    [HttpGet]
    public async Task<IActionResult> GetAnnouncements()
    {
        var posts = await _context.Announcements
            .OrderByDescending(a => a.CreatedAt)
            .Include(a => a.Author)
            .Select(a => new
            {
                a.Id,
                a.Title,
                a.Content,
                a.ImageUrls,
                a.Status,
                a.CreatedAt,
                AuthorName = a.Author != null ? a.Author.Name : "Пользователь",
                AuthorPhoto = a.Author != null ? a.Author.PhotoBase64 : null
            })
            .ToListAsync();

        return Ok(posts);
    }

    // 3. Эндпоинт для безопасной выдачи картинок
    [AllowAnonymous]
    [HttpGet("image/{fileName}")]
    public IActionResult GetImage(string fileName)
    {
        // Защита от Directory Traversal (чтобы не запросили ../../secret.txt)
        if (fileName.Contains("..") || fileName.Contains("/") || fileName.Contains("\\"))
            return BadRequest("Недопустимое имя файла.");

        var filePath = Path.Combine(Directory.GetCurrentDirectory(), "Storage", "Announcements", fileName);
        if (!System.IO.File.Exists(filePath)) return NotFound("Файл не найден.");

        // Определяем MIME-тип по расширению
        var extension = Path.GetExtension(fileName).ToLowerInvariant();
        var contentType = extension switch
        {
            ".png" => "image/png",
            ".webp" => "image/webp",
            _ => "image/jpeg"
        };

        return PhysicalFile(filePath, contentType);
    }
}