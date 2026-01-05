import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { NotificationService } from '../../shared/services/notification.service';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="user-container" style="color: #f6f2f2ff;">
      <header>
        <h2 style="color: #fdf6f6ff;">User Management</h2>
      </header>

      <div *ngIf="showEditForm" class="edit-user-form card">
        <h3>Edit User Role</h3>
        <form [formGroup]="userForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label>Full Name</label>
            <input type="text" formControlName="name" class="form-control" readonly>
          </div>
          
          <div class="form-group">
             <label>Email</label>
             <input type="email" formControlName="email" class="form-control" readonly>
          </div>

          <div class="form-group">
             <label>Role</label>
             <select formControlName="role" class="form-control">
               <option value="Guest">Guest</option>
               <option value="Receptionist">Receptionist</option>
               <option value="HotelManager">Hotel Manager</option>
               <option value="Admin">Admin</option>
             </select>
          </div>

          <div class="form-actions">
              <button type="submit" [disabled]="!userForm.valid" class="btn btn-success">Save Changes</button>
              <button type="button" class="btn btn-secondary" (click)="cancelEdit()">Cancel</button>
          </div>
        </form>
      </div>

      <div class="user-list card">
        <h3>All Users</h3>
        <table class="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let user of userList" style="color: #f2f4f7ff;">
              <td>{{ user.firstName }} {{ user.lastName }}</td>
              <td>{{ user.email }}</td>
              <td>
                <span [ngClass]="getBadgeClass(user.role)">
                  {{ user.role }}
                </span>
              </td>
              <td>
                <button class="btn-icon edit" (click)="startEdit(user)" title="Edit Role">✏️</button>
                <button class="btn-icon delete" (click)="deleteUser(user.id)" title="Delete User">🗑️</button>
              </td>
            </tr>
            <tr *ngIf="userList.length === 0">
              <td colspan="4" class="text-center">No users found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .user-container { padding: 20px; }
    header { margin-bottom: 20px; }
    .card { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin-bottom: 20px; }
    .form-group { margin-bottom: 15px; }
    .form-group label { display: block; margin-bottom: 5px; font-weight: bold; }
    .form-control { width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; }
    .form-control[readonly] { background-color: #e9ecef; }
    .btn { padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; margin-right: 10px; }
    .btn-primary { background: #007bff; color: white; }
    .btn-secondary { background: #6c757d; color: white; }
    .btn-success { background: #28a745; color: white; }
    .table { width: 100%; border-collapse: collapse; }
    .table th, .table td { padding: 12px; text-align: left; border-bottom: 1px solid #eee; }
    .btn-icon.delete { background: none; border: none; font-size: 1.2em; cursor: pointer; color: #dc3545; }
    .btn-icon.edit { background: none; border: none; font-size: 1.2em; cursor: pointer; color: #ffc107; margin-right: 10px; }
    
    .badge-admin { background: #343a40; color: #fff; padding: 4px 8px; border-radius: 4px; font-size: 0.85em; }
    .badge-manager { background: #e2e6ea; color: #28a745; padding: 4px 8px; border-radius: 4px; font-size: 0.85em; }
    .badge-receptionist { background: #e2e6ea; color: #17a2b8; padding: 4px 8px; border-radius: 4px; font-size: 0.85em; }
    .badge-guest { background: #f8f9fa; color: #6c757d; border: 1px solid #dee2e6; padding: 4px 8px; border-radius: 4px; font-size: 0.85em; }
  `]
})
export class UserManagementComponent implements OnInit {
  userList: any[] = [];
  showEditForm = false;
  userForm: FormGroup;
  editingUserId: number | null = null;
  editingUser: any = null;

  constructor(private http: HttpClient, private fb: FormBuilder, private notificationService: NotificationService) {
    this.userForm = this.fb.group({
      name: [''],
      email: [''],
      role: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    // Uses the new GET endpoint
    this.http.get<any[]>('/api/users').subscribe({
      next: (data) => this.userList = data,
      error: (err) => console.error('Failed to load users', err)
    });
  }

  getBadgeClass(role: string): string {
    switch (role) {
      case 'Admin': return 'badge-admin';
      case 'HotelManager': return 'badge-manager';
      case 'Receptionist': return 'badge-receptionist';
      default: return 'badge-guest';
    }
  }

  startEdit(user: any) {
    this.editingUser = user;
    this.editingUserId = user.id;
    this.userForm.patchValue({
      name: `${user.firstName} ${user.lastName}`,
      email: user.email,
      role: user.role
    });
    this.showEditForm = true;
  }

  cancelEdit() {
    this.showEditForm = false;
    this.editingUserId = null;
    this.editingUser = null;
  }

  onSubmit() {
    if (this.userForm.valid && this.editingUserId) {
      // Prepare payload, keeping existing name/email intact, mostly creating a proper DTO to satisfy backend
      // Ideally backend wants full DTO, so we must send all fields even if we only change Role
      // OR we can make a lightweight Patch endpoint. 
      // For now, re-sending existing data with new role.

      const nameParts = this.userForm.get('name')?.value.split(' ');
      const firstName = nameParts[0];
      const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : ''; // Rough reconstruction if name wasn't editable

      // Better: Use the ORIGINAL user object for detailed fields
      const payload = {
        firstName: this.editingUser.firstName,
        lastName: this.editingUser.lastName,
        email: this.editingUser.email,
        role: this.userForm.value.role
      };

      this.http.put(`/api/users/${this.editingUserId}`, payload).subscribe({
        next: () => {
          this.loadUsers();
          this.cancelEdit();
        },
        error: (err) => this.notificationService.show('Failed to update role: ' + (err.error?.message || err.message), 'error')
      });
    }
  }

  deleteUser(id: number) {
    if (confirm('Are you sure you want to delete this user? This cannot be undone.')) {
      this.http.delete(`/api/users/${id}`).subscribe({
        next: () => this.loadUsers(),
        error: (err) => console.error('Failed to delete user', err)
      });
    }
  }
}
