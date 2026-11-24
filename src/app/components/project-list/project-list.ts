import { Component, computed, HostListener, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Project as ProjectService } from '../../core/services/project.service';
import { UserService } from '../../core/services/user.service';
import { Project as ProjectModel } from '../../features/projects/models/project.model';
import { Task as TaskModel } from '../../features/projects/models/task.model';
import { User } from '../../features/projects/models/user.model';
import { ProjectCard } from '../project-card/project-card';
import { RecentProjectsService } from '../../core/services/recent-projects.service';
import { NotificationService } from '../../core/services/notification.service';
import { ProjectForm } from '../../features/projects/components/project-form/project-form';
import { TaskForm } from '../../features/tasks/components/task-form/task-form';

@Component({
  imports: [ProjectCard, FormsModule, ProjectForm, TaskForm],
  selector: 'app-project-list',
  styleUrl: './project-list.css',
  templateUrl: './project-list.html',
})
export class ProjectList {
  readonly projectService = inject(ProjectService);
  protected readonly userService = inject(UserService);
  private readonly recentProjectsService = inject(RecentProjectsService);
  private readonly notificationService = inject(NotificationService);

  protected readonly projects = signal<ProjectModel[]>([]);
  readonly users = signal<User[]>([]);

  // Contrôle des fenêtres modales pour les formulaires
  readonly isProjectFormModalOpen = signal<boolean>(false);
  readonly isTaskFormModalOpen = signal<boolean>(false);
  readonly selectedProjectForEdit = signal<ProjectModel | null>(null);
  readonly selectedTaskForEdit = signal<TaskModel | null>(null);
  readonly selectedProjectIdForTask = signal<number | null>(null);

  constructor() {
    console.log(`[ProjectList] ProjectService id : ${this.projectService.id}`);

    this.projectService.getProjects().subscribe(projects => {
      this.projects.set(projects);
    });

    this.userService.getUsers().subscribe(users => {
      this.users.set(users);
    });
  }

  readonly searchQuery = signal('');

  readonly filteredProjects = computed<ProjectModel[]>(() => {
    const query = this.searchQuery().trim().toLowerCase();

    if (!query) {
      return this.projects();
    }

    return this.projects().filter((project) =>
      project.name.toLowerCase().includes(query)
    );
  });

  @HostListener('window:keydown.escape')
  onEscapeKey(): void {
    if (this.isProjectFormModalOpen()) {
      this.closeProjectFormModal();
    }
    if (this.isTaskFormModalOpen()) {
      this.closeTaskFormModal();
    }
  }

  onProjectSelected(project: ProjectModel): void {
    this.recentProjectsService.addProject(project);
    this.recentProjectsService.openSidebar();
  }

  openNewProjectModal(): void {
    this.selectedProjectForEdit.set(null);
    this.isProjectFormModalOpen.set(true);
  }

  openEditProjectModal(project: ProjectModel): void {
    this.selectedProjectForEdit.set(project);
    this.isProjectFormModalOpen.set(true);
  }

  closeProjectFormModal(): void {
    this.isProjectFormModalOpen.set(false);
    this.selectedProjectForEdit.set(null);
  }

  onProjectSaved(savedProject: ProjectModel): void {
    this.projects.update((current) => {
      const exists = current.some((p) => p.id === savedProject.id);
      if (exists) {
        return current.map((p) => (p.id === savedProject.id ? savedProject : p));
      } else {
        return [savedProject, ...current];
      }
    });
    this.notificationService.show(`Projet « ${savedProject.name} » enregistré avec succès !`, 'success');
    this.closeProjectFormModal();
  }

  openNewTaskModal(projectId?: number): void {
    this.selectedTaskForEdit.set(null);
    this.selectedProjectIdForTask.set(projectId ?? null);
    this.isTaskFormModalOpen.set(true);
  }

  openEditTaskModal(event: { task: TaskModel; projectId?: number }): void {
    this.selectedTaskForEdit.set(event.task);
    this.selectedProjectIdForTask.set(event.projectId ?? null);
    this.isTaskFormModalOpen.set(true);
  }

  closeTaskFormModal(): void {
    this.isTaskFormModalOpen.set(false);
    this.selectedTaskForEdit.set(null);
    this.selectedProjectIdForTask.set(null);
  }

  onTaskSaved(savedTask: TaskModel): void {
    this.projects.update((current) => {
      if (current.length === 0) return current;

      let taskFound = false;
      const updated = current.map((p) => {
        const exists = (p.tasks || []).some((t) => t.id === savedTask.id);
        if (exists) {
          taskFound = true;
          return {
            ...p,
            tasks: p.tasks.map((t) => (t.id === savedTask.id ? savedTask : t)),
          };
        }
        return p;
      });

      if (taskFound) {
        return updated;
      }

      const targetId = this.selectedProjectIdForTask() ?? current[0].id;
      return updated.map((p) =>
        p.id === targetId ? { ...p, tasks: [...p.tasks, savedTask] } : p
      );
    });
    this.notificationService.show(`Tâche « ${savedTask.title} » enregistrée avec succès !`, 'success');
    this.closeTaskFormModal();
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
