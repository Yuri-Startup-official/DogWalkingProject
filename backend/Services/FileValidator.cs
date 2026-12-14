using Microsoft.AspNetCore.Http;
using System.IO;
using System.Linq;

namespace DogWalkingApp.Api.Services;

public static class FileValidator
{
    public static bool IsValidImage(IFormFile file)
    {
        if (file == null || file.Length == 0) return false;

        // Проверка расширения (первичная)
        var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".webp" };
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!allowedExtensions.Contains(extension)) return false;

        // Проверка Magic Bytes
        using var stream = file.OpenReadStream();
        using var reader = new BinaryReader(stream);
        var bytes = reader.ReadBytes(8);

        // Сигнатуры: JPEG (FF D8 FF), PNG (89 50 4E 47), WEBP (52 49 46 46)
        if (bytes.Length >= 3 && bytes[0] == 0xFF && bytes[1] == 0xD8 && bytes[2] == 0xFF) return true; // JPEG
        if (bytes.Length >= 4 && bytes[0] == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47) return true; // PNG
        if (bytes.Length >= 4 && bytes[0] == 0x52 && bytes[1] == 0x49 && bytes[2] == 0x46 && bytes[3] == 0x46) return true; // WEBP

        return false; // Если не совпало — отказ
    }
}