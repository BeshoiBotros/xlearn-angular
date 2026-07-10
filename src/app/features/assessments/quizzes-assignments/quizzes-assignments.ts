import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslatePipe, TranslateDirective, TranslateService } from '@ngx-translate/core';
import { CoursesService } from '../../../core/services/courses.service';
import { AssessmentsService } from '../../../core/services/assessments.service';
import { AuthService } from '../../../core/services/auth.service';
import { Course } from '../../../core/types/courses';
import { Quiz, Assignment } from '../../../core/types/assessments';
import { MessageService } from 'primeng/api';

// PrimeNG
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TabsModule } from 'primeng/tabs';
import { TextareaModule } from 'primeng/textarea';

@Component({
  selector: 'app-quizzes-assignments',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    FormsModule,
    ReactiveFormsModule,
    TranslatePipe, TranslateDirective,
    ButtonModule,
    SelectModule,
    TagModule,
    DialogModule,
    InputTextModule,
    TabsModule,
    TextareaModule
  ],
  templateUrl: './quizzes-assignments.html',
  styles: []
})
export class QuizzesAssignmentsComponent implements OnInit {
  public translate = inject(TranslateService);
  private coursesService = inject(CoursesService);
  private assessmentService = inject(AssessmentsService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);

  courses: Course[] = [];
  selectedCourseSlug = '';
  
  quizzes: Quiz[] = [];
  assignments: Assignment[] = [];
  isLoading = true;
  isLoadingAssignments = true;

  activeTab = '0';

  // Quiz Modal
  showDialog = false;
  isSubmitting = false;
  editingQuiz: Quiz | null = null;
  quizForm: FormGroup;

  // Assignment Modal
  showAssignmentDialog = false;
  isSubmittingAssignment = false;
  editingAssignment: Assignment | null = null;
  assignmentForm: FormGroup;

