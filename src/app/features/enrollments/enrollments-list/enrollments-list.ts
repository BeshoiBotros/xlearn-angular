import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslatePipe, TranslateDirective, TranslateService } from '@ngx-translate/core';
import { CoursesService } from '../../../core/services/courses.service';
import { EnrollmentsService } from '../../../core/services/enrollments.service';
import { UsersService } from '../../../core/services/users.service';
import { AuthService } from '../../../core/services/auth.service';
import { Course } from '../../../core/types/courses';
import { Enrollment, EnrollmentStatus } from '../../../core/types/enrollments';
import { AuthUser } from '../../../core/types/users';
import { MessageService } from 'primeng/api';

// PrimeNG
import { TableModule } from 'primeng/table';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ProgressBarModule } from 'primeng/progressbar';
import { DialogModule } from 'primeng/dialog';
import { MultiSelectModule } from 'primeng/multiselect';

@Component({
  selector: 'app-enrollments-list',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    ReactiveFormsModule,
    TranslatePipe, TranslateDirective,
    TableModule,
    SelectModule,
    InputTextModule,
    ButtonModule,
    TagModule,
    ProgressBarModule,
    DialogModule,
    MultiSelectModule
  ],
  templateUrl: './enrollments-list.html',
  styles: []
})
export class EnrollmentsListComponent implements OnInit {
  public translate = inject(TranslateService);
  private coursesService = inject(CoursesService);
  private enrollmentsService = inject(EnrollmentsService);
  private usersService = inject(UsersService);
  public authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);

  courses: Course[] = [];
  selectedCourseSlug = 'all';
  
  enrollments: Enrollment[] = [];
  isLoading = true;
  searchQuery = '';

  // Form & Modal
  showEnrollDialog = false;
  isSubmitting = false;
  enrollForm: FormGroup;
  students: AuthUser[] = [];

  constructor() {
    this.enrollForm = this.fb.group({
      studentIds: [[], Validators.required],
      courseIds: [[], Validators.required]
    });
  }

  ngOnInit() {
    if (this.authService.user()) {
      this.fetchCourses();
      this.fetchEnrollments();
      this.fetchStudents();
    }
  }

  fetchCourses() {
    this.coursesService.getCourses(1).subscribe({
      next: (res) => {
        this.courses = res.results || res;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Failed to fetch courses", err);
        this.cdr.detectChanges();
      }
    });
  }

  fetchStudents() {
    this.usersService.getStudents(1, '').subscribe({
      next: (res) => {
        this.students = res.results || res;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Failed to fetch students", err);
      }
    });
  }

  fetchEnrollments(courseSlug?: string) {
    this.isLoading = true;
    const slug = courseSlug !== 'all' ? courseSlug : undefined;
    this.enrollmentsService.getEnrollments(1, slug).subscribe({
      next: (res) => {
        this.enrollments = res.results || res;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Failed to fetch enrollments", err);
        this.enrollments = [];
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  onCourseChange(event: any) {
    this.selectedCourseSlug = event.value;
    this.fetchEnrollments(this.selectedCourseSlug);
  }

  refresh() {
    this.fetchEnrollments(this.selectedCourseSlug);
  }

  canManage(): boolean {
    const role = this.authService.user()?.role;
    return ['ORGANIZATION_ADMIN', 'DOCTOR', 'ASSISTANT', 'SALES_ADMIN', 'SALESMAN'].includes(role || '');
  }

  handleEnroll() {
    this.enrollForm.reset({ studentIds: [], courseIds: [] });
    this.showEnrollDialog = true;
  }

  hideDialog() {
    this.showEnrollDialog = false;
    this.enrollForm.reset();
  }

  private messageService = inject(MessageService);

  saveEnrollment() {
    if (this.enrollForm.invalid) {
      this.enrollForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const vals = this.enrollForm.value;

    this.enrollmentsService.createEnrollments(vals.studentIds, vals.courseIds).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.hideDialog();
        this.refresh();
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Enrollment created successfully' });
      },
      error: (err) => {
        console.error("Failed to create enrollment", err);
        this.isSubmitting = false;
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to create enrollment' });
        this.cdr.detectChanges();
      }
    });
  }

  getStatusConfig(status: EnrollmentStatus): { label: string, severity: string, cssClass: string } {
    switch(status) {
      case 'active': return { label: 'enrollments.status.active', severity: 'info', cssClass: 'bg-blue-500/10 text-blue-600 border border-blue-500/20' };
      case 'completed': return { label: 'enrollments.status.completed', severity: 'success', cssClass: 'bg-green-500/10 text-green-600 border border-green-500/20' };
      case 'dropped': return { label: 'enrollments.status.dropped', severity: 'danger', cssClass: 'bg-red-500/10 text-red-600 border border-red-500/20' };
      default: return { label: status, severity: 'secondary', cssClass: '' };
    }
  }

  getLocalizedField(obj: any, field: string): string {
    if (!obj) return '';
    const lang = this.translate.currentLang() || 'en';
    return obj[`${lang}_${field}`] || obj[`en_${field}`] || obj[field];
  }
}
