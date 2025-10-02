using Documents.Core.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Documents.Core.DTOs
{
    public class DocumentDto
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = default!;
        public string? Description { get; set; }
        public string[] Tags { get; set; } = Array.Empty<string>();
        public string FileNameOriginal { get; set; } = default!;
        public string ContentType { get; set; } = default!;
        public DateTime CreatedAt { get; set; }
        public string CreatedBy { get; set; } = default!;
        public ICollection<DocumentTag> DocumentTags { get; set; } = new List<DocumentTag>();


        public string CreatedByName { get; set; } = default!;
    }
}
