import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthUser, PaginatedResponse, CreateUserForm } from '../types/users';

export type UserTypeQuery = 'student' | 'doctor' | 'assistant' | 'salesman' | 'sales_admin' | 'organization_admin';

@Injectable({
  providedIn: 'root'
})
export class UsersService {

  constructor(private http: HttpClient) { }

  getStudents(page: number = 1, search: string = ''): Observable<PaginatedResponse<AuthUser>> {
    let params = new HttpParams().set('page', page.toString());
    if (search) params = params.set('search', search);
    return this.http.get<PaginatedResponse<AuthUser>>('/accounts/students/', { params });
  }

  getDoctors(page: number = 1, search: string = ''): Observable<PaginatedResponse<AuthUser>> {
    let params = new HttpParams().set('page', page.toString());
    if (search) params = params.set('search', search);
    return this.http.get<PaginatedResponse<AuthUser>>('/accounts/doctors/', { params });
  }

  getAssistants(page: number = 1, search: string = ''): Observable<PaginatedResponse<AuthUser>> {
    let params = new HttpParams().set('page', page.toString());
    if (search) params = params.set('search', search);
    return this.http.get<PaginatedResponse<AuthUser>>('/accounts/assistants/', { params });
  }

  getSales(page: number = 1, search: string = ''): Observable<PaginatedResponse<AuthUser>> {
    let params = new HttpParams().set('page', page.toString());
    if (search) params = params.set('search', search);
    return this.http.get<PaginatedResponse<AuthUser>>('/accounts/sales/', { params });
  }

  getSalesAdmins(page: number = 1, search: string = ''): Observable<PaginatedResponse<AuthUser>> {
    let params = new HttpParams().set('page', page.toString());
    if (search) params = params.set('search', search);
    return this.http.get<PaginatedResponse<AuthUser>>('/accounts/sales-admins/', { params });
  }

  getOrganizationAdmins(page: number = 1, search: string = ''): Observable<PaginatedResponse<AuthUser>> {
    let params = new HttpParams().set('page', page.toString());
    if (search) params = params.set('search', search);
    return this.http.get<PaginatedResponse<AuthUser>>('/accounts/organization-admins/', { params });
  }

  createUser(userType: UserTypeQuery, data: CreateUserForm): Observable<AuthUser> {
    const params = new HttpParams().set('user-type', userType);
    return this.http.post<AuthUser>('/accounts/users/', data, { params });
  }

  updateUser(id: number | string, data: Partial<AuthUser>): Observable<AuthUser> {
    return this.http.patch<AuthUser>(`/accounts/users/${id}/`, data);
  }

  updateProfile(data: Partial<AuthUser> & { password?: string }): Observable<AuthUser> {
    return this.http.patch<AuthUser>('/accounts/users/', data);
  }

  toggleActiveStatus(id: number | string): Observable<any> {
    return this.http.delete(`/accounts/users/${id}/`);
  }
}
