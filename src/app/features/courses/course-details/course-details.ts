import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslatePipe, TranslateDirective, TranslateService } from '@ngx-translate/core';
import { CoursesService } from '../../../core/services/courses.service';
import { AuthService } from '../../../core/services/auth.service';
import { Course, CourseModule, BaseContent } from '../../../core/types/courses';
import { MessageService } from 'primeng/api';

// PrimeNG
import { AccordionModule } from 'primeng/accordion';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { FileUploadModule } from 'primeng/fileupload';
import { TextareaModule } from 'primeng/textarea';
import { CheckboxModule } from 'primeng/checkbox';

@Component({
  selector: 'app-course-details',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    FormsModule,
    ReactiveFormsModule,
    TranslatePipe, TranslateDirective,
    AccordionModule,
    ButtonModule,
    MenuModule,
    TagModule,
    DialogModule,
    InputTextModule,
    SelectModule,
    FileUploadModule,
    TextareaModule,
    CheckboxModule
  ],
  templateUrl: './course-details.html',
  styles: []
})
export class CourseDetailsComponent implements OnInit {
  public translate = inject(TranslateService);
  private coursesService = inject(CoursesService);
  public authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);

  slug = '';
  course: Course | null = null;
  isLoading = true;

  // Module Modal
  showModuleDialog = false;
  isSubmittingModule = false;
  editingModule: CourseModule | null = null;
  moduleForm: FormGroup;

  // Content Modal
  showContentDialog = false;
  isSubmittingContent = false;
  editingContent: BaseContent | null = null;
  contentForm: FormGroup;
  selectedContentFile: File | null = null;
  targetModuleSlug: string = '';

  contentTypes = [
    { label: 'Video URL', value: 'vid_url' },
    { label: 'Video File', value: 'video_file' },
    { label: 'PDF', value: 'pdf' },
    { label: 'PowerPoint', value: 'ppt' }
  ];

  constructor() {
    this.moduleForm = this.fb.group({
      title: ['', Validators.required],
      description: [''],
      order: [1, [Validators.required, Validators.min(1)]]
    });

    this.contentForm = this.fb.group({
      ar_title: ['', Validators.required],
      en_title: ['', Validators.required],
      type: ['vid_url', Validators.required],
      url: [''],
      order: [1, [Validators.required, Validators.min(1)]],
      can_download: [false]
    });
  }

  ngOnInit() {
    this.slug = this.route.snapshot.paramMap.get('slug') || '';
    if (this.slug) {
      this.fetchCourse();
    }
  }

  fetchCourse() {
    this.isLoading = true;
    this.coursesService.getCourse(this.slug).subscribe({
      next: (data) => {
        this.course = data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Failed to fetch course details", err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  canManage(): boolean {
    const role = this.authService.user()?.role;
    return ['ORGANIZATION_ADMIN', 'DOCTOR', 'ASSISTANT'].includes(role || '');
  }

  // --- MODULE ACTIONS ---
  handleCreateModule() {
    this.editingModule = null;
    this.moduleForm.reset({ order: 1 });
    this.showModuleDialog = true;
  }

  handleEditModule(mod: CourseModule) {
    this.editingModule = mod;
    this.moduleForm.patchValue({
      title: mod.title,
      description: mod.description,
      order: mod.order
    });
    this.showModuleDialog = true;
  }

  hideModuleDialog() {
    this.showModuleDialog = false;
    this.moduleForm.reset();
  }

  saveModule() {
    if (this.moduleForm.invalid) {
      this.moduleForm.markAllAsTouched();
      return;
    }
    this.isSubmittingModule = true;
    const vals = this.moduleForm.value;

    if (this.editingModule) {
      this.coursesService.updateModule(this.editingModule.slug, vals).subscribe({
        next: () => {
          this.isSubmittingModule = false;
          this.hideModuleDialog();
          this.fetchCourse();
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Module updated successfully' });
        },
        error: (err) => { 
          console.error(err); 
          this.isSubmittingModule = false; 
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update module' });
        }
      });
    } else {
      this.coursesService.createModule(this.slug, vals).subscribe({
        next: () => {
          this.isSubmittingModule = false;
          this.hideModuleDialog();
          this.fetchCourse();
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Module created successfully' });
        },
        error: (err) => { 
          console.error(err); 
          this.isSubmittingModule = false; 
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to create module' });
        }
      });
    }
  }

  handleDeleteModule(modSlug: string) {
    if (confirm(this.translate.instant('courses.delete_module_confirm'))) {
      this.coursesService.deleteModule(modSlug).subscribe({
        next: () => {
          this.fetchCourse();
          this.messageService.add({ severity: 'success', summary: 'Deleted', detail: 'Module deleted successfully' });
        },
        error: (err) => {
          console.error("Failed to delete module", err);
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete module' });
        }
      });
    }
  }

  // --- CONTENT ACTIONS ---
  handleCreateContent(modSlug: string) {
    this.editingContent = null;
    this.targetModuleSlug = modSlug;
    this.contentForm.reset({ type: 'vid_url', order: 1, can_download: false });
    this.selectedContentFile = null;
    this.showContentDialog = true;
  }

  handleEditContent(content: BaseContent, modSlug: string) {
    this.editingContent = content;
    this.targetModuleSlug = modSlug;
    this.contentForm.patchValue({
      ar_title: content.ar_title || content.name,
      en_title: content.en_title || content.name,
      type: content.type,
      url: content.url,
      order: content.order,
      can_download: content.can_download
    });
    this.selectedContentFile = null;
    this.showContentDialog = true;
  }

  hideContentDialog() {
    this.showContentDialog = false;
    this.contentForm.reset();
    this.selectedContentFile = null;
  }

  onContentFileSelect(event: any) {
    if (event.files && event.files.length > 0) {
      this.selectedContentFile = event.files[0];
    }
  }

  saveContent() {
    if (this.contentForm.invalid) {
      this.contentForm.markAllAsTouched();
      return;
    }
    this.isSubmittingContent = true;
    const vals = this.contentForm.value;
    const formData = new FormData();
    
    formData.append('ar_title', vals.ar_title);
    formData.append('en_title', vals.en_title);
    formData.append('order', vals.order.toString());
    formData.append('can_download', vals.can_download ? 'True' : 'False');

    if (vals.type === 'vid_url') {
      formData.append('url', vals.url || '');
    } else if (this.selectedContentFile) {
      formData.append('file', this.selectedContentFile);
    }

    if (this.editingContent) {
      this.coursesService.updateContent(this.editingContent.slug, formData).subscribe({
        next: () => {
          this.isSubmittingContent = false;
          this.hideContentDialog();
          this.fetchCourse();
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Content updated successfully' });
        },
        error: (err) => { 
          console.error(err); 
          this.isSubmittingContent = false; 
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update content' });
        }
      });
    } else {
      this.coursesService.createContent(this.targetModuleSlug, vals.type, formData).subscribe({
        next: () => {
          this.isSubmittingContent = false;
          this.hideContentDialog();
          this.fetchCourse();
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Content created successfully' });
        },
        error: (err) => { 
          console.error(err); 
          this.isSubmittingContent = false; 
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to create content' });
        }
      });
    }
  }

  handleDeleteContent(contentSlug: string) {
    if (confirm(this.translate.instant('courses.delete_content_confirm'))) {
      this.coursesService.deleteContent(contentSlug).subscribe({
        next: () => {
          this.fetchCourse();
          this.messageService.add({ severity: 'success', summary: 'Deleted', detail: 'Content deleted successfully' });
        },
        error: (err) => {
          console.error("Failed to delete content", err);
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete content' });
        }
      });
    }
  }

  handleViewContent(content: BaseContent) {
    // Open viewer
  }

  getContentIcon(type: string): string {
    if (type === 'vid_url') return 'pi pi-link text-blue-500';
    if (type === 'video_file' || type === 'video') return 'pi pi-video text-purple-500';
    if (type === 'book' || type === 'pdf') return 'pi pi-file-pdf text-red-500';
    if (type === 'ppt' || type === 'powerpoint') return 'pi pi-image text-orange-500';
    return 'pi pi-file text-gray-500';
  }

  getLocalizedField(obj: any, field: string): string {
    if (!obj) return '';
    const lang = this.translate.currentLang() || 'en';
    return obj[`${lang}_${field}`] || obj[`en_${field}`] || obj[field];
  }
}
