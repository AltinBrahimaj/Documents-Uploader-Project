using System.Collections.Generic;

namespace Documents.Core.Entities
{
    public class Tag
    {
        public int Id { get; set; }
        public string Name { get; set; } = null!;
        public ICollection<DocumentTag> DocumentTags { get; set; } = new List<DocumentTag>();

    }
}
