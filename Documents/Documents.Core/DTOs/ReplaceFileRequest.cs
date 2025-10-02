using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Documents.Core.DTOs
{

        public class ReplaceFileRequest
        {
            public IFormFile File { get; set; } = default!;
        }
  
}
