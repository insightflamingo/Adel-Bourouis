import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { TaskForm } from '../task-form/task-form';
import { TaskService } from '../../../../core/services/task.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { Task } from '../../../projects/models/task.model';

@Component({
  selector: 'app-task-create',
  standalone: true,
  imports: [TaskForm],
  templateUrl: './task-create.html',
  styleUrl: './task-create.css',
})
export class TaskCreate {
  readonly id = input.required<string>();

  readonly taskService = inject(TaskService);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);

  onTaskSubmit(task: Task): void {
    const projectId = Number(this.id());
    this.taskService.addTask(projectId, task).subscribe({
      next: (created) => {
        this.notificationService.show(
          `Tâche « ${created.title} » ajoutée au projet !`,
          'success'
        );
        this.router.navigate(['/projects', this.id()]);
      },
      error: (err) => {
        console.error("Erreur lors de l'ajout de la tâche :", err);
        this.notificationService.show(
          "Erreur lors de l'ajout de la tâche.",
          'error'
        );
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/projects', this.id()]);
  }
}
