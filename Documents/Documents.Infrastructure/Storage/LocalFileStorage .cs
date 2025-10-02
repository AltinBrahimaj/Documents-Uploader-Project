using Documents.Core.Interfaces;
using Microsoft.Extensions.Configuration;

namespace Documents.Infrastructure.Storage
{
    public class LocalFileStorage : IFileStorage
    {
        private readonly string _rootPath;

        public LocalFileStorage(IConfiguration configuration)
        {
            _rootPath = configuration["FileStorage:RootPath"] ?? "wwwroot/uploads";
            if (!Directory.Exists(_rootPath))
                Directory.CreateDirectory(_rootPath);
        }

        public async Task<string> SaveAsync(Stream stream, string fileName, string contentType, CancellationToken ct)
        {
            var storedFileName = $"{Guid.NewGuid()}{Path.GetExtension(fileName)}";
            var fullPath = Path.Combine(_rootPath, storedFileName);

            using var fileStream = new FileStream(fullPath, FileMode.Create, FileAccess.Write);
            await stream.CopyToAsync(fileStream, ct);

            return fullPath; // ose relative path për download
        }

        public Task<Stream> GetAsync(string storagePath, CancellationToken ct)
        {
            Stream fileStream = new FileStream(storagePath, FileMode.Open, FileAccess.Read);
            return Task.FromResult(fileStream);
        }

        public Task DeleteAsync(string storagePath, CancellationToken ct)
        {
            if (File.Exists(storagePath))
                File.Delete(storagePath);
            return Task.CompletedTask;
        }
    }
}
