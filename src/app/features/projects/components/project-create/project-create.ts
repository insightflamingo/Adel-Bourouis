import { Component, inject, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ProjectForm } from '../project-form/project-form';
import { Project as ProjectService } from '../../../../core/services/project.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { Project } from '../../models/project.model';
import { CanComponentDeactivate } from '../../../../core/guards/unsaved-changes.guard';

@Component({
  selector: 'app-project-create',
  standalone: true,
  imports: [ProjectForm, RouterLink],
  templateUrl: './project-create.html',
  styleUrl: './project-create.css',
})
export class ProjectCreate implements CanComponentDeactivate {
  readonly projectService = inject(ProjectService);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly projectForm = viewChild(ProjectForm);

  hasUnsavedChanges(): boolean {
    return this.projectForm()?.hasUnsavedChanges() ?? false;
  }

  onProjectSubmit(project: Project): void {
    this.projectService.addProject(project).subscribe({
      next: (created) => {
        this.projectForm()?.markSubmitted();
        this.notificationService.show(
          `Projet « ${created.name} » créé avec succès !`,
          'success'
        );
        this.router.navigate(['/projects']);
      },
      error: (err) => {
        console.error('Erreur lors de la création du projet :', err);
        this.notificationService.show(
          'Erreur lors de la création du projet.',
          'error'
        );
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/projects']);
  }
}
