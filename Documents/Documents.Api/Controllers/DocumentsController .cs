using Documents.Core.DTOs;
using Documents.Core.Interfaces;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

[ApiController]
[Route("api/[controller]")]
public class DocumentsController : ControllerBase
{
    private readonly IDocumentService _documentService;

    public DocumentsController(IDocumentService documentService)
    {
        _documentService = documentService;
    }

    // POST /api/documents
    [HttpPost]
    [RequestSizeLimit(25_000_000)]
    public async Task<IActionResult> Upload([FromForm] UploadDocumentRequest request)
    {
        if (request.File == null || request.File.Length == 0)
            return BadRequest("File is required.");

        string userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "unknown-user";

        var document = await _documentService.UploadDocumentAsync(
            request.File,
            request.Title,
            request.Description,
            request.Tags,
            userId,
            HttpContext.RequestAborted
        );

        return CreatedAtAction(nameof(GetById), new { id = document.Id }, document);
    }

    // GET /api/documents/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var doc = await _documentService.GetDocumentAsync(id);
        if (doc == null) return NotFound();
        return Ok(doc);
    }

    // GET /api/documents
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? q,
        [FromQuery] List<string>? tags,
        [FromQuery] string sort = "createdAt",
        [FromQuery] string order = "desc",
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var result = await _documentService.GetDocumentsAsync(
            q, tags, sort, order, page, pageSize, HttpContext.RequestAborted);

        return Ok(result);
    }

    // GET /api/documents/{id}/download
    [HttpGet("{id}/download")]
    public async Task<IActionResult> Download(Guid id)
    {
        var fileResult = await _documentService.DownloadAsync(id, HttpContext.RequestAborted);
        if (fileResult == null) return NotFound();

        var (stream, contentType, fileName) = fileResult.Value; // .Value për të marrë tuple jo-nullable
        return File(stream, contentType, fileName);

    }

    // PUT /api/documents/{id}
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateDocumentDto dto)

    {
        string userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "unknown-user";


        var updated = await _documentService.UpdateDocumentAsync(id, dto, HttpContext.RequestAborted, userId);
        if (updated == null) return NotFound();

        return Ok(updated);
    }

    // PUT /api/documents/{id}/file
    [HttpPut("{id}/file")]
    [RequestSizeLimit(25_000_000)]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> ReplaceFile(Guid id, [FromForm] ReplaceFileRequest request)
    {
        if (request.File == null || request.File.Length == 0)
            return BadRequest("File is required.");

        var updated = await _documentService.ReplaceFileAsync(id, request.File, HttpContext.RequestAborted);
        if (updated == null) return NotFound();

        // Map entitetin tek DTO që kthejmë
        var dto = new DocumentDto
        {
            Id = updated.Id,
            Title = updated.Title,
            Description = updated.Description,
            FileNameOriginal = updated.FileNameOriginal,
            ContentType = updated.ContentType,
            CreatedAt = updated.CreatedAt,
            CreatedBy = updated.CreatedBy,
            Tags = updated.DocumentTags.Select(dt => dt.Tag.Name).ToArray()
        };

        return Ok(dto);
    }


    // DELETE /api/documents/{id}
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var success = await _documentService.DeleteDocumentAsync(id, HttpContext.RequestAborted);
        if (!success) return NotFound();

        return NoContent();
    }
}
