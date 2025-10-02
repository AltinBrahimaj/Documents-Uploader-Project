/**
 * File Types Configuration
 * Centralized configuration for allowed file types in the application
 */

export interface FileTypeConfig {
  mimeType: string;
  extension: string;
  displayName: string;
  icon: string;
}

export const ALLOWED_FILE_TYPES: FileTypeConfig[] = [
  {
    mimeType: 'application/pdf',
    extension: '.pdf',
    displayName: 'PDF',
    icon: '📄'
  },
  {
    mimeType: 'application/msword',
    extension: '.doc',
    displayName: 'DOC',
    icon: '📝'
  },
  {
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    extension: '.docx',
    displayName: 'DOCX',
    icon: '📝'
  },
  {
    mimeType: 'application/vnd.ms-excel',
    extension: '.xls',
    displayName: 'XLS',
    icon: '📊'
  },
  {
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    extension: '.xlsx',
    displayName: 'XLSX',
    icon: '📊'
  },
  {
    mimeType: 'image/jpeg',
    extension: '.jpg',
    displayName: 'JPG',
    icon: '🖼️'
  },
  {
    mimeType: 'image/png',
    extension: '.png',
    displayName: 'PNG',
    icon: '🖼️'
  },
  {
    mimeType: 'application/zip',
    extension: '.zip',
    displayName: 'ZIP',
    icon: '📦'
  }
];

export class FileTypeHelper {
  static getAllowedMimeTypes(): string[] {
    return ALLOWED_FILE_TYPES.map(type => type.mimeType);
  }

  static getAllowedExtensions(): string[] {
    return ALLOWED_FILE_TYPES.map(type => type.extension);
  }

  static getDisplayNames(): string[] {
    return ALLOWED_FILE_TYPES.map(type => type.displayName);
  }

  static getAcceptAttribute(): string {
    return ALLOWED_FILE_TYPES.map(type => type.extension).join(',');
  }

  static getSupportedTypesText(): string {
    return ALLOWED_FILE_TYPES.map(type => type.displayName).join(', ');
  }

  static isValidFileType(file: File): boolean {
    return this.getAllowedMimeTypes().includes(file.type);
  }

  static getFileIcon(mimeType: string): string {
    const fileType = ALLOWED_FILE_TYPES.find(type => type.mimeType === mimeType);
    if (fileType) {
      return fileType.icon;
    }
    
    // Fallback logic for similar types
    if (mimeType.startsWith('image/')) return '🖼️';
    if (mimeType.includes('word')) return '📝';
    if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) return '📊';
    if (mimeType.includes('zip')) return '📦';
    
    return '📄'; // Default icon
  }

  static getValidationErrorMessage(): string {
    return `Invalid file type. Please select a ${this.getSupportedTypesText()} file.`;
  }
}
