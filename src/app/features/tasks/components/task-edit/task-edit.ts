import { Component, effect, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TaskForm } from '../task-form/task-form';
import { Project as ProjectService } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { Task } from '../../../projects/models/task.model';

@Component({
  selector: 'app-task-edit',
  standalone: true,
  imports: [TaskForm],
  templateUrl: './task-edit.html',
  styleUrl: './task-edit.css',
})
export class TaskEdit {
  readonly id = input.required<string>();
  readonly taskId = input.required<string>();

  private readonly projectService = inject(ProjectService);
  readonly taskService = inject(TaskService);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);

  readonly task = signal<Task | null>(null);
  readonly loading = signal<boolean>(false);

  constructor() {
    effect(() => {
      const projectId = Number(this.id());
      const targetTaskId = Number(this.taskId());
      if (!projectId || isNaN(projectId) || !targetTaskId || isNaN(targetTaskId)) {
        return;
      }

      this.loading.set(true);
      this.projectService.getProjectById(projectId).subscribe({
        next: (project) => {
          const found = (project.tasks || []).find((t) => Number(t.id) === targetTaskId) ?? null;
          this.task.set(found ? { ...found } : null);
          this.loading.set(false);
        },
        error: () => {
          this.task.set(null);
          this.loading.set(false);
        },
      });
    });
  }

  onTaskSubmit(updated: Task): void {
    const targetTaskId = Number(this.taskId());
    this.taskService.updateTask(targetTaskId, { ...updated, id: targetTaskId }).subscribe({
      next: (saved) => {
        this.notificationService.show(
          `Tâche « ${saved.title} » mise à jour avec succès !`,
          'success'
        );
        this.router.navigate(['/projects', this.id()]);
      },
      error: (err) => {
        console.error('Erreur lors de la mise à jour de la tâche :', err);
        this.notificationService.show(
          'Erreur lors de la mise à jour de la tâche.',
          'error'
        );
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/projects', this.id()]);
  }
}
