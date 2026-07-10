import { Component, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-language-switcher',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button (click)="toggleLanguage()" class="p-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors flex items-center justify-center relative w-10 h-10">
      <span class="font-bold text-sm uppercase">{{ currentLang() }}</span>
    </button>
  `,
  styles: []
})
export class LanguageSwitcherComponent {
  private translate = inject(TranslateService);
  
  constructor() {
    const savedLang = localStorage.getItem('language') || 'en';
    this.setLanguage(savedLang);
  }

  currentLang() {
    return this.translate.currentLang() || 'en';
  }

  toggleLanguage() {
    const newLang = this.currentLang() === 'en' ? 'ar' : 'en';
    this.setLanguage(newLang);
    // Reload page to re-fetch data in the new language, exactly like the original app behavior
    window.location.reload();
  }

  private setLanguage(lang: string) {
    this.translate.use(lang);
    localStorage.setItem('language', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }
}
