import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { TranslatePipe, TranslateDirective, TranslateService } from '@ngx-translate/core';
import { CoursesService } from '../../../core/services/courses.service';
import { AuthService } from '../../../core/services/auth.service';
import { UsersService } from '../../../core/services/users.service';
import { AcademicService } from '../../../core/services/academic.service';
import { Course } from '../../../core/types/courses';
import { MessageService } from 'primeng/api';

// PrimeNG
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { CheckboxModule } from 'primeng/checkbox';
import { FileUploadModule } from 'primeng/fileupload';

@Component({
  selector: 'app-courses-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    TranslatePipe, TranslateDirective,
    InputTextModule,
    ButtonModule,
    CardModule,
    TagModule,
    DialogModule,
    SelectModule,
    CheckboxModule,
    FileUploadModule
  ],
  templateUrl: './courses-list.html',
  styles: []
})
export class CoursesListComponent implements OnInit {
  public translate = inject(TranslateService);
  private coursesService = inject(CoursesService);
  private usersService = inject(UsersService);
  private academicService = inject(AcademicService);
  public authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  private messageService = inject(MessageService);

  courses: Course[] = [];
  isLoading = false;
  searchQuery = '';
  searchTimeout: any;

  // Modals & Forms
  showCourseDialog = false;
  isSubmitting = false;
  editingCourse: Course | null = null;
  courseForm: FormGroup;
  selectedImage: File | null = null;

  // Dropdown options
  departments: any[] = [];
  semesters: any[] = [];
  doctors: any[] = [];
  statusOptions = [
    { label: 'Draft', value: 'Draft' },
    { label: 'Published', value: 'Published' },
    { label: 'Archived', value: 'Archived' }
  ];

  constructor() {
    this.courseForm = this.fb.group({
      ar_name: ['', Validators.required],
      en_name: ['', Validators.required],
      course_code: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      department: [null, Validators.required],
      semester: [null, Validators.required],
      instructor: [null, Validators.required],
      status: ['Draft', Validators.required],
      is_active: [true]
    });
  }

  ngOnInit() {
    if (this.authService.user()) {
      this.fetchCourses();
      this.fetchDropdownOptions();
    }
  }

  fetchDropdownOptions() {
    this.academicService.getDepartments().subscribe(res => this.departments = res);
    this.academicService.getSemesters().subscribe(res => this.semesters = res);
    this.usersService.getDoctors(1, '').subscribe(res => this.doctors = res.results || res);
  }

  fetchCourses() {
    this.isLoading = true;
    this.coursesService.getCourses(1, this.searchQuery).subscribe({
      next: (res) => {
        this.courses = res.results || [];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Failed to fetch courses", err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  onSearch(event: any) {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.fetchCourses();
    }, 500);
  }

  canManageCourses(): boolean {
    const role = this.authService.user()?.role;
    return ['ORGANIZATION_ADMIN', 'DOCTOR', 'SALES_ADMIN'].includes(role || '');
  }

  handleCreate() {
    this.editingCourse = null;
    
    const currentUser = this.authService.user();
    let defaultInstructor = null;
    if (currentUser?.role === 'DOCTOR') {
      defaultInstructor = currentUser.id;
      this.courseForm.get('instructor')?.disable();
    } else {
      this.courseForm.get('instructor')?.enable();
    }

    this.courseForm.reset({ 
      status: 'Draft', 
      is_active: true, 
      price: 0,
      instructor: defaultInstructor
    });
    this.selectedImage = null;
    this.showCourseDialog = true;
  }

  handleEdit(course: Course) {
    this.editingCourse = course;
    
    const currentUser = this.authService.user();
    if (currentUser?.role === 'DOCTOR') {
      this.courseForm.get('instructor')?.disable();
    } else {
      this.courseForm.get('instructor')?.enable();
    }

    this.courseForm.patchValue({
      ar_name: course.ar_name,
      en_name: course.en_name,
      course_code: course.course_code,
      price: course.price,
      department: course.department?.id,
      semester: course.semester?.id,
      instructor: course.instructor?.id,
      status: course.status,
      is_active: course.is_active
    });
    this.selectedImage = null;
    this.showCourseDialog = true;
  }

  onFileSelect(event: any) {
    if (event.target.files && event.target.files.length > 0) {
      this.selectedImage = event.target.files[0];
    }
  }

  hideDialog() {
    this.showCourseDialog = false;
    this.courseForm.reset();
    this.selectedImage = null;
  }

  saveCourse() {
    if (this.courseForm.invalid) {
      this.courseForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const formData = new FormData();
    const vals = this.courseForm.getRawValue();

    formData.append('ar_name', vals.ar_name);
    formData.append('en_name', vals.en_name);
    formData.append('course_code', vals.course_code);
    formData.append('price', vals.price.toString());
    if (vals.department) formData.append('department', vals.department);
    if (vals.semester) formData.append('semester', vals.semester);
    if (vals.instructor) formData.append('instructor', vals.instructor);
    formData.append('status', vals.status);
    formData.append('is_active', vals.is_active ? 'True' : 'False');

    if (this.selectedImage) {
      formData.append('image', this.selectedImage);
    }

    if (this.editingCourse) {
      this.coursesService.updateCourse(this.editingCourse.slug, formData).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.hideDialog();
          this.fetchCourses();
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Course updated successfully' });
        },
        error: (err) => {
          console.error("Failed to update course", err);
          this.isSubmitting = false;
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update course' });
        }
      });
    } else {
      this.coursesService.createCourse(formData).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.hideDialog();
          this.fetchCourses();
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Course created successfully' });
        },
        error: (err) => {
          console.error("Failed to create course", err);
          this.isSubmitting = false;
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to create course' });
        }
      });
    }
  }

  getLocalizedField(obj: any, field: string): string {
    const lang = this.translate.currentLang() || 'en';
    return obj[`${lang}_${field}`] || obj[`en_${field}`] || obj[field];
  }
}
