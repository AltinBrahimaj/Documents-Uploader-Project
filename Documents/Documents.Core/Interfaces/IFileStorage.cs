using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Documents.Core.Interfaces
{
    public interface IFileStorage
    {
        Task<string> SaveAsync(Stream stream, string fileName, string contentType, CancellationToken ct);
        Task<Stream> GetAsync(string storagePath, CancellationToken ct);
        Task DeleteAsync(string storagePath, CancellationToken ct);
    }
}
