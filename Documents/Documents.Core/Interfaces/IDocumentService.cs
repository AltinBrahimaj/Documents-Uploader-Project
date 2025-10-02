using Documents.Core.DTOs;
using Documents.Core.Entities;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.IO;
using System.Threading;
using System.Threading.Tasks;

namespace Documents.Core.Interfaces
{
    public interface IDocumentService
    {
        // Upload document
        Task<Document> UploadDocumentAsync(
            IFormFile file,
            string title,
            string? description,
            IEnumerable<string>? tags,
            string userId,
            CancellationToken ct);

        // Get document by id
        Task<DocumentDto?> GetDocumentAsync(Guid id);

        // Get list of documents with filtering, sorting, pagination
        Task<PagedResult<Document>> GetDocumentsAsync(
            string? q = null,
            IEnumerable<string>? tags = null,
            string sort = "createdAt",
            string order = "desc",
            int page = 1,
            int pageSize = 20,
            CancellationToken ct = default);

        // Download document
        Task<(Stream FileStream, string ContentType, string FileName)?> DownloadAsync(
            Guid id,
            CancellationToken ct);

        // Update metadata
        Task<Document?> UpdateDocumentAsync(
            Guid id,
            UpdateDocumentDto dto,
            CancellationToken ct,
            string userId);

        // Replace file
        Task<Document?> ReplaceFileAsync(
            Guid id,
            IFormFile file,
            CancellationToken ct);

        // Soft delete
        Task<bool> DeleteDocumentAsync(
            Guid id,
            CancellationToken ct);

        Task<IEnumerable<string>> GetAllTagsAsync();

    }
}
