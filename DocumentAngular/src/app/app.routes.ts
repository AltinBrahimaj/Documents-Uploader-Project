import { Routes } from '@angular/router';
import { AuthComponent } from './pages/auth.component';
import { HomeComponent } from './pages/home.component';
import { DocumentListComponent } from './modules/document-list/document-list.component';
import { DocumentUploadComponent } from './modules/document-upload/document-upload.component';
import { DocumentDetailComponent } from './modules/document-detail/document-detail.component';
import { authGuard } from './core/guards/auth.guard';
import { redirectGuard } from './core/guards/redirect.guard';

export const routes: Routes = [
    // Public routes
    { path: 'login', component: AuthComponent, canActivate: [redirectGuard] },
    
    // Protected routes - require authentication
    { 
        path: 'documents', 
        component: HomeComponent, 
        canActivate: [authGuard],
        children: [
            // Default redirect to list
            { path: '', redirectTo: 'list', pathMatch: 'full' },
            // List route - accessible by all authenticated users (Viewer and Uploader)
            { 
                path: 'list', 
                component: DocumentListComponent,
                canActivate: [authGuard],
                data: { allowedRoles: ['Viewer', 'Uploader'] }
            },
            // Upload route - only for uploaders
            { 
                path: 'upload', 
                component: DocumentUploadComponent,
                canActivate: [authGuard],
                data: { allowedRoles: ['Uploader'] }
            },
            // Edit route - only for uploaders
            { 
                path: 'edit/:id', 
                component: DocumentUploadComponent,
                canActivate: [authGuard],
                data: { allowedRoles: ['Uploader'] }
            },
            // Details route - accessible by all authenticated users (Viewer and Uploader)
            { 
                path: 'details/:id', 
                component: DocumentDetailComponent,
                canActivate: [authGuard],
                data: { allowedRoles: ['Viewer', 'Uploader'] }
            }
        ]
    },
    
    // Default redirect
    { 
        path: '', 
        redirectTo: '/login', 
        pathMatch: 'full' 
    },
    
    // Wildcard route
    { path: '**', redirectTo: '/login' }
];
