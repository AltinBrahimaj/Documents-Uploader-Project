import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DocumentsService } from '../../core/services/documents.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmationService } from '../../core/services/confirmation.service';
import { DocumentDto, UpdateDocumentDto, ReplaceFileRequest } from '../../core/interface/document-dto.interface';

@Component({
  selector: 'app-document-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './document-detail.component.html',
  styleUrl: './document-detail.component.scss'
})
export class DocumentDetailComponent implements OnInit {
  private documentsService = inject(DocumentsService);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private confirmationService = inject(ConfirmationService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  // Role-based properties
  canEdit = this.authService.canEdit();
  currentUser = this.authService.getCurrentUser();

  // Document data
  document: DocumentDto | null = null;
  documentId: string | null = null;
  loading = false;
  error: string | null = null;

  // Edit mode
  isEditMode = false;
  editForm: UpdateDocumentDto = {
    title: '',
    description: '',
    tags: []
  };

  // File replacement
  selectedFile: File | null = null;
  isReplacingFile = false;

  // Tags management
  newTag = '';

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.documentId = params['id'];
      if (this.documentId) {
        this.loadDocument();
      }
    });

    this.route.queryParams.subscribe(params => {
      if (params['mode'] === 'edit' && this.canEdit) {
        this.isEditMode = true;
      }
    });
  }

  loadDocument() {
    if (!this.documentId) return;

    this.loading = true;
    this.error = null;

    this.documentsService.getDocumentById(this.documentId).subscribe({
      next: (document) => {
        this.document = document;
        this.initializeEditForm();
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load document: ' + error.message;
        this.loading = false;
        console.error('Error loading document:', error);
      }
    });
  }

  initializeEditForm() {
    if (this.document) {
      // Extract tag names from documentTags structure
      const tagNames = Array.isArray(this.document.documentTags) 
        ? this.document.documentTags.map(docTag => docTag?.tag?.name || docTag).filter(Boolean)
        : [];
      
      this.editForm = {
        title: this.document.fileNameOriginal || this.document.title,
        description: this.document.description || '',
        tags: tagNames
      };
    }
  }

  toggleEditMode() {
    if (!this.canEdit) return;
    
    this.isEditMode = !this.isEditMode;
    if (this.isEditMode) {
      this.initializeEditForm();
    }
  }

  saveDocument() {
    if (!this.documentId || !this.canEdit) return;

    this.loading = true;
    this.error = null;

    this.documentsService.updateDocument(this.documentId, this.editForm).subscribe({
      next: (updatedDocument) => {
        this.toastService.showSuccess('Document updated successfully!');
        // this.document = updatedDocument;
        // this.isEditMode = false;
        // this.loading = false;
        this.router.navigate(['/documents/list']);
      },
      error: (error) => {
        this.error = 'Failed to update document: ' + error.message;
        this.toastService.showError('Failed to update document: ' + error.message);
        this.loading = false;
        console.error('Error updating document:', error);
      }
    });
  }

  cancelEdit() {
    this.isEditMode = false;
    this.initializeEditForm();
  }

  // Tags management  
  addTag() {
    if (this.newTag.trim()) {
      if (!this.editForm.tags) {
        this.editForm.tags = [];
      }
      
      // Check if tag already exists
      const tagExists = this.editForm.tags.some(tag => 
        tag.toLowerCase() === this.newTag.trim().toLowerCase()
      );
      
      if (!tagExists) {
        this.editForm.tags.push(this.newTag.trim());
        this.newTag = '';
      }
    }
  }

  removeTag(index: number) {
    if (this.editForm.tags && index >= 0 && index < this.editForm.tags.length) {
      this.editForm.tags.splice(index, 1);
    }
  }

  // File replacement
  onFileSelected(event: any) {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      
      // Validate file type
      if (!this.isValidFileType(file)) {
        this.error = 'Invalid file type. Please select a PDF, DOC, DOCX, XLS, XLSX, JPG, PNG, or ZIP file.';
        return;
      }
      
      this.selectedFile = file;
      this.error = null; // Clear any previous errors
    }
  }

  replaceFile() {
    if (!this.selectedFile || !this.documentId || !this.canEdit) return;

    this.isReplacingFile = true;
    this.error = null;

    const request: ReplaceFileRequest = {
      file: this.selectedFile
    };

    this.documentsService.replaceDocumentFile(this.documentId, request).subscribe({
      next: (updatedDocument) => {
        this.document = updatedDocument;
        this.selectedFile = null;
        this.isReplacingFile = false;
        this.toastService.showSuccess('Document file replaced successfully!');
        // Reset file input
        this.router.navigate(['/documents/list']);
        const fileInput = document.getElementById('fileInput') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
      },
      error: (error) => {
        this.error = 'Failed to replace file: ' + error.message;
        this.toastService.showError('Failed to replace file: ' + error.message);
        this.isReplacingFile = false;
        console.error('Error replacing file:', error);
      }
    });
  }

  downloadDocument() {
    if (!this.documentId) return;

    this.documentsService.downloadDocument(this.documentId).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = this.document?.fileNameOriginal || 'document';
        link.click();
        window.URL.revokeObjectURL(url);
        this.toastService.showSuccess('Document downloaded successfully!');
      },
      error: (error) => {
        this.error = 'Failed to download document: ' + error.message;
        this.toastService.showError('Failed to download document: ' + error.message);
        console.error('Error downloading document:', error);
      }
    });
  }

  async deleteDocument() {
    if (!this.documentId || !this.canEdit) return;

    const confirmed = await this.confirmationService.showConfirmation({
      title: 'Are you sure?',
      text: 'This action cannot be undone!',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      type: 'warning'
    });

    if (confirmed) {
      this.documentsService.deleteDocument(this.documentId).subscribe({
        next: () => {
          this.toastService.showSuccess('Document deleted successfully!');
          this.router.navigate(['/documents/list']);
        },
        error: (error) => {
          this.error = 'Failed to delete document: ' + error.message;
          this.toastService.showError('Failed to delete document: ' + error.message);
          console.error('Error deleting document:', error);
        }
      });
    }
  }

  goBack() {
    this.router.navigate(['/documents/list']);
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleString();
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  isValidFileType(file: File): boolean {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/jpeg',
      'image/png',
      'application/zip'
    ];
    return allowedTypes.includes(file.type);
  }

  getFileIcon(contentType: string): string {
    if (contentType.startsWith('image/')) return '🖼️';
    if (contentType === 'application/pdf') return '📄';
    if (contentType.includes('word')) return '📝';
    if (contentType.includes('excel') || contentType.includes('spreadsheet')) return '📊';
    if (contentType === 'application/zip') return '📦';
    return '📄';
  }
}
