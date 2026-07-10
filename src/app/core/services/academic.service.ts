import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Department, AcademicGroup, Semester } from '../types/academic';

@Injectable({
  providedIn: 'root'
})
export class AcademicService {

  constructor(private http: HttpClient) { }

  // Departments
  getDepartments(): Observable<Department[]> {
    return this.http.get<Department[]>('/semesters/departments/');
  }

  createDepartment(data: Partial<Department>): Observable<Department> {
    return this.http.post<Department>('/semesters/departments/', data);
  }

  updateDepartment(id: string, data: Partial<Department>): Observable<Department> {
    return this.http.patch<Department>(`/semesters/departments/${id}/`, data);
  }

  // Academic Groups
  getAcademicGroups(): Observable<AcademicGroup[]> {
    return this.http.get<AcademicGroup[]>('/semesters/academic-groups/');
  }

  createAcademicGroup(data: Partial<AcademicGroup>): Observable<AcademicGroup> {
    return this.http.post<AcademicGroup>('/semesters/academic-groups/', data);
  }

  updateAcademicGroup(id: string, data: Partial<AcademicGroup>): Observable<AcademicGroup> {
    return this.http.patch<AcademicGroup>(`/semesters/academic-groups/${id}/`, data);
  }

  // Semesters
  getSemesters(): Observable<Semester[]> {
    return this.http.get<Semester[]>('/semesters/semesters/');
  }

  createSemester(data: Partial<Semester>): Observable<Semester> {
    return this.http.post<Semester>('/semesters/semesters/', data);
  }

  updateSemester(id: string, data: Partial<Semester>): Observable<Semester> {
    return this.http.patch<Semester>(`/semesters/semesters/${id}/`, data);
  }
}
