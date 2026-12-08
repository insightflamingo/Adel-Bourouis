import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Project as ProjectService } from '../../../../core/services/project.service';
import { UserService } from '../../../../core/services/user.service';
import { TaskService } from '../../../../core/services/task.service';
import { RecentProjectsService } from '../../../../core/services/recent-projects.service';
import { FavoritesService } from '../../../../core/services/favorites.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { Project } from '../../models/project.model';
import { Task } from '../../models/task.model';
import { User } from '../../models/user.model';
import { TaskList } from '../../../../components/task-list/task-list';
import { CommentForm } from '../comment-form/comment-form';

@Component({
  selector: 'app-project-details',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet, TaskList, CommentForm],
  templateUrl: './project-details.html',
  styleUrl: './project-details.css',
})
export class ProjectDetails {
  readonly id = input.required<string>();
  // Préchargé par projectResolver via resolve: { project: projectResolver }
  readonly projectInput = input<Project | null>(null, { alias: 'project' });

  readonly projectService = inject(ProjectService);
  private readonly userService = inject(UserService);
  private readonly taskService = inject(TaskService);
  private readonly recentProjectsService = inject(RecentProjectsService);
  readonly favoritesService = inject(FavoritesService);
  private readonly notificationService = inject(NotificationService);

  readonly project = signal<Project | null>(null);
  readonly users = signal<User[]>([]);

  readonly completedTasksCount = computed<number>(() => {
    const tasks = this.project()?.tasks ?? [];
    return tasks.filter((t) => t.status === 'Terminé').length;
  });

  readonly completionRate = computed<number>(() => {
    const tasks = this.project()?.tasks ?? [];
    if (tasks.length === 0) return 0;
    return this.completedTasksCount() / tasks.length;
  });

  constructor() {
    this.userService.getUsers().subscribe((users) => {
      this.users.set(users);
    });

    effect(() => {
      const resolvedProject = this.projectInput();
      this.project.set(resolvedProject);
      if (resolvedProject) {
        this.recentProjectsService.addProject(resolvedProject);
      }
    });
  }

  toggleFavorite(): void {
    const p = this.project();
    if (!p) return;
    const isFavBefore = this.favoritesService.isFavorite(p.id);
    this.favoritesService.toggle(p.id);
    this.notificationService.show(
      !isFavBefore ? `« ${p.name} » ajouté aux favoris ★` : `« ${p.name} » retiré des favoris`,
      !isFavBefore ? 'success' : 'info'
    );
  }

  onTaskStatusChange(event: { taskId: number; newStatus: Task['status'] }): void {
    const p = this.project();
    if (!p) return;
    const target = p.tasks.find((t) => t.id === event.taskId);
    if (!target) return;

    const updatedTask: Task = { ...target, status: event.newStatus };
    this.taskService.updateTask(event.taskId, updatedTask).subscribe({
      next: () => {
        this.project.update((current) =>
          current
            ? {
                ...current,
                tasks: current.tasks.map((t) =>
                  t.id === event.taskId ? updatedTask : t
                ),
              }
            : null
        );
        this.notificationService.show(`Statut mis à jour vers « ${event.newStatus} »`, 'info');
      },
      error: () => {
        this.notificationService.show('Erreur lors de la mise à jour du statut.', 'error');
      },
    });
  }

  onTaskDelete(event: { taskId: number }): void {
    const p = this.project();
    if (!p) return;
    const updatedTasks = p.tasks.filter((t) => t.id !== event.taskId);
    const updatedProject: Project = { ...p, tasks: updatedTasks };

    this.projectService.updateProject(p.id, updatedProject).subscribe({
      next: (saved) => {
        this.project.set(saved);
        this.notificationService.show('Tâche supprimée avec succès', 'warning');
      },
      error: () => {
        this.notificationService.show('Erreur lors de la suppression de la tâche.', 'error');
      },
    });
  }
}
