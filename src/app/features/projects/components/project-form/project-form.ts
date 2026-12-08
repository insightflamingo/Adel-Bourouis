import { Component, computed, effect, input, output, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm, NgModel } from '@angular/forms';
import { Project } from '../../models/project.model';

export type ProjectFormData = {
  id?: number;
  name: string;
  description: string;
  status: 'En attente' | 'En cours' | 'Terminé';
  startDate: string;
  budget: number | null;
  tasks?: Project['tasks'];
};

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './project-form.html',
  styleUrl: './project-form.css',
})
export class ProjectForm {
  readonly projectInput = input<Project | null>(null, { alias: 'project' });
  readonly isSaving = input<boolean>(false);
  readonly submitError = input<string | null>(null);

  readonly projectSubmit = output<Project>();
  readonly cancelEdit = output<void>();

  readonly isEditMode = computed<boolean>(() => !!this.projectInput());

  private readonly formRef = viewChild<NgForm>('projectForm');
  private submitted = false;

  hasUnsavedChanges(): boolean {
    return !!(this.formRef()?.dirty && !this.submitted);
  }

  markSubmitted(): void {
    this.submitted = true;
  }

  formData: ProjectFormData = {
    name: '',
    description: '',
    status: 'En attente',
    startDate: '',
    budget: null,
    tasks: [],
  };

  readonly statuses: Array<'En attente' | 'En cours' | 'Terminé'> = [
    'En attente',
    'En cours',
    'Terminé',
  ];

  constructor() {
    effect(() => {
      const p = this.projectInput();
      if (p) {
        this.formData = {
          id: p.id,
          name: p.name,
          description: p.description,
          status: p.status,
          startDate: p.startDate,
          budget: p.budget,
          tasks: p.tasks ? [...p.tasks] : [],
        };
      } else {
        this.resetFormData();
      }
    });
  }

  resetFormData(): void {
    this.formData = {
      name: '',
      description: '',
      status: 'En attente',
      startDate: '',
      budget: null,
      tasks: [],
    };
  }

  isFieldInvalid(model: NgModel): boolean {
    return !!(model.invalid && (model.touched || model.dirty));
  }

  isFieldValid(model: NgModel): boolean {
    return !!(model.valid && (model.touched || model.dirty));
  }

  onSubmit(form: NgForm): void {
    if (!form.valid || this.isSaving()) {
      console.warn('Le formulaire est invalide ou en cours de sauvegarde.');
      return;
    }

    const submittedProject: Project = {
      id: this.formData.id ?? Date.now(),
      name: this.formData.name,
      description: this.formData.description,
      status: this.formData.status,
      startDate: this.formData.startDate,
      budget: Number(this.formData.budget) || 0,
      tasks: this.formData.tasks ?? [],
    };

    this.projectSubmit.emit(submittedProject);
  }

  onReset(form: NgForm): void {
    form.resetForm();
    this.resetFormData();
    this.cancelEdit.emit();
  }

  onClose(form?: NgForm): void {
    if (form) {
      form.resetForm();
    }
    this.resetFormData();
    this.cancelEdit.emit();
  }
}
