import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map, timeout } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { 
  DocumentDto, 
  DocumentListItemDto, 
  UploadDocumentRequest, 
  PagedResult, 
  ReplaceFileRequest, 
  UpdateDocumentDto 
} from '../interface/document-dto.interface';

@Injectable({
  providedIn: 'root'
})
export class DocumentsService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl + 'documents/';

  /**
   * Upload a new document
   * POST /api/documents
   */
  uploadDocument(request: UploadDocumentRequest): Observable<DocumentDto> {
    const formData = new FormData();
    formData.append('file', request.file);
    formData.append('title', request.title);
    
    if (request.description) {
      formData.append('description', request.description);
    }
    
    if (request.tags && request.tags.length > 0) {
      request.tags.forEach(tag => formData.append('tags', tag));
    }

    return this.http.post<DocumentDto>(this.baseUrl, formData)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Get a document by ID
   * GET /api/documents/{id}
   */
  getDocumentById(id: string): Observable<DocumentDto> {
    return this.http.get<DocumentDto>(`${this.baseUrl}${id}`)
      .pipe(
        timeout(10000), // 10 second timeout
        catchError(this.handleError)
      );
  }

  /**
   * Get all documents with search, filtering, and pagination
   * GET /api/documents
   */
  getDocuments(params: {
    q?: string;
    tags?: string[];
    sort?: string;
    order?: string;
    page?: number;
    pageSize?: number;
  } = {}): Observable<PagedResult<DocumentListItemDto>> {
    let httpParams = new HttpParams();
    
    if (params.q) {
      httpParams = httpParams.set('q', params.q);
    }
    
    if (params.tags && params.tags.length > 0) {
      params.tags.forEach(tag => {
        httpParams = httpParams.append('tags', tag);
      });
    }
    
    if (params.sort) {
      httpParams = httpParams.set('sort', params.sort);
    }
    
    if (params.order) {
      httpParams = httpParams.set('order', params.order);
    }
    
    if (params.page) {
      httpParams = httpParams.set('page', params.page.toString());
    }
    
    if (params.pageSize) {
      httpParams = httpParams.set('pageSize', params.pageSize.toString());
    }

    return this.http.get<PagedResult<DocumentListItemDto>>(this.baseUrl, { params: httpParams })
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Download a document file
   * GET /api/documents/{id}/download
   */
  downloadDocument(id: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}${id}/download`, {
      responseType: 'blob'
    }).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Update document metadata
   * PUT /api/documents/{id}
   */
  updateDocument(id: string, dto: UpdateDocumentDto): Observable<DocumentDto> {
    return this.http.put<DocumentDto>(`${this.baseUrl}${id}`, dto)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Replace document file
   * PUT /api/documents/{id}/file
   */
  replaceDocumentFile(id: string, request: ReplaceFileRequest): Observable<DocumentDto> {
    const formData = new FormData();
    formData.append('file', request.file);

    return this.http.put<DocumentDto>(`${this.baseUrl}${id}/file`, formData)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Delete a document
   * DELETE /api/documents/{id}
   */
  deleteDocument(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}${id}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Helper method to handle HTTP errors
   */
  private handleError(error: any): Observable<never> {
    let errorMessage = 'An error occurred';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Client Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Server Error: ${error.status} - ${error.statusText}`;
      if (error.error && error.error.message) {
        errorMessage += ` - ${error.error.message}`;
      }
    }
    
    console.error('DocumentsService Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }

  /**
   * Helper method to get file name from Content-Disposition header
   */
  getFileNameFromResponse(response: any): string {
    const contentDisposition = response.headers.get('Content-Disposition');
    if (contentDisposition) {
      const fileNameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
      if (fileNameMatch && fileNameMatch[1]) {
        return fileNameMatch[1].replace(/['"]/g, '');
      }
    }
    return 'document';
  }
}
