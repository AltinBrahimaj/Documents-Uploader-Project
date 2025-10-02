# Authentication System Guide

This Angular application includes a complete authentication system with role-based access control.

## Features

- **Login Form**: Beautiful, responsive login form with validation
- **Role-Based Access Control**: Two roles - `uploader` and `viewer`
- **Route Protection**: Guards to protect routes based on authentication and roles
- **User Management**: User data persistence in localStorage
- **Responsive Design**: Mobile-friendly interface

## User Roles

### Uploader Role
- Can view documents
- Can upload new documents
- Can edit existing documents
- Can delete documents
- Access to upload page

### Viewer Role
- Can view documents
- Cannot upload documents
- Cannot edit documents
- Cannot delete documents
- Redirected to view-only pages

## Demo Credentials

For testing purposes, use these credentials:

**Uploader Account:**
- Username: `uploader`
- Password: `password123`

**Viewer Account:**
- Username: `viewer`
- Password: `password123`

## File Structure

```
src/app/
├── core/
│   ├── guards/
│   │   ├── auth.guard.ts          # Authentication guard
│   │   └── role.guard.ts          # Role-based guards
│   ├── interface/
│   │   └── login-dto.interface.ts # User and login interfaces
│   └── services/
│       ├── auth.service.ts        # Authentication service
│       └── role.service.ts        # Role management service
├── pages/
│   ├── auth.component.ts          # Login component
│   ├── auth-page.component.html   # Login template
│   ├── auth-page.component.scss   # Login styles
│   ├── header.component.ts        # Header component
│   ├── header-page.component.html # Header template
│   └── header-page.component.scss # Header styles
└── modules/
    ├── document-list/             # Document listing (both roles)
    └── document-upload/           # Document upload (uploader only)
```

## How It Works

### 1. Authentication Flow
1. User enters credentials on login page
2. Credentials are sent to backend API
3. On success, user data and token are stored in localStorage
4. User is redirected based on their role

### 2. Route Protection
- `authGuard`: Checks if user is authenticated
- `uploaderGuard`: Checks if user has uploader role
- `viewerGuard`: Checks if user has viewer role
- `anyRoleGuard`: Checks if user has any valid role

### 3. Role-Based UI
- Navigation menu shows/hides based on user role
- Action buttons are conditionally displayed
- Access denied messages for unauthorized actions

## API Integration

The system expects a backend API with the following endpoints:

### Login Endpoint
```
POST /api/login
Content-Type: application/json

{
  "username": "string",
  "password": "string"
}

Response:
{
  "token": "string",
  "user": {
    "id": "string",
    "username": "string",
    "role": "uploader" | "viewer"
  }
}
```

### Logout Endpoint
```
POST /api/logout
Authorization: Bearer <token>

Response: 200 OK
```

## Usage Examples

### Checking User Role in Component
```typescript
import { RoleService } from '../core/services/role.service';

constructor(private roleService: RoleService) {}

// Check if user can upload
canUpload = this.roleService.canUpload();

// Check if user can edit
canEdit = this.roleService.canEdit();

// Get current user role
currentRole = this.roleService.getCurrentRole();
```

### Using Guards in Routes
```typescript
// Protect route for authenticated users only
{ path: 'documents', component: DocumentsComponent, canActivate: [authGuard] }

// Protect route for uploaders only
{ path: 'upload', component: UploadComponent, canActivate: [uploaderGuard] }

// Protect route for any authenticated user
{ path: 'list', component: ListComponent, canActivate: [anyRoleGuard] }
```

### Template Usage
```html
<!-- Show upload button only for uploaders -->
<button *ngIf="canUpload" (click)="upload()">Upload</button>

<!-- Show edit button only for uploaders -->
<button *ngIf="canEdit" (click)="edit()">Edit</button>

<!-- Display user role -->
<span>Role: {{ currentRole }}</span>
```

## Security Notes

- Tokens are stored in localStorage (consider using httpOnly cookies for production)
- All API calls should include the Authorization header
- Role checks are performed both client-side and server-side
- Sensitive operations should always be validated on the backend

## Customization

### Adding New Roles
1. Update the `User` interface in `login-dto.interface.ts`
2. Add role checks to `RoleService`
3. Create new role guards in `role.guard.ts`
4. Update route configurations

### Styling
- Login form: `src/app/pages/auth-page.component.scss`
- Header: `src/app/pages/header-page.component.scss`
- Document components: `src/app/modules/*/component.scss`

## Troubleshooting

### Common Issues
1. **Login not working**: Check API endpoint configuration in `environment.ts`
2. **Role not recognized**: Verify backend returns correct role format
3. **Routes not protected**: Ensure guards are properly imported and configured
4. **UI not updating**: Check if components are subscribed to user state changes

### Debug Mode
Enable debug logging by adding console.log statements in the auth service methods.
