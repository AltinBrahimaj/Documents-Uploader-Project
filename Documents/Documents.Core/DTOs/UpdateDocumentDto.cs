using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Documents.Core.DTOs
{
    public class UpdateDocumentDto
    {
        public string Title { get; set; } = default!;
        public string? Description { get; set; }
        public string[]? Tags { get; set; }
    }
}
