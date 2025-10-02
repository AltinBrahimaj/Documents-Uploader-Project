using System;
using System.Collections.Generic;

namespace Documents.Core.Entities
{
    public class Document
    {
        public Guid Id { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
        public string FileNameOriginal { get; set; } = null!;
        public string FileNameStored { get; set; } = null!;
        public string ContentType { get; set; } = null!;
        public long SizeBytes { get; set; }
        public string StoragePathOrUrl { get; set; } = null!;
        public DateTime CreatedAt { get; set; }
        public string CreatedBy { get; set; } = null!;
        public DateTime? UpdatedAt { get; set; }
        public string? UpdatedBy { get; set; }
        public bool IsDeleted { get; set; }

        public ICollection<DocumentTag> DocumentTags { get; set; } = new List<DocumentTag>();

    }
}
