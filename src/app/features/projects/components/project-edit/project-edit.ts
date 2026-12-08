import { Component, effect, inject, input, signal, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ProjectForm } from '../project-form/project-form';
import { Project as ProjectService } from '../../../../core/services/project.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { Project } from '../../models/project.model';
import { CanComponentDeactivate } from '../../../../core/guards/unsaved-changes.guard';

@Component({
  selector: 'app-project-edit',
  standalone: true,
  imports: [ProjectForm, RouterLink],
  templateUrl: './project-edit.html',
  styleUrl: './project-edit.css',
})
export class ProjectEdit implements CanComponentDeactivate {
  readonly id = input.required<string>();

  readonly projectService = inject(ProjectService);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly projectForm = viewChild(ProjectForm);

  readonly project = signal<Project | null>(null);

  hasUnsavedChanges(): boolean {
    return this.projectForm()?.hasUnsavedChanges() ?? false;
  }

  constructor() {
    effect(() => {
      const projectId = Number(this.id());
      if (!projectId || isNaN(projectId)) return;

      this.projectService.getProjectById(projectId).subscribe({
        next: (p) => this.project.set(p),
        error: () => this.project.set(null),
      });
    });
  }

  onProjectSubmit(updated: Project): void {
    this.projectService.updateProject(updated.id, updated).subscribe({
      next: (saved) => {
        this.projectForm()?.markSubmitted();
        this.notificationService.show(
          `Projet « ${saved.name} » mis à jour avec succès !`,
          'success'
        );
        this.router.navigate(['/projects', saved.id]);
      },
      error: (err) => {
        console.error('Erreur lors de la mise à jour du projet :', err);
        this.notificationService.show(
          'Erreur lors de la mise à jour du projet.',
          'error'
        );
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/projects', this.id()]);
  }
}
