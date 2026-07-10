import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslatePipe, TranslateDirective, TranslateService } from '@ngx-translate/core';
import { AcademicService } from '../../../core/services/academic.service';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';

// PrimeNG
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { CheckboxModule } from 'primeng/checkbox';

type TabType = 'departments' | 'academic_groups' | 'semesters';

@Component({
  selector: 'app-academic-structure',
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
    SelectModule,
    CheckboxModule
  ],
  templateUrl: './academic-structure.html',
  styles: []
})
export class AcademicStructureComponent implements OnInit {
  public translate = inject(TranslateService);
  private academicService = inject(AcademicService);
  public authService = inject(AuthService); // changed to public to access in template
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);

  activeTab: TabType = 'departments';
  tabIndex = 0;
  
  dataList: any[] = [];
  departmentsList: any[] = [];
  groupsList: any[] = [];

  isLoading = false;
  searchQuery = '';
  searchTimeout: any;

  tabTypes: TabType[] = ['departments', 'academic_groups', 'semesters'];

  // Modal State
  showDialog = false;
  isSubmitting = false;
  editingItem: any = null;

  // Forms
  deptForm: FormGroup;
  groupForm: FormGroup;
  semesterForm: FormGroup;

  constructor() {
    this.deptForm = this.fb.group({
      ar_name: ['', Validators.required],
      en_name: ['', Validators.required],
      code: ['', Validators.required],
      is_active: [true]
    });

    this.groupForm = this.fb.group({
      ar_name: ['', Validators.required],
      en_name: ['', Validators.required],
      department: [null, Validators.required]
    });

    this.semesterForm = this.fb.group({
      ar_name: ['', Validators.required],
      en_name: ['', Validators.required],
      academic_group: [null, Validators.required],
      start_date: ['', Validators.required],
      end_date: ['', Validators.required],
      is_active: [true]
    });
  }

  ngOnInit() {
    const role = this.authService.user()?.role;
    if (!role || !['ORGANIZATION_ADMIN', 'DOCTOR'].includes(role)) {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.fetchData();
  }

  onTabChange(event: any) {
    this.tabIndex = event.index;
    this.activeTab = this.tabTypes[this.tabIndex];
    this.searchQuery = '';
    this.fetchData();
  }

  onSearch(event: any) {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      // filtering is local as per Next.js component
    }, 500);
  }

  get filteredDataList() {
    if (!this.searchQuery) return this.dataList;
    const query = this.searchQuery.toLowerCase();
    return this.dataList.filter(item => 
      (item.en_name && item.en_name.toLowerCase().includes(query)) ||
      (item.ar_name && item.ar_name.toLowerCase().includes(query)) ||
      (item.code && item.code.toLowerCase().includes(query))
    );
  }

  fetchData() {
    this.isLoading = true;
    if (this.activeTab === 'departments') {
      this.academicService.getDepartments().subscribe({
        next: (res) => {
          this.dataList = res;
          this.departmentsList = res;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => { this.isLoading = false; this.cdr.detectChanges(); }
      });
    } else if (this.activeTab === 'academic_groups') {
      this.academicService.getAcademicGroups().subscribe({
        next: (res) => {
          this.dataList = res;
          this.groupsList = res;
          this.isLoading = false;
          this.cdr.detectChanges();
          if (this.departmentsList.length === 0) {
            this.academicService.getDepartments().subscribe(deps => this.departmentsList = deps);
          }
        },
        error: () => { this.isLoading = false; this.cdr.detectChanges(); }
      });
    } else if (this.activeTab === 'semesters') {
      this.academicService.getSemesters().subscribe({
        next: (res) => {
          this.dataList = res;
          this.isLoading = false;
          this.cdr.detectChanges();
          if (this.groupsList.length === 0) {
            this.academicService.getAcademicGroups().subscribe(grps => this.groupsList = grps);
          }
        },
        error: () => { this.isLoading = false; this.cdr.detectChanges(); }
      });
    }
  }

  formatDateForInput(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toISOString().split('T')[0];
  }

  handleCreate() {
    this.editingItem = null;
    if (this.activeTab === 'departments') {
      this.deptForm.reset({ is_active: true });
    } else if (this.activeTab === 'academic_groups') {
      this.groupForm.reset();
    } else if (this.activeTab === 'semesters') {
      this.semesterForm.reset({ is_active: true });
    }
    this.showDialog = true;
  }

  handleEdit(item: any) {
    this.editingItem = item;
    if (this.activeTab === 'departments') {
      this.deptForm.patchValue({
        ar_name: item.ar_name,
        en_name: item.en_name,
        code: item.code,
        is_active: item.is_active
      });
    } else if (this.activeTab === 'academic_groups') {
      this.groupForm.patchValue({
        ar_name: item.ar_name,
        en_name: item.en_name,
        department: item.department
      });
    } else if (this.activeTab === 'semesters') {
      this.semesterForm.patchValue({
        ar_name: item.ar_name,
        en_name: item.en_name,
        academic_group: item.academic_group,
        start_date: this.formatDateForInput(item.start_date),
        end_date: this.formatDateForInput(item.end_date),
        is_active: item.is_active
      });
    }
    this.showDialog = true;
  }

  hideDialog() {
    this.showDialog = false;
    this.editingItem = null;
  }

  saveItem() {
    let form: FormGroup;
    let serviceMethod: any;

    if (this.activeTab === 'departments') {
      form = this.deptForm;
    } else if (this.activeTab === 'academic_groups') {
      form = this.groupForm;
    } else {
      form = this.semesterForm;
    }

    if (form.invalid) {
      form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const vals = form.value;

    if (this.editingItem) {
      if (this.activeTab === 'departments') serviceMethod = this.academicService.updateDepartment(this.editingItem.id, vals);
      else if (this.activeTab === 'academic_groups') serviceMethod = this.academicService.updateAcademicGroup(this.editingItem.id, vals);
      else serviceMethod = this.academicService.updateSemester(this.editingItem.id, vals);
    } else {
      if (this.activeTab === 'departments') serviceMethod = this.academicService.createDepartment(vals);
      else if (this.activeTab === 'academic_groups') serviceMethod = this.academicService.createAcademicGroup(vals);
      else serviceMethod = this.academicService.createSemester(vals);
    }

    serviceMethod.subscribe({
      next: () => {
        this.isSubmitting = false;
        this.hideDialog();
        this.fetchData();
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Item saved successfully' });
      },
      error: (err: any) => {
        console.error("Failed to save", err);
        this.isSubmitting = false;
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to save item' });
      }
    });
  }

  getLocalizedField(obj: any, field: string): string {
    const lang = this.translate.currentLang() || 'en';
    return obj[`${lang}_${field}`] || obj[`en_${field}`] || obj[field];
  }
}
