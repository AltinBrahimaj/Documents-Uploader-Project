import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { DocumentsService } from '../../core/services/documents.service';
import { TagsService } from '../../core/services/tags.service';
import { ToastService } from '../../core/services/toast.service';
import { UploadDocumentRequest } from '../../core/interface/document-dto.interface';

@Component({
  selector: 'app-document-upload',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './document-upload.component.html',
  styleUrl: './document-upload.component.scss'
})
export class DocumentUploadComponent implements OnInit {
  private authService = inject(AuthService);
  private documentsService = inject(DocumentsService);
  private tagsService = inject(TagsService);
  private toastService = inject(ToastService);
  public router = inject(Router);

  // Role-based properties
  canUpload = this.authService.canUpload();
  currentUser = this.authService.getCurrentUser();

  // Upload form data
  selectedFile: File | null = null;
  title = '';
  description = '';
  tags: string[] = [];

  // Tags dropdown properties
  availableTags: string[] = [];
  filteredTags: string[] = [];
  isDropdownOpen = false;
  tagSearchTerm = '';
  isLoadingTags = false;

  // Upload state
  isUploading = false;
  uploadProgress = 0;
  error: string | null = null;
  success = false;

  ngOnInit() {
    this.loadAvailableTags();
  }

  loadAvailableTags() {
    this.isLoadingTags = true;
    this.tagsService.getTags().subscribe({
      next: (tags) => {
        this.availableTags = tags;
        this.filteredTags = [...tags];
        this.isLoadingTags = false;
      },
      error: (error) => {
        console.error('Error loading tags:', error);
        this.isLoadingTags = false;
        // Fallback to some default tags if API fails
        this.availableTags = ['Documents', 'Reports', 'Presentations', 'Spreadsheets', 'Images', 'Archive'];
        this.filteredTags = [...this.availableTags];
      }
    });
  }

  onFileSelected(event: any) {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      
      // Validate file type
      if (!this.isValidFileType(file)) {
        this.error = 'Invalid file type. Please select a PDF, DOC, DOCX, XLS, XLSX, JPG, PNG, or ZIP file.';
        return;
      }
      
      // Validate file size (25MB limit)
      if (!this.isValidFileSize(file)) {
        this.error = `File size exceeds the 25MB limit. Your file is ${this.formatFileSize(file.size)}. Please select a smaller file.`;
        return;
      }
      
      this.selectedFile = file;
      this.error = null; // Clear any previous errors
      
      // Auto-generate title from filename if not set
      if (!this.title) {
        this.title = this.selectedFile?.name.replace(/\.[^/.]+$/, "") || ""; // Remove extension
      }
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      const file = files[0];
      
      // Validate file type
      if (!this.isValidFileType(file)) {
        this.error = 'Invalid file type. Please select a PDF, DOC, DOCX, XLS, XLSX, JPG, PNG, or ZIP file.';
        return;
      }
      
      // Validate file size (25MB limit)
      if (!this.isValidFileSize(file)) {
        this.error = `File size exceeds the 25MB limit. Your file is ${this.formatFileSize(file.size)}. Please select a smaller file.`;
        return;
      }
      
      this.selectedFile = file;
      this.error = null; // Clear any previous errors
      
      // Auto-generate title from filename if not set
      if (!this.title) {
        this.title = this.selectedFile.name.replace(/\.[^/.]+$/, "");
      }
    }
  }

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
    if (this.isDropdownOpen) {
      this.filterTags();
    }
  }

  closeDropdown() {
    this.isDropdownOpen = false;
    this.tagSearchTerm = '';
    this.filteredTags = [...this.availableTags];
  }

  onTagSearch() {
    this.filterTags();
  }

  onTagSearchKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.createNewTag();
    }
  }

  createNewTag() {
    const newTag = this.tagSearchTerm.trim();
    if (newTag && !this.availableTags.includes(newTag) && !this.tags.includes(newTag)) {
      // Add to available tags for future use
      this.availableTags.push(newTag);
      // Automatically select the new tag
      this.tags.push(newTag);
      // Clear search and refresh filtered tags
      this.tagSearchTerm = '';
      this.filterTags();
    } else if (newTag && this.availableTags.includes(newTag) && !this.tags.includes(newTag)) {
      // Tag exists but not selected - select it
      this.tags.push(newTag);
      this.tagSearchTerm = '';
      this.filterTags();
    } else if (newTag && this.tags.includes(newTag)) {
      // Tag is already selected - just clear search
      this.tagSearchTerm = '';
      this.filterTags();
    }
  }

  filterTags() {
    if (this.tagSearchTerm.trim()) {
      this.filteredTags = this.availableTags.filter(tag =>
        tag.toLowerCase().includes(this.tagSearchTerm.toLowerCase())
      );
    } else {
      this.filteredTags = [...this.availableTags];
    }
  }

  toggleTag(tag: string) {
    const index = this.tags.indexOf(tag);
    if (index > -1) {
      this.tags.splice(index, 1);
    } else {
      this.tags.push(tag);
    }
    this.filterTags();
  }

  removeTag(index: number) {
    this.tags.splice(index, 1);
    this.filterTags();
  }

  isTagSelected(tag: string): boolean {
    return this.tags.includes(tag);
  }

  uploadDocument() {
    if (!this.selectedFile || !this.title.trim() || !this.canUpload) {
      this.error = 'Please select a file and enter a title.';
      return;
    }

    this.isUploading = true;
    this.error = null;
    this.success = false;

    const request: UploadDocumentRequest = {
      file: this.selectedFile,
      title: this.title.trim(),
      description: this.description.trim() || undefined,
      tags: this.tags.length > 0 ? this.tags : undefined
    };

    this.documentsService.uploadDocument(request).subscribe({
      next: (document) => {
        this.isUploading = false;
        this.success = true;
        this.toastService.showSuccess(`Document "${document.title}" uploaded successfully!`);
        console.log('Document uploaded successfully:', document);
        
        // Reset form after successful upload
        setTimeout(() => {
          this.resetForm();
          this.router.navigate(['/documents/list']);
        }, 2000);
      },
      error: (error) => {
        this.isUploading = false;
        this.error = 'Upload failed: ' + error.message;
        this.toastService.showError('Failed to upload document: ' + error.message);
        console.error('Upload error:', error);
      }
    });
  }

  resetForm() {
    this.selectedFile = null;
    this.title = '';
    this.description = '';
    this.tags = [];
    this.error = null;
    this.success = false;
    
    // Reset dropdown state
    this.isDropdownOpen = false;
    this.tagSearchTerm = '';
    this.filteredTags = [...this.availableTags];
    
    // Reset file input
    const fileInput = document.getElementById('fileInput') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  cancelUpload() {
    this.resetForm();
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

  isValidFileSize(file: File): boolean {
    const maxSizeInBytes = 25 * 1024 * 1024; // 25MB in bytes
    return file.size <= maxSizeInBytes;
  }

  getFileIcon(file: File): string {
    if (file.type.startsWith('image/')) return '🖼️';
    if (file.type === 'application/pdf') return '📄';
    if (file.type.includes('word')) return '📝';
    if (file.type.includes('excel') || file.type.includes('spreadsheet')) return '📊';
    if (file.type === 'application/zip') return '📦';
    return '📄';
  }
}
