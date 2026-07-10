import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { jwtDecode } from 'jwt-decode';

export type UserRole = 'STUDENT' | 'DOCTOR' | 'ASSISTANT' | 'SALESMAN' | 'SALES_ADMIN' | 'ORGANIZATION_ADMIN' | 'SUPER_ADMIN' | 'GUEST';

export interface AuthUser {
  id: string;
  username: string;
  full_name: string;
  email?: string;
  phone_number?: string;
  role: UserRole;
  tenant_permissions?: string[];
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userSignal = signal<AuthUser | null>(null);
  private isLoadingSignal = signal<boolean>(true);

  public user = computed(() => this.userSignal());
  public isAuthenticated = computed(() => !!this.userSignal());
  public isLoading = computed(() => this.isLoadingSignal());

  constructor(private cookieService: CookieService, private router: Router) {
    this.initializeAuth();
  }

  private extractHighestRole(decoded: any): UserRole {
    if (decoded.is_organization_admin) return 'ORGANIZATION_ADMIN';
    if (decoded.is_doctor) return 'DOCTOR';
    if (decoded.is_sales_admin) return 'SALES_ADMIN';
    if (decoded.is_salesman) return 'SALESMAN';
    if (decoded.is_assistant) return 'ASSISTANT';
    if (decoded.is_student) return 'STUDENT';
    return 'GUEST';
  }

  private initializeAuth() {
    const token = this.cookieService.get('access_token');
    if (token) {
      try {
        const decoded: any = jwtDecode(token);
        const computedRole = this.extractHighestRole(decoded);
        
        this.userSignal.set({
          id: decoded.user_id || decoded.sub || 'unknown',
          username: decoded.username || 'User',
          full_name: decoded.full_name || 'User',
          role: computedRole
        });
      } catch (error) {
        console.error('Invalid token', error);
        this.logout();
      }
    }
    this.isLoadingSignal.set(false);
  }

  public login(access: string, refresh: string, userData?: Partial<AuthUser>) {
    this.cookieService.set('access_token', access, undefined, '/', undefined, true, 'Strict');
    this.cookieService.set('refresh_token', refresh, undefined, '/', undefined, true, 'Strict');

    let newRole: UserRole = 'GUEST';
    let decodedId = 'temp-id';
    try {
      const decoded: any = jwtDecode(access);
      newRole = this.extractHighestRole(decoded);
      decodedId = decoded.user_id || decoded.sub || decodedId;
    } catch (e) {}

    localStorage.setItem('xlearn_user_role', newRole);
    
    this.userSignal.set({
      id: userData?.id || decodedId,
      username: userData?.username || 'user',
      full_name: userData?.full_name || 'User',
      role: newRole
    });
  }

  public logout() {
    this.cookieService.delete('access_token');
    this.cookieService.delete('refresh_token');
    localStorage.removeItem('xlearn_user_role');
    this.userSignal.set(null);
    this.router.navigate(['/login']);
  }
}
