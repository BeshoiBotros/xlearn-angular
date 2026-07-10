import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslatePipe, TranslateDirective, TranslateService } from '@ngx-translate/core';
import { AssessmentsService } from '../../../core/services/assessments.service';
import { CoursesService } from '../../../core/services/courses.service';
import { AuthService } from '../../../core/services/auth.service';
import { QuestionBank } from '../../../core/types/assessments';
import { Course } from '../../../core/types/courses';
import { MessageService } from 'primeng/api';

// PrimeNG
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';

@Component({
  selector: 'app-question-banks',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    FormsModule,
    ReactiveFormsModule,
    TranslatePipe, TranslateDirective,
    ButtonModule,
    CardModule,
    DialogModule,
    InputTextModule,
    SelectModule
  ],
  templateUrl: './question-banks.html',
  styles: []
})
export class QuestionBanksComponent implements OnInit {
  public translate = inject(TranslateService);
  private assessmentService = inject(AssessmentsService);
  private coursesService = inject(CoursesService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);

  banks: QuestionBank[] = [];
  courses: Course[] = [];
  isLoading = true;

  // Modal
  showDialog = false;
  isSubmitting = false;
  editingBank: QuestionBank | null = null;
  bankForm: FormGroup;

  constructor() {
    this.bankForm = this.fb.group({
      ar_name: ['', Validators.required],
      en_name: ['', Validators.required],
      course_slug: [null, Validators.required]
    });
  }

  ngOnInit() {
    if (this.authService.user()) {
      this.fetchBanks();
      this.fetchCourses();
    }
  }

  fetchBanks() {
    this.isLoading = true;
    this.assessmentService.getQuestionBanks().subscribe({
      next: (res) => {
        this.banks = res.results || res;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Failed to fetch question banks", err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  fetchCourses() {
    this.coursesService.getCourses(1).subscribe({
      next: (res) => {
        this.courses = res.results || res;
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  canManage(): boolean {
    const role = this.authService.user()?.role;
    return ['ORGANIZATION_ADMIN', 'DOCTOR', 'ASSISTANT'].includes(role || '');
  }

  handleCreate() {
    this.editingBank = null;
    this.bankForm.reset();
    this.showDialog = true;
  }

  handleEdit(bank: QuestionBank) {
    this.editingBank = bank;
    // We assume the bank object contains a course object or slug
    const courseSlug = typeof (bank as any).course === 'object' ? ((bank as any).course as any).slug : (bank as any).course;
    this.bankForm.patchValue({
      ar_name: bank.ar_name || (bank as any).name,
      en_name: bank.en_name || (bank as any).name,
      course_slug: courseSlug || (bank as any).course_slug
    });
    this.showDialog = true;
  }

  hideDialog() {
    this.showDialog = false;
    this.editingBank = null;
    this.bankForm.reset();
  }

  saveBank() {
    if (this.bankForm.invalid) {
      this.bankForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const vals = this.bankForm.value;

    if (this.editingBank) {
      this.assessmentService.updateQuestionBank(this.editingBank.slug, vals).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.hideDialog();
          this.fetchBanks();
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Bank updated successfully' });
        },
        error: (err) => {
          console.error(err);
          this.isSubmitting = false;
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update bank' });
        }
      });
    } else {
      this.assessmentService.createQuestionBank(vals.course_slug, vals).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.hideDialog();
          this.fetchBanks();
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Bank created successfully' });
        },
        error: (err) => {
          console.error(err);
          this.isSubmitting = false;
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to create bank' });
        }
      });
    }
  }

  getLocalizedField(obj: any, field: string): string {
    if (!obj) return '';
    const lang = this.translate.currentLang() || 'en';
    return obj[`${lang}_${field}`] || obj[`en_${field}`] || obj[field];
  }
}
