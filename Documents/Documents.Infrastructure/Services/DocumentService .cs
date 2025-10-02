using Azure.Core;
using Documents.Core.DTOs;
using Documents.Core.Entities;
using Documents.Core.Interfaces;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace Documents.Infrastructure.Services
{
    public class DocumentService : IDocumentService
    {
        private readonly DocumentDbContext _db;
        private readonly IFileStorage _storage;

        public DocumentService(DocumentDbContext db, IFileStorage storage)
        {
            _db = db;
            _storage = storage;
        }

        // Upload document
        public async Task<Document> UploadDocumentAsync(IFormFile file, string title, string? description, IEnumerable<string>? tags, string userId, CancellationToken ct)
        {
            // Save file to storage
            var storagePath = await _storage.SaveAsync(file.OpenReadStream(), file.FileName, file.ContentType, ct);

            // Prepare tags
            //var tagEntities = (tags ?? Enumerable.Empty<int>())
            //    .Select(t => new DocumentTag
            //    {
            //        Tag = new Tag { Id = t }
            //    })
            //    .ToList();

            // Create document entity
            var document = new Document
            {
                Id = Guid.NewGuid(),
                Title = title,
                Description = description,
                FileNameOriginal = file.FileName,
                FileNameStored = Path.GetFileName(storagePath),
                ContentType = file.ContentType,
                SizeBytes = file.Length,
                StoragePathOrUrl = storagePath,
                CreatedAt = DateTime.UtcNow,
                CreatedBy = userId,
                IsDeleted = false,
                //DocumentTags = tagEntities
            };

            _db.Documents.Add(document);
            await _db.SaveChangesAsync(ct);
            var tagsIds = await _db.Tags.Select(t => t.Id).ToListAsync();
            foreach (var tagName in tags ?? Enumerable.Empty<string>())
            {
                var normalized = tagName.Trim().ToLower();

                // Kontrollo në DB nëse tag ekziston
                var tag = await _db.Tags.FirstOrDefaultAsync(t => t.Name == normalized, ct);
                if (tag == null)
                {
                    // Krijo tag të ri pa Id
                    tag = new Tag { Name = normalized };
                    _db.Tags.Add(tag);
                    await _db.SaveChangesAsync(ct); // EF cakton Id automatikisht
                }

                // Lidh dokumentin me tag
                document.DocumentTags.Add(new DocumentTag
                {
                    DocumentId = document.Id,
                    TagId = tag.Id
                });
            }

            await _db.SaveChangesAsync(ct); // ruan të gjitha lidhjet DocumentTag


            return document;
        }

        // Get document by id
        public async Task<DocumentDto?> GetDocumentAsync(Guid id)
        {
            var document = await _db.Documents
                .Where(d => d.Id == id && !d.IsDeleted)
                .Include(d => d.DocumentTags)
                .ThenInclude(dt => dt.Tag)
                .Select(d => new DocumentDto
                {
                    Id = d.Id,
                    Title = d.Title,
                    Description = d.Description,
                    FileNameOriginal = d.FileNameOriginal,
                    ContentType = d.ContentType,
                    CreatedAt = d.CreatedAt,
                    CreatedBy = d.CreatedBy,
                    Tags = d.DocumentTags.Select(dt => dt.Tag.Name).ToArray(),
                    DocumentTags = d.DocumentTags,
                    CreatedByName = _db.Users.Where(u => u.Id.ToString() == d.CreatedBy).Select(u => u.Username).FirstOrDefault() ?? "Unknown"
                })
                .FirstOrDefaultAsync();

            return document;
        }


        // Get list of documents with filtering, sorting, pagination
        public async Task<PagedResult<Document>> GetDocumentsAsync(string? q = null, IEnumerable<string>? tags = null,
            string sort = "createdAt", string order = "desc", int page = 1, int pageSize = 20, CancellationToken ct = default)
        {

            var query = _db.Documents
                .Include(d => d.DocumentTags)
                .ThenInclude(dt => dt.Tag)
                .Where(d => !d.IsDeleted)
                .AsQueryable();

            if (!string.IsNullOrEmpty(q))
            {
                query = query.Where(d => d.Title.Contains(q) || (d.Description != null && d.Description.Contains(q)));
            }

            if (tags != null && tags.Any())
            {
                query = query.Where(d => d.DocumentTags.Any(dt => tags.Contains(dt.Tag.Name)));
            }

            // Sorting
            //query = sort.ToLower() switch
            //{
            //"title" => order.ToLower() == "asc" ? query.OrderBy(d => d.Title) : query.OrderByDescending(d => d.Title),
            query = order.ToLower() == "asc" ? query.OrderBy(d => d.CreatedAt) : query.OrderByDescending(d => d.CreatedAt);
            //};

            var totalCount = await query.CountAsync(ct);
            var items = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync(ct);

            return new PagedResult<Document>
            {
                Items = items,
                Page = page,
                PageSize = pageSize,
                TotalCount = totalCount
            };
        }

        // Download document
        public async Task<(Stream FileStream, string ContentType, string FileName)?> DownloadAsync(Guid id, CancellationToken ct)
        {
            var doc = await _db.Documents.FirstOrDefaultAsync(d => d.Id == id && !d.IsDeleted, ct);
            if (doc == null) return null;

            var stream = await _storage.GetAsync(doc.StoragePathOrUrl, ct);
            return (stream, doc.ContentType, doc.FileNameOriginal);
        }

        public async Task<Document?> UpdateDocumentAsync(Guid id, UpdateDocumentDto dto, CancellationToken ct, string userId)
        {
            var doc = await _db.Documents
                .Include(d => d.DocumentTags)
                .ThenInclude(dt => dt.Tag)
                .FirstOrDefaultAsync(d => d.Id == id && !d.IsDeleted, ct);

            if (doc == null) return null;

            doc.Title = dto.Title;
            doc.Description = dto.Description;

            if (dto.Tags != null)
            {
                // Clear existing tags
                doc.DocumentTags.Clear();

                foreach (var tagName in dto.Tags)
                {
                    var normalized = tagName.Trim().ToLower();

                    // Kontrollo në DB nëse tag ekziston
                    var tag = await _db.Tags.FirstOrDefaultAsync(t => t.Name == normalized, ct);
                    if (tag == null)
                    {
                        // Krijo tag të ri
                        tag = new Tag { Name = normalized };
                        _db.Tags.Add(tag);
                        await _db.SaveChangesAsync(ct); // EF cakton Id automatikisht
                    }

                    // Lidh dokumentin me tag
                    doc.DocumentTags.Add(new DocumentTag
                    {
                        DocumentId = doc.Id,
                        TagId = tag.Id
                    });
                }
            }

            doc.UpdatedAt = DateTime.UtcNow;
            doc.UpdatedBy = userId;

            await _db.SaveChangesAsync(ct);

            return doc;
        }


        // Replace file
        public async Task<Document?> ReplaceFileAsync(Guid id, IFormFile file, CancellationToken ct)
        {
            var doc = await _db.Documents.FirstOrDefaultAsync(d => d.Id == id && !d.IsDeleted, ct);
            if (doc == null) return null;

            // Delete old file
            await _storage.DeleteAsync(doc.StoragePathOrUrl, ct);

            // Save new file
            var storagePath = await _storage.SaveAsync(file.OpenReadStream(), file.FileName, file.ContentType, ct);

            doc.FileNameOriginal = file.FileName;
            doc.FileNameStored = Path.GetFileName(storagePath);
            doc.ContentType = file.ContentType;
            doc.SizeBytes = file.Length;
            doc.StoragePathOrUrl = storagePath;
            doc.Title = Path.GetFileNameWithoutExtension(file.FileName);
            doc.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync(ct);
            return doc;
        }

        // Soft delete
        public async Task<bool> DeleteDocumentAsync(Guid id, CancellationToken ct)
        {
            var doc = await _db.Documents.FirstOrDefaultAsync(d => d.Id == id && !d.IsDeleted, ct);
            if (doc == null) return false;

            doc.IsDeleted = true;
            doc.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync(ct);
            return true;
        }


        //get all tags
        public async Task<IEnumerable<string>> GetAllTagsAsync()
        {
            return await _db.Tags
                .Select(t => t.Name)
                .Distinct()
                .ToListAsync();
        }


    }
}
