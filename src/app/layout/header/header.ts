import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { TranslatePipe, TranslateDirective } from '@ngx-translate/core';
import { ThemeToggleComponent } from '../../shared/theme-toggle/theme-toggle';
import { LanguageSwitcherComponent } from '../../shared/language-switcher/language-switcher';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, TranslatePipe, TranslateDirective, ThemeToggleComponent, LanguageSwitcherComponent],
  template: `
    <header class="w-full flex justify-between items-center bg-card p-5 rounded-xl border mb-3 shadow-sm">
      <div class="flex items-center gap-2">
        <button class="md:hidden p-2"><i class="pi pi-bars"></i></button>
      </div>
      <div class="flex items-center gap-4">
        <app-theme-toggle></app-theme-toggle>
        <app-language-switcher></app-language-switcher>
        <button (click)="logout()" class="flex items-center gap-2 px-3 py-1 border rounded-md hover:bg-accent text-sm font-medium transition-colors">
          <i class="pi pi-sync text-xs"></i>
          {{ 'header.view_as' | translate }} {{ auth.user()?.role || 'GUEST' }}
        </button>
        <div class="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 font-bold text-primary text-sm cursor-pointer">
          {{ auth.user()?.username?.charAt(0)?.toUpperCase() || 'U' }}
        </div>
      </div>
    </header>
  `,
  styles: []
})
export class HeaderComponent {
  public auth = inject(AuthService);

  logout() {
    this.auth.logout();
  }
}
