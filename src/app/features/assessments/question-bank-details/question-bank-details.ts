import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslatePipe, TranslateDirective, TranslateService } from '@ngx-translate/core';
import { AssessmentsService } from '../../../core/services/assessments.service';
import { AuthService } from '../../../core/services/auth.service';
import { QuestionBank, QuestionBankQuestion, QuestionOption } from '../../../core/types/assessments';
import { MessageService } from 'primeng/api';

// PrimeNG
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { CheckboxModule } from 'primeng/checkbox';
import { AccordionModule } from 'primeng/accordion';
import { TextareaModule } from 'primeng/textarea';

@Component({
  selector: 'app-question-bank-details',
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
    CheckboxModule,
    AccordionModule,
    TextareaModule
  ],
  templateUrl: './question-bank-details.html',
  styles: []
})
export class QuestionBankDetailsComponent implements OnInit {
  public translate = inject(TranslateService);
  private assessmentService = inject(AssessmentsService);
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);

  slug = '';
  bank: QuestionBank | null = null;
  isLoading = true;

  // Question Modal
  showQuestionDialog = false;
  isSubmittingQuestion = false;
  editingQuestion: QuestionBankQuestion | null = null;
  questionForm: FormGroup;

  questionTypes = [
    { label: 'Multiple Choice (MCQ)', value: 'mcq' },
    { label: 'True / False (TF)', value: 'tf' }
  ];

  questionLevels = [
    { label: 'Easy', value: 'easy' },
    { label: 'Medium', value: 'medium' },
    { label: 'Semi-Hard', value: 'simi-hard' },
    { label: 'Hard', value: 'hard' }
  ];

  // Option Modal
  showOptionDialog = false;
  isSubmittingOption = false;
  editingOption: QuestionOption | null = null;
  targetQuestionId = '';
  optionForm: FormGroup;

  constructor() {
    this.questionForm = this.fb.group({
      question: ['', Validators.required],
      question_type: ['mcq', Validators.required],
      level: ['medium', Validators.required]
    });

    this.optionForm = this.fb.group({
      option: ['', Validators.required],
      is_correct: [false]
    });
  }

  ngOnInit() {
    this.slug = this.route.snapshot.paramMap.get('slug') || '';
    if (this.slug && this.authService.user()) {
      this.fetchBank();
    }
  }

  fetchBank() {
    this.isLoading = true;
    this.assessmentService.getQuestionBank(this.slug).subscribe({
      next: (data) => {
        this.bank = data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Failed to fetch bank", err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  canManage(): boolean {
    const role = this.authService.user()?.role;
    return ['ORGANIZATION_ADMIN', 'DOCTOR', 'ASSISTANT'].includes(role || '');
  }

  // --- QUESTIONS ---

  handleCreateQuestion() {
    this.editingQuestion = null;
    this.questionForm.reset({ question_type: 'mcq', level: 'medium' });
    this.showQuestionDialog = true;
  }

  handleEditQuestion(q: QuestionBankQuestion) {
    this.editingQuestion = q;
    this.questionForm.patchValue({
      question: q.question,
      question_type: q.question_type,
      level: q.level
    });
    this.showQuestionDialog = true;
  }

  hideQuestionDialog() {
    this.showQuestionDialog = false;
    this.editingQuestion = null;
    this.questionForm.reset();
  }

  saveQuestion() {
    if (this.questionForm.invalid) {
      this.questionForm.markAllAsTouched();
      return;
    }

    this.isSubmittingQuestion = true;
    const vals = this.questionForm.value;

    if (this.editingQuestion) {
      this.assessmentService.updateQuestion(this.editingQuestion.id, vals).subscribe({
        next: () => {
          this.isSubmittingQuestion = false;
          this.hideQuestionDialog();
          this.fetchBank();
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Question updated successfully' });
        },
        error: (err) => {
          console.error(err);
          this.isSubmittingQuestion = false;
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update question' });
          this.cdr.detectChanges();
        }
      });
    } else {
      this.assessmentService.createQuestion(this.slug, vals).subscribe({
        next: () => {
          this.isSubmittingQuestion = false;
          this.hideQuestionDialog();
          this.fetchBank();
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Question created successfully' });
        },
        error: (err) => {
          console.error(err);
          this.isSubmittingQuestion = false;
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to create question' });
          this.cdr.detectChanges();
        }
      });
    }
  }

  handleDeleteQuestion(id: string) {
    if (confirm(this.translate.instant('quizzes.delete_question_confirm') || 'Are you sure you want to delete this question?')) {
      this.assessmentService.deleteQuestion(id).subscribe({
        next: () => {
          this.fetchBank();
          this.messageService.add({ severity: 'success', summary: 'Deleted', detail: 'Question deleted successfully' });
        },
        error: (err) => {
          console.error(err);
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete question' });
        }
      });
    }
  }

  // --- OPTIONS ---

  handleCreateOption(questionId: string) {
    this.targetQuestionId = questionId;
    this.editingOption = null;
    this.optionForm.reset({ is_correct: false });
    this.showOptionDialog = true;
  }

  handleEditOption(opt: QuestionOption, questionId: string) {
    this.targetQuestionId = questionId;
    this.editingOption = opt;
    this.optionForm.patchValue({
      option: opt.option,
      is_correct: opt.is_correct
    });
    this.showOptionDialog = true;
  }

  hideOptionDialog() {
    this.showOptionDialog = false;
    this.editingOption = null;
    this.targetQuestionId = '';
    this.optionForm.reset();
  }

  saveOption() {
    if (this.optionForm.invalid || !this.targetQuestionId) {
      this.optionForm.markAllAsTouched();
      return;
    }

    this.isSubmittingOption = true;
    const vals = this.optionForm.value;

    if (this.editingOption) {
      this.assessmentService.updateOption(this.editingOption.id, vals).subscribe({
        next: () => {
          this.isSubmittingOption = false;
          this.hideOptionDialog();
          this.fetchBank();
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Option updated successfully' });
        },
        error: (err) => {
          console.error(err);
          this.isSubmittingOption = false;
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update option' });
          this.cdr.detectChanges();
        }
      });
    } else {
      this.assessmentService.createOption(this.targetQuestionId, vals).subscribe({
        next: () => {
          this.isSubmittingOption = false;
          this.hideOptionDialog();
          this.fetchBank();
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Option created successfully' });
        },
        error: (err) => {
          console.error(err);
          this.isSubmittingOption = false;
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to create option' });
          this.cdr.detectChanges();
        }
      });
    }
  }

  handleDeleteOption(id: string) {
    if (confirm(this.translate.instant('quizzes.delete_option_confirm') || 'Are you sure you want to delete this option?')) {
      this.assessmentService.deleteOption(id).subscribe({
        next: () => {
          this.fetchBank();
          this.messageService.add({ severity: 'success', summary: 'Deleted', detail: 'Option deleted successfully' });
        },
        error: (err) => {
          console.error(err);
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete option' });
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
