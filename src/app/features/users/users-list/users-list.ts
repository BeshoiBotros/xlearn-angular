import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslatePipe, TranslateDirective, TranslateService } from '@ngx-translate/core';
import { UsersService, UserTypeQuery } from '../../../core/services/users.service';
import { AuthService } from '../../../core/services/auth.service';
import { AuthUser, PaginatedResponse } from '../../../core/types/users';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';

// PrimeNG
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { CheckboxModule } from 'primeng/checkbox';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    ReactiveFormsModule,
    TranslatePipe, TranslateDirective,
    TableModule,
    TabsModule,
    InputTextModule,
    ButtonModule,
    TagModule,
    DialogModule,
    CheckboxModule
  ],
  templateUrl: './users-list.html',
  styles: []
})
export class UsersListComponent implements OnInit {
  public translate = inject(TranslateService);
  private usersService = inject(UsersService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);

  activeTab: UserTypeQuery = 'student';
  tabIndex = 0;
  
  users: AuthUser[] = [];
  totalRecords = 0;
  isLoading = false;
  searchQuery = '';
  searchTimeout: any;

  // Modals & Forms
  showUserDialog = false;
  isSubmitting = false;
  editingUser: AuthUser | null = null;
  userForm: FormGroup;

  // We can map tabIndex to user type
  tabTypes: UserTypeQuery[] = ['student', 'doctor', 'assistant', 'salesman', 'sales_admin', 'organization_admin'];

  constructor() {
    this.userForm = this.fb.group({
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      full_name: [''],
      phone_number: [''],
      national_id: [''],
      password: [''],
      is_active: [true]
    });
  }

  ngOnInit() {
    const role = this.authService.user()?.role;
    if (role !== 'ORGANIZATION_ADMIN') {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.fetchUsers();
  }

  onTabChange(event: any) {
    this.tabIndex = event.index;
    this.activeTab = this.tabTypes[this.tabIndex];
    this.fetchUsers();
  }

  onSearch(event: any) {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.fetchUsers();
    }, 500);
  }

  fetchUsers(page: number = 1) {
    this.isLoading = true;
    let request$;

    switch(this.activeTab) {
        case 'student': request$ = this.usersService.getStudents(page, this.searchQuery); break;
        case 'doctor': request$ = this.usersService.getDoctors(page, this.searchQuery); break;
        case 'assistant': request$ = this.usersService.getAssistants(page, this.searchQuery); break;
        case 'salesman': request$ = this.usersService.getSales(page, this.searchQuery); break;
        case 'sales_admin': request$ = this.usersService.getSalesAdmins(page, this.searchQuery); break;
        case 'organization_admin': request$ = this.usersService.getOrganizationAdmins(page, this.searchQuery); break;
    }

    if (request$) {
      request$.subscribe({
        next: (res: PaginatedResponse<AuthUser>) => {
          this.users = res.results;
          this.totalRecords = res.count;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error("Failed to fetch users", err);
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });
    }
  }

  handleToggleActive(user: AuthUser) {
    const message = user.is_active ? this.translate.instant('users.toggle_active') : this.translate.instant('users.toggle_inactive');
    if (confirm(message)) {
      this.usersService.toggleActiveStatus(user.id).subscribe({
        next: () => {
          this.fetchUsers();
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'User status updated' });
        },
        error: (err) => {
          console.error("Toggle failed", err);
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to change user status' });
        }
      });
    }
  }

  handleCreate() {
    this.editingUser = null;
    this.userForm.reset({ is_active: true });
    this.userForm.get('password')?.setValidators([Validators.required, Validators.minLength(8)]);
    this.userForm.get('password')?.updateValueAndValidity();
    this.showUserDialog = true;
  }

  handleEdit(user: AuthUser) {
    this.editingUser = user;
    this.userForm.patchValue({
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      phone_number: user.phone_number,
      national_id: user.national_id,
      password: '', // Blank unless they want to change it
      is_active: user.is_active
    });
    this.userForm.get('password')?.clearValidators();
    this.userForm.get('password')?.updateValueAndValidity();
    this.showUserDialog = true;
  }

  hideDialog() {
    this.showUserDialog = false;
    this.userForm.reset();
  }

  saveUser() {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const vals = this.userForm.value;
    
    // Remove password if empty (for edit)
    if (!vals.password) {
      delete vals.password;
    }

    if (this.editingUser) {
      this.usersService.updateUser(this.editingUser.id, vals).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.hideDialog();
          this.fetchUsers();
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'User updated successfully' });
        },
        error: (err) => {
          console.error("Failed to update user", err);
          this.isSubmitting = false;
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update user' });
        }
      });
    } else {
      this.usersService.createUser(this.activeTab, vals).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.hideDialog();
          this.fetchUsers();
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'User created successfully' });
        },
        error: (err) => {
          console.error("Failed to create user", err);
          this.isSubmitting = false;
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to create user' });
        }
      });
    }
  }
}
