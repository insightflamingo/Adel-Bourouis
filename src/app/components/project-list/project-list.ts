import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Project as ProjectService } from '../../core/services/project.service';
import { UserService } from '../../core/services/user.service';
import { Project as ProjectModel } from '../../features/projects/models/project.model';
import { Task as TaskModel } from '../../features/projects/models/task.model';
import { User } from '../../features/projects/models/user.model';
import { ProjectCard } from '../project-card/project-card';
import { RecentProjectsService } from '../../core/services/recent-projects.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  imports: [ProjectCard, FormsModule, RouterLink],
  selector: 'app-project-list',
  styleUrl: './project-list.css',
  templateUrl: './project-list.html',
})
export class ProjectList {
  readonly projectService = inject(ProjectService);
  protected readonly userService = inject(UserService);
  private readonly recentProjectsService = inject(RecentProjectsService);
  private readonly notificationService = inject(NotificationService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly projects = signal<ProjectModel[]>([]);
  readonly users = signal<User[]>([]);

  readonly searchQuery = signal(this.route.snapshot.queryParamMap.get('q') ?? '');

  constructor() {
    this.projectService.getProjects().subscribe((projects) => {
      this.projects.set(projects);
    });

    this.userService.getUsers().subscribe((users) => {
      this.users.set(users);
    });

    this.route.queryParamMap.subscribe((params) => {
      this.searchQuery.set(params.get('q') ?? '');
    });
  }

  onSearchChange(value: string): void {
    this.searchQuery.set(value);
    const trimmed = value.trim();
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q: trimmed || null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  readonly filteredProjects = computed<ProjectModel[]>(() => {
    const query = this.searchQuery().trim().toLowerCase();

    if (!query) {
      return this.projects();
    }

    return this.projects().filter((project) =>
      project.name.toLowerCase().includes(query)
    );
  });

  onProjectSelected(project: ProjectModel): void {
    this.recentProjectsService.addProject(project);
  }

  onTaskStatusChange(event: { projectId: number; taskId: number; newStatus: TaskModel['status'] }): void {
    this.projects.update((currentProjects) =>
      currentProjects.map((p) => {
        if (p.id !== event.projectId) {
          return p;
        }

        const updatedTasks = p.tasks.map((t) => {
          if (t.id === event.taskId) {
            return { ...t, status: event.newStatus };
          }
          return t;
        });

        return {
          ...p,
          tasks: updatedTasks,
        };
      })
    );
    this.notificationService.show(`Statut de la tâche mis à jour vers « ${event.newStatus} »`, 'info');
  }

  onTaskDelete(event: { projectId: number; taskId: number }): void {
    this.projects.update((currentProjects) =>
      currentProjects.map((p) => {
        if (p.id !== event.projectId) {
          return p;
        }

        return {
          ...p,
          tasks: p.tasks.filter((t) => t.id !== event.taskId),
        };
      })
    );
    this.notificationService.show('Tâche supprimée avec succès', 'warning');
  }
}
