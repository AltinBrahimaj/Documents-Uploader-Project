import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { DocumentsService } from '../../core/services/documents.service';
import { TagsService } from '../../core/services/tags.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmationService } from '../../core/services/confirmation.service';
import { DocumentListItemDto, PagedResult } from '../../core/interface/document-dto.interface';

@Component({
  selector: 'app-document-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, DatePipe],
  templateUrl: './document-list.component.html',
  styleUrl: './document-list.component.scss'
})
export class DocumentListComponent implements OnInit, OnDestroy {
  private authService = inject(AuthService);
  private documentsService = inject(DocumentsService);
  private tagsService = inject(TagsService);
  private toastService = inject(ToastService);
  private confirmationService = inject(ConfirmationService);
  public router = inject(Router);

  // Role-based properties
  canUpload = this.authService.canUpload();
  canEdit = this.authService.canEdit();
  currentUser = this.authService.getCurrentUser();

  // Document data
  documents: DocumentListItemDto[] = [];
  loading = false;
  error: string | null = null;

  // Search and pagination
  searchQuery = '';
  searchControl = new FormControl('');
  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();
  selectedTags: string[] = [];
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;
  totalPages = 0;

  // Tags data
  availableTags: string[] = [];
  tagsLoading = false;
  showTagsDropdown = false;

  // Sort dropdown
  showSortDropdown = false;

  // Sorting
  sortField = 'createdAt';
  sortOrder: 'asc' | 'desc' = 'desc';

  ngOnInit() {
    this.loadDocuments();
    this.loadTags();
    
    // Setup debounced search
    this.searchControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(value => {
        this.searchQuery = value || '';
        this.currentPage = 1;
        this.loadDocuments();
      });
    
    // Add click outside listener to close dropdown
    document.addEventListener('click', this.onDocumentClick.bind(this));
  }

  loadDocuments() {
    this.loading = true;
    this.error = null;

    this.documentsService.getDocuments({
      q: this.searchQuery || undefined,
      tags: this.selectedTags.length > 0 ? this.selectedTags : undefined,
      sort: this.sortField,
      order: this.sortOrder,
      page: this.currentPage,
      pageSize: this.pageSize
    }).subscribe({
      next: (result: PagedResult<DocumentListItemDto>) => {
        this.documents = result.items;
        this.totalCount = result.totalCount;
        this.totalPages = Math.ceil(this.totalCount / this.pageSize);
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load documents: ' + error.message;
        this.loading = false;
        console.error('Error loading documents:', error);
      }
    });
  }

  onSearch() {
    this.currentPage = 1;
    this.loadDocuments();
  }

  onSortChange(field: string, order: 'asc' | 'desc') {
    // Only allow date sorting
    if (field === 'createdAt') {
      this.sortField = field;
      this.sortOrder = order;
      this.showSortDropdown = false;
      this.currentPage = 1;
      this.loadDocuments();
    }
  }

  toggleSortDropdown() {
    this.showSortDropdown = !this.showSortDropdown;
  }

  getSortText(): string {
    const orderText = this.sortOrder === 'asc' ? 'Oldest First' : 'Newest First';
    return `Date: ${orderText}`;
  }

  onSort(field: string) {
    // Only allow date sorting
    if (field === 'createdAt') {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
      this.loadDocuments();
    }
  }

  onPageChange(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadDocuments();
    }
  }

  viewDocument(id: string) {
    this.router.navigate(['/documents/details', id]);
  }

  editDocument(id: string) {
    if (this.canEdit) {
      this.router.navigate(['/documents/details', id], { queryParams: { mode: 'edit' } });
    }
  }

  async deleteDocument(id: string) {
    if (!this.canEdit) return;

    const confirmed = await this.confirmationService.showConfirmation({
      title: 'Are you sure?',
      text: 'You won\'t be able to revert this!',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      type: 'warning'
    });

    if (confirmed) {
      this.documentsService.deleteDocument(id).subscribe({
        next: () => {
          this.toastService.showSuccess('Document deleted successfully!');
          this.loadDocuments(); // Refresh the list
        },
        error: (error) => {
          this.toastService.showError('Failed to delete document: ' + error.message);
          console.error('Error deleting document:', error);
        }
      });
    }
  }

  downloadDocument(id: string) {
    this.documentsService.downloadDocument(id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'document';
        link.click();
        window.URL.revokeObjectURL(url);
        this.toastService.showSuccess('Document downloaded successfully!');
      },
      error: (error) => {
        this.toastService.showError('Failed to download document: ' + error.message);
        console.error('Error downloading document:', error);
      }
    });
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  getSortIcon(field: string): string {
    if (this.sortField !== field) return '↕️';
    return this.sortOrder === 'asc' ? '↑' : '↓';
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const start = Math.max(1, this.currentPage - 2);
    const end = Math.min(this.totalPages, this.currentPage + 2);
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }

  getEndIndex(): number {
    return Math.min(this.currentPage * this.pageSize, this.totalCount);
  }

  trackByDocId(index: number, doc: DocumentListItemDto): string {
    return doc.id;
  }

  // Tags methods
  loadTags() {
    this.tagsLoading = true;
    this.tagsService.getTags().subscribe({
      next: (tags) => {
        this.availableTags = tags;
        this.tagsLoading = false;
      },
      error: (error) => {
        console.error('Error loading tags:', error);
        this.tagsLoading = false;
      }
    });
  }

  toggleTagsDropdown() {
    this.showTagsDropdown = !this.showTagsDropdown;
  }

  toggleTagSelection(tag: string) {
    const index = this.selectedTags.indexOf(tag);
    if (index > -1) {
      this.selectedTags.splice(index, 1);
    } else {
      this.selectedTags.push(tag);
    }
    this.onTagsChange();
  }

  isTagSelected(tag: string): boolean {
    return this.selectedTags.includes(tag);
  }

  clearSelectedTags() {
    this.selectedTags = [];
    this.onTagsChange();
  }

  onTagsChange() {
    this.currentPage = 1;
    this.loadDocuments();
  }

  getSelectedTagsText(): string {
    if (this.selectedTags.length === 0) {
      return 'All tags';
    } else if (this.selectedTags.length === 1) {
      return this.selectedTags[0];
    } else {
      return `${this.selectedTags.length} tags selected`;
    }
  }

  onDocumentClick(event: Event) {
    const target = event.target as HTMLElement;
    const tagsDropdown = target.closest('.tags-filter-dropdown');
    const sortDropdown = target.closest('.sort-filter-dropdown');
    
    if (!tagsDropdown && this.showTagsDropdown) {
      this.showTagsDropdown = false;
    }
    
    if (!sortDropdown && this.showSortDropdown) {
      this.showSortDropdown = false;
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    document.removeEventListener('click', this.onDocumentClick.bind(this));
  }
}
