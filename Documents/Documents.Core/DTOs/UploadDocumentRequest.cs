using Microsoft.AspNetCore.Http;

namespace Documents.Core.DTOs
{
    public class UploadDocumentRequest
    {
        public IFormFile File { get; set; } = default!;
        public string Title { get; set; } = default!;
        public string? Description { get; set; }
        public string[]? Tags { get; set; }
    }
}

