export interface DocumentDto {
    id: string; // Guid as string
    title: string;
    description?: string;
    documentTags: any[];
    fileNameOriginal: string;
    contentType: string;
    createdAt: string; // ISO date string
    createdBy: string;
    createdByName: string;
}

export interface DocumentListItemDto {
    id: string; // Guid as string
    title: string;
    description?: string;
    documentTags: any[];
    createdAt: string; // ISO date string
}

export interface UploadDocumentRequest {
    file: File; // Use File type for browser uploads
    title: string;
    description?: string;
    tags?: string[];
}

export interface PagedResult<T> {
    items: T[];
    page: number;
    pageSize: number;
    totalCount: number;
}

export interface ReplaceFileRequest {
    file: File;
}

export interface UpdateDocumentDto {
    title: string;
    description?: string;
    tags?: string[];
}