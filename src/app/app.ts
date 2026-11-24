import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ProjectList } from './components/project-list/project-list';
import { UserList } from './components/user-list/user-list';
import { ViewToggle, ViewMode } from './components/view-toggle/view-toggle';
import { FavoritesService } from './core/services/favorites.service';
import { RecentProjectsService } from './core/services/recent-projects.service';
import { NotificationService } from './core/services/notification.service';

@Component({
  selector: 'app-root',
  imports: [ProjectList, UserList, ViewToggle, CurrencyPipe],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  readonly favoritesService = inject(FavoritesService);
  readonly recentProjectsService = inject(RecentProjectsService);
  readonly notificationService = inject(NotificationService);

  protected readonly title = signal('TaskFlow');
  protected readonly currentView = signal<ViewMode>('task');
}
