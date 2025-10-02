using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Documents.Core.DTOs
{
    public class TagRequest
    {
        public int? Id { get; set; }       // opsional
        public string? Name { get; set; }  // opsional
    }

}
