import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslatePipe, TranslateDirective, TranslateService } from '@ngx-translate/core';
import { AssessmentsService } from '../../../core/services/assessments.service';
import { AuthService } from '../../../core/services/auth.service';
import { Quiz, QuizQuestionMark, QuestionBank, QuestionBankQuestion } from '../../../core/types/assessments';
import { MessageService } from 'primeng/api';

// PrimeNG
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-quiz-setup',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    FormsModule,
    ReactiveFormsModule,
    TranslatePipe, TranslateDirective,
    ButtonModule,
    DialogModule,
    InputTextModule,
    SelectModule,
    CardModule,
    TagModule,
    TableModule
  ],
  templateUrl: './quiz-setup.html',
  styles: []
})
export class QuizSetupComponent implements OnInit {
  public translate = inject(TranslateService);
  private assessmentService = inject(AssessmentsService);
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);

  slug = '';
  courseSlug = '';
  quiz: Quiz | null = null;
  isLoading = true;

  // Import Questions Modal
  showImportDialog = false;
  isSubmittingImport = false;
  banks: QuestionBank[] = [];
  selectedBankSlug: string | null = null;
  availableQuestions: QuestionBankQuestion[] = [];
  selectedQuestions: QuestionBankQuestion[] = [];
  importForm: FormGroup;

  // Edit Mark Modal
  showMarkDialog = false;
  editingMark: QuizQuestionMark | null = null;
  markForm: FormGroup;

  constructor() {
    this.importForm = this.fb.group({
      mark: [1, [Validators.required, Validators.min(0.5)]]
    });

    this.markForm = this.fb.group({
      mark: [1, [Validators.required, Validators.min(0.5)]]
    });
  }

  ngOnInit() {
    this.slug = this.route.snapshot.paramMap.get('slug') || '';
    this.courseSlug = this.route.snapshot.queryParamMap.get('course') || '';
    
    if (this.slug && this.authService.user()) {
      this.fetchQuiz();
      this.fetchBanks();
    }
  }

  fetchQuiz() {
    this.isLoading = true;
    this.assessmentService.getQuiz(this.slug).subscribe({
      next: (data) => {
        this.quiz = data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Failed to fetch quiz", err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  fetchBanks() {
    this.assessmentService.getQuestionBanks().subscribe({
      next: (res) => {
        let allBanks: QuestionBank[] = res.results || res;
        // Optionally filter by course if known
        if (this.courseSlug) {
           allBanks = allBanks.filter(b => b.slug.includes(this.courseSlug) || b.course_name?.toLowerCase() === this.courseSlug.toLowerCase() || true); 
           // Usually the API handles it, or we show all
        }
        this.banks = allBanks;
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  canManage(): boolean {
    const role = this.authService.user()?.role;
    return ['ORGANIZATION_ADMIN', 'DOCTOR', 'ASSISTANT'].includes(role || '');
  }

  // --- IMPORT QUESTIONS ---
  handleOpenImport() {
    this.showImportDialog = true;
    this.selectedBankSlug = null;
    this.availableQuestions = [];
    this.selectedQuestions = [];
    this.importForm.reset({ mark: 1 });
  }

  onBankSelect(event: any) {
    if (!event.value) return;
    this.assessmentService.getQuestionBank(event.value).subscribe({
      next: (data) => {
        // Filter out questions already in the quiz
        const existingIds = this.quiz?.quiz_question_marks?.map(qm => qm.question.id) || [];
        this.availableQuestions = (data.questions || []).filter((q: QuestionBankQuestion) => !existingIds.includes(q.id));
        this.selectedQuestions = [];
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  hideImportDialog() {
    this.showImportDialog = false;
  }

  importSelectedQuestions() {
    if (this.selectedQuestions.length === 0 || this.importForm.invalid) return;

    this.isSubmittingImport = true;
    const mark = this.importForm.value.mark;
    
    // We import them one by one since the API might not support bulk array.
    // We'll use recursive calls or forkJoin. Let's do simple sequential or parallel via Promises.
    const requests = this.selectedQuestions.map(q => 
      this.assessmentService.assignQuestionToQuiz(this.slug, q.id, mark).toPromise()
    );

    Promise.allSettled(requests).then(results => {
      this.isSubmittingImport = false;
      this.hideImportDialog();
      this.fetchQuiz();
      
      const successCount = results.filter(r => r.status === 'fulfilled').length;
      if (successCount > 0) {
        this.messageService.add({ severity: 'success', summary: 'Success', detail: `${successCount} questions imported successfully.` });
      }
      if (successCount < requests.length) {
        this.messageService.add({ severity: 'error', summary: 'Warning', detail: `Failed to import ${requests.length - successCount} questions.` });
      }
    });
  }

  // --- MANAGE ASSIGNED MARKS ---
  handleEditMark(qm: QuizQuestionMark) {
    this.editingMark = qm;
    this.markForm.patchValue({ mark: qm.mark });
    this.showMarkDialog = true;
  }

  hideMarkDialog() {
    this.showMarkDialog = false;
    this.editingMark = null;
  }

  saveMark() {
    if (this.markForm.invalid || !this.editingMark) return;

    const val = this.markForm.value.mark;
    this.assessmentService.updateQuizQuestionMark(this.editingMark.id, val).subscribe({
      next: () => {
        this.hideMarkDialog();
        this.fetchQuiz();
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Mark updated successfully' });
      },
      error: (err) => {
        console.error(err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update mark' });
      }
    });
  }

  handleRemoveQuestion(qm: QuizQuestionMark) {
    if (confirm(this.translate.instant('quizzes.remove_question_confirm') || 'Remove this question from the quiz?')) {
      this.assessmentService.removeQuestionFromQuiz(qm.id).subscribe({
        next: () => {
          this.fetchQuiz();
          this.messageService.add({ severity: 'success', summary: 'Removed', detail: 'Question removed from quiz' });
        },
        error: (err) => {
          console.error(err);
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to remove question' });
        }
      });
    }
  }

  getTotalMarks(): number {
    if (!this.quiz || !this.quiz.quiz_question_marks) return 0;
    return this.quiz.quiz_question_marks.reduce((acc, curr) => acc + parseFloat(curr.mark.toString()), 0);
  }

  getLocalizedField(obj: any, field: string): string {
    if (!obj) return '';
    const lang = this.translate.currentLang() || 'en';
    return obj[`${lang}_${field}`] || obj[`en_${field}`] || obj[field];
  }
}