  constructor() {
    this.quizForm = this.fb.group({
      ar_name: ['', Validators.required],
      en_name: ['', Validators.required],
      start_date: ['', Validators.required],
      end_date: ['', Validators.required],
      duration_per_minutes: [30, [Validators.required, Validators.min(1)]]
    });

    this.assignmentForm = this.fb.group({
      description: ['', Validators.required],
      start_date: ['', Validators.required],
      end_date: ['', Validators.required],
      mark: [10, [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit() {
    if (this.authService.user()) {
      this.fetchCourses();
    }
  }

  fetchCourses() {
    this.isLoading = true;
    this.coursesService.getCourses(1).subscribe({
      next: (res) => {
        this.courses = res.results || res;
        if (this.courses.length > 0) {
          this.selectedCourseSlug = this.courses[0].slug;
          this.fetchQuizzes(this.selectedCourseSlug);
          this.fetchAssignments(this.selectedCourseSlug);
        } else {
          this.isLoading = false;
          this.isLoadingAssignments = false;
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Failed to fetch courses", err);
        this.isLoading = false;
        this.isLoadingAssignments = false;
        this.cdr.detectChanges();
      }
    });
  }

  onCourseChange(event: any) {
    if (event.value) {
      this.fetchQuizzes(event.value);
      this.fetchAssignments(event.value);
    }
  }

  fetchQuizzes(courseSlug: string) {
    this.isLoading = true;
    this.assessmentService.getCourseQuizzes(courseSlug).subscribe({
      next: (res) => {
        this.quizzes = res.results || res;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Failed to fetch quizzes", err);
        this.quizzes = [];
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  fetchAssignments(courseSlug: string) {
    this.isLoadingAssignments = true;
    this.assessmentService.getCourseAssignments(courseSlug).subscribe({
      next: (res) => {
        this.assignments = res.results || res;
        this.isLoadingAssignments = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Failed to fetch assignments", err);
        this.assignments = [];
        this.isLoadingAssignments = false;
        this.cdr.detectChanges();
      }
    });
  }

  canManage(): boolean {
    const role = this.authService.user()?.role;
    return ['ORGANIZATION_ADMIN', 'DOCTOR', 'ASSISTANT'].includes(role || '');
  }

  handleCreate() {
    this.editingQuiz = null;
    this.quizForm.reset({ duration_per_minutes: 30 });
    this.showDialog = true;
  }

  formatDateForInput(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toISOString().slice(0, 16); // format: YYYY-MM-DDThh:mm
  }

  handleEdit(quiz: Quiz) {
    this.editingQuiz = quiz;
    this.quizForm.patchValue({
      ar_name: quiz.ar_name || (quiz as any).name,
      en_name: quiz.en_name || (quiz as any).name,
      start_date: this.formatDateForInput(quiz.start_date),
      end_date: this.formatDateForInput(quiz.end_date),
      duration_per_minutes: quiz.duration_per_minutes
    });
    this.showDialog = true;
  }

  hideDialog() {
    this.showDialog = false;
    this.editingQuiz = null;
    this.quizForm.reset();
  }

  saveQuiz() {
    if (this.quizForm.invalid || !this.selectedCourseSlug) {
      this.quizForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const vals = this.quizForm.value;
    const data: Partial<Quiz> = {
      ar_name: vals.ar_name,
      en_name: vals.en_name,
      start_date: vals.start_date,
      end_date: vals.end_date,
      duration_per_minutes: vals.duration_per_minutes
    };

    if (this.editingQuiz) {
      this.assessmentService.updateQuiz(this.editingQuiz.slug, data).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Quiz updated successfully' });
          this.hideDialog();
          this.fetchQuizzes(this.selectedCourseSlug);
        },
        error: (err) => {
          this.handleFormErrors(err, this.quizForm);
          this.isSubmitting = false;
        }
      });
    } else {
      this.assessmentService.createQuiz(this.selectedCourseSlug, data).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Quiz created successfully' });
          this.hideDialog();
          this.fetchQuizzes(this.selectedCourseSlug);
        },
        error: (err) => {
          this.handleFormErrors(err, this.quizForm);
          this.isSubmitting = false;
        }
      });
    }
  }

  // --- Assignments Logic ---

  handleCreateAssignment() {
    this.editingAssignment = null;
    this.assignmentForm.reset({ mark: 10 });
    this.showAssignmentDialog = true;
  }

  handleEditAssignment(assignment: Assignment) {
    this.editingAssignment = assignment;
    this.assignmentForm.patchValue({
      description: assignment.description,
      start_date: this.formatDateForInput(assignment.start_date),
      end_date: this.formatDateForInput(assignment.end_date),
      mark: assignment.mark
    });
    this.showAssignmentDialog = true;
  }

  hideAssignmentDialog() {
    this.showAssignmentDialog = false;
    this.assignmentForm.reset();
    this.isSubmittingAssignment = false;
  }

  saveAssignment() {
    if (this.assignmentForm.invalid || !this.selectedCourseSlug) {
      this.assignmentForm.markAllAsTouched();
      return;
    }

    this.isSubmittingAssignment = true;
    const vals = this.assignmentForm.value;
    const data: Partial<Assignment> = {
      description: vals.description,
      start_date: vals.start_date,
      end_date: vals.end_date,
      mark: vals.mark
    };

    if (this.editingAssignment) {
      this.assessmentService.updateAssignment(this.editingAssignment.id.toString(), data).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Assignment updated successfully' });
          this.hideAssignmentDialog();
          this.fetchAssignments(this.selectedCourseSlug);
        },
        error: (err) => {
          this.handleFormErrors(err, this.assignmentForm);
          this.isSubmittingAssignment = false;
        }
      });
    } else {
      this.assessmentService.createAssignment(this.selectedCourseSlug, data).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Assignment created successfully' });
          this.hideAssignmentDialog();
          this.fetchAssignments(this.selectedCourseSlug);
        },
        error: (err) => {
          this.handleFormErrors(err, this.assignmentForm);
          this.isSubmittingAssignment = false;
        }
      });
    }
  }

  getQuizStatus(quiz: Quiz | Assignment): { label: string, severity: string, cssClass: string } {
    const now = new Date().getTime();
    const start = new Date(quiz.start_date).getTime();
    const end = new Date(quiz.end_date).getTime();

    if (now < start) return { label: 'quizzes.upcoming', severity: 'warning', cssClass: 'bg-yellow-500/10 text-yellow-600 border border-yellow-500/20' };
    if (now > end) return { label: 'quizzes.ended', severity: 'danger', cssClass: 'bg-red-500/10 text-red-600 border border-red-500/20' };
    return { label: 'quizzes.active_now', severity: 'success', cssClass: 'bg-green-500/10 text-green-600 border border-green-500/20' };
  }

  getLocalizedField(obj: any, field: string): string {
    if (!obj) return '';
    const lang = this.translate.currentLang() || 'en';
    return obj[`${lang}_${field}`] || obj[`en_${field}`] || obj[field];
  }

  handleFormErrors(err: any, form: FormGroup) {
    console.error(err);
    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'An error occurred' });
  }
}

