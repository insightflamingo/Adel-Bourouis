import { Component, computed, effect, inject, input, OnInit, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../../../core/services/user.service';
import { User } from '../../../projects/models/user.model';
import { Task } from '../../../projects/models/task.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.css',
})
export class TaskForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);

  readonly taskInput = input<Task | null>(null, { alias: 'task' });

  readonly taskSubmit = output<Task>();
  readonly cancelEdit = output<void>();

  readonly isEditMode = computed<boolean>(() => !!this.taskInput());

  readonly users = signal<User[]>([]);

  readonly priorities: Array<Task['priority']> = ['Haute', 'Moyenne', 'Basse'];
  readonly statuses: Array<Task['status']> = ['En attente', 'En cours', 'Terminé'];

  readonly taskForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.maxLength(200)]],
    priority: ['Moyenne' as Task['priority'], [Validators.required]],
    status: ['En attente' as Task['status'], [Validators.required]],
    dueDate: ['', [Validators.required]],
    assigneeId: [null as number | null],
  });

  constructor() {
    effect(() => {
      const task = this.taskInput();
      if (task) {
        this.taskForm.patchValue({
          title: task.title,
          description: task.description || '',
          priority: task.priority,
          status: task.status,
          dueDate: task.dueDate || '',
          assigneeId: task.assigneeId ?? null,
        });
      } else {
        this.resetFormDefaults();
      }
    });
  }

  ngOnInit(): void {
    this.userService.getUsers().subscribe({
      next: (users) => this.users.set(users),
      error: (err) => console.error('Erreur lors de la récupération des utilisateurs :', err),
    });
  }

  resetFormDefaults(): void {
    this.taskForm.reset({
      title: '',
      description: '',
      priority: 'Moyenne',
      status: 'En attente',
      dueDate: '',
      assigneeId: null,
    });
  }

  isInvalid(controlName: string): boolean {
    const control = this.taskForm.get(controlName);
    return !!(control && control.invalid && control.touched);
  }

  hasError(controlName: string, errorKey: string): boolean {
    const control = this.taskForm.get(controlName);
    return !!(control && control.hasError(errorKey) && control.touched);
  }

  onSubmit(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      console.warn('Le formulaire contient des erreurs, soumission interrompue.');
      return;
    }

    const rawValue = this.taskForm.getRawValue();

    console.log('Données récupérées avec getRawValue() :', rawValue);

    const submittedTask: Task = {
      id: this.taskInput()?.id ?? Date.now(),
      title: rawValue.title,
      description: rawValue.description || undefined,
      priority: rawValue.priority,
      status: rawValue.status,
      dueDate: rawValue.dueDate || undefined,
      assigneeId:
        rawValue.assigneeId !== null && rawValue.assigneeId !== undefined
          ? Number(rawValue.assigneeId)
          : undefined,
    };

    console.log('Tâche soumise et émise au parent :', submittedTask);

    // 6. Transmettre les données au composant parent via output()
    this.taskSubmit.emit(submittedTask);

    // 5. Réinitialiser le formulaire après une soumission réussie
    this.resetFormDefaults();
  }

  onCancel(): void {
    this.resetFormDefaults();
    this.cancelEdit.emit();
  }
}
