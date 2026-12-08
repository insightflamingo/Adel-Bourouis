import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FavoritesService } from './core/services/favorites.service';
import { RecentProjectsService } from './core/services/recent-projects.service';
import { NotificationService } from './core/services/notification.service';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CurrencyPipe],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly favoritesService = inject(FavoritesService);
  readonly recentProjectsService = inject(RecentProjectsService);
  readonly notificationService = inject(NotificationService);
  readonly authService = inject(AuthService);

  protected readonly title = signal('TaskFlow');
}
