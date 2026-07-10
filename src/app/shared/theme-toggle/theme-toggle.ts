import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button (click)="toggleTheme()" class="p-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors flex items-center justify-center w-10 h-10">
      <i class="pi" [ngClass]="isDark ? 'pi-moon' : 'pi-sun'"></i>
    </button>
  `,
  styles: []
})
export class ThemeToggleComponent {
  isDark = false;

  constructor() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      this.setTheme(true);
    } else {
      this.setTheme(false);
    }
  }

  toggleTheme() {
    this.setTheme(!this.isDark);
  }

  private setTheme(isDark: boolean) {
    this.isDark = isDark;
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }
}
