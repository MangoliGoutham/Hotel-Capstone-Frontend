import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { NotificationService } from '../../shared/services/notification.service';

@Component({
  selector: 'app-staff-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="staff-container" style="color: #f5f5f5ff;">
      <header>
        <h2 style="color: #fdf6f6ff;">Staff Management</h2>
        <button class="btn btn-primary" (click)="toggleForm()">
          {{ showForm ? 'Cancel' : 'Add New Staff' }}
        </button>
      </header>

      <div *ngIf="showForm" class="add-staff-form card">
        <h3>Add New Staff Member</h3>
        <form [formGroup]="staffForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label>Full Name</label>
            <input type="text" formControlName="name" class="form-control" placeholder="John Doe">
          </div>
          
          <div class="form-group">
             <label>Email</label>
             <input type="email" formControlName="email" class="form-control" placeholder="john@example.com">
          </div>

          <div class="form-group">
             <label>Password</label>
             <input type="password" formControlName="password" class="form-control" placeholder="******">
          </div>

          <div class="form-group">
             <label>Role</label>
             <select formControlName="role" class="form-control">
               <option value="Receptionist">Receptionist</option>
               <option value="HotelManager">Hotel Manager</option>
             </select>
          </div>

          <button type="submit" [disabled]="!staffForm.valid" class="btn btn-success">Create Staff</button>
        </form>
      </div>

      <div class="staff-list card">
        <h3>Current Staff</h3>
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
            <tr *ngFor="let user of staffList">
              <td>{{ user.firstName }} {{ user.lastName }}</td>
              <td>{{ user.email }}</td>
              <td>
                <span [class.badge-manager]="user.role === 'HotelManager'" 
                      [class.badge-receptionist]="user.role === 'Receptionist'">
                  {{ user.role }}
                </span>
              </td>
              <td>
                <button class="btn-icon edit" (click)="startEdit(user)" title="Edit">✏️</button>
                <button class="btn-icon delete" (click)="deleteStaff(user.id)" title="Delete">🗑️</button>
              </td>
            </tr>
            <tr *ngIf="staffList.length === 0">
              <td colspan="4" class="text-center">No staff found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .staff-container { padding: 20px; }
    header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .card { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin-bottom: 20px; }
    .form-group { margin-bottom: 15px; }
    .form-group label { display: block; margin-bottom: 5px; font-weight: bold; }
    .form-control { width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; }
    .btn { padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; }
    .btn-primary { background: #007bff; color: white; }
    .btn-success { background: #28a745; color: white; }
    .table { width: 100%; border-collapse: collapse; }
    .table th, .table td { padding: 12px; text-align: left; border-bottom: 1px solid #eee; }
    .badge-manager { background: #e2e6ea; color: #28a745; padding: 4px 8px; border-radius: 4px; font-size: 0.85em; }
    .badge-receptionist { background: #e2e6ea; color: #17a2b8; padding: 4px 8px; border-radius: 4px; font-size: 0.85em; }
    .btn-icon.delete { background: none; border: none; font-size: 1.2em; cursor: pointer; color: #dc3545; }
    .btn-icon.edit { background: none; border: none; font-size: 1.2em; cursor: pointer; color: #ffc107; margin-right: 10px; }
  `]
})
export class StaffManagementComponent implements OnInit {
  staffList: any[] = [];
  showForm = false;
  staffForm: FormGroup;
  editingUserId: number | null = null;

  constructor(private http: HttpClient, private fb: FormBuilder, private notificationService: NotificationService) {
    this.staffForm = this.fb.group({
      name: ['', Validators.required], // Will need to split into first/last in backend or updated dto
      email: ['', [Validators.required, Validators.email]],
      password: [''], // Removed required validator from default, will handle manually
      role: ['Receptionist', Validators.required]
    });
  }

  ngOnInit() {
    this.loadStaff();
  }

  toggleForm() {
    this.showForm = !this.showForm;
    if (this.showForm) {
      if (this.editingUserId) {
        // Form is already populated if we clicked Edit
      } else {
        this.staffForm.reset({ role: 'Receptionist' });
        this.editingUserId = null;
      }
    }
  }

  loadStaff() {
    // Requires UsersController.GetStaff
    this.http.get<any[]>('/api/users/staff').subscribe({
      next: (data) => this.staffList = data,
      error: (err) => console.error('Failed to load staff', err)
    });
  }

  startEdit(user: any) {
    this.editingUserId = user.id;
    this.staffForm.patchValue({
      name: `${user.firstName} ${user.lastName}`,
      email: user.email,
      password: '', // Password optional on edit, but typically left blank in UI. Here we might need a separate Logic if password is not to be changed.
      // For simplicity, we are keeping the required validator if we want to force reset, OR we remove it for edit. 
      // To keep it simple: We will allow re-setting password.
      role: user.role
    });
    this.showForm = true;
  }

  onSubmit() {
    if (this.staffForm.valid) {
      const formVal = this.staffForm.value;
      const nameParts = formVal.name.split(' ');
      const firstName = nameParts[0];
      const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

      const payload = {
        firstName,
        lastName,
        email: formVal.email,
        role: formVal.role,
        ...(formVal.password ? { password: formVal.password } : {}) // Only include password if provided
      };

      if (this.editingUserId) {
        // Update existing user
        this.http.put(`/api/users/${this.editingUserId}`, payload).subscribe({
          next: () => {
            this.loadStaff();
            this.showForm = false;
            this.editingUserId = null;
            this.staffForm.reset({ role: 'Receptionist' });
          },
          error: (err) => this.notificationService.show('Failed to update user: ' + (err.error?.message || err.message), 'error')
        });
      } else {
        // Create new user (requires password)
        if (!formVal.password) {
          this.notificationService.show('Password is required for new users', 'error');
          return;
        }
        this.http.post('/api/auth/register', { ...payload, password: formVal.password }).subscribe({
          next: () => {
            this.loadStaff();
            this.showForm = false;
            this.staffForm.reset({ role: 'Receptionist' });
          },
          error: (err) => this.notificationService.show('Failed to create user: ' + (err.error?.message || err.message), 'error')
        });
      }
    }
  }

  deleteStaff(id: number) {
    if (confirm('Are you sure you want to delete this staff member?')) {
      this.http.delete(`/api/users/${id}`).subscribe({
        next: () => this.loadStaff(),
        error: (err) => console.error('Failed to delete staff', err)
      });
    }
  }
}
