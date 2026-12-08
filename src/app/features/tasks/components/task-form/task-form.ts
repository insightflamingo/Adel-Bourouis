import { Component, computed, effect, inject, input, OnInit, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../../../core/services/user.service';
import { User } from '../../../projects/models/user.model';
import { Task } from '../../../projects/models/task.model';
import {
  completedTaskRequiresDueDateValidator,
  futureOrTodayDateValidator,
  noWhitespaceValidator,
} from '../../../../shared/validators/task.validators';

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
  readonly isSaving = input<boolean>(false);
  readonly submitError = input<string | null>(null);

  readonly taskSubmit = output<Task>();
  readonly cancelEdit = output<void>();

  readonly isEditMode = computed<boolean>(() => !!this.taskInput());

  readonly users = signal<User[]>([]);

  readonly priorities: Array<Task['priority']> = ['Haute', 'Moyenne', 'Basse'];
  readonly statuses: Array<Task['status']> = ['En attente', 'En cours', 'Terminé'];

  readonly taskForm: FormGroup = this.fb.group(
    {
      title: ['', [Validators.required, Validators.minLength(3), noWhitespaceValidator()]],
      description: ['', [Validators.maxLength(200)]],
      priority: ['Moyenne' as Task['priority'], [Validators.required]],
      status: ['En attente' as Task['status'], [Validators.required]],
      dueDate: ['', [Validators.required, futureOrTodayDateValidator()]],
      assigneeId: [null as number | null],
    },
    {
      validators: [completedTaskRequiresDueDateValidator()],
    }
  );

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

  isValid(controlName: string): boolean {
    const control = this.taskForm.get(controlName);
    return !!(control && control.valid && (control.touched || control.dirty));
  }

  hasError(controlName: string, errorKey: string): boolean {
    const control = this.taskForm.get(controlName);
    return !!(control && control.hasError(errorKey) && control.touched);
  }

  hasGroupError(errorKey: string): boolean {
    const statusTouched = this.taskForm.get('status')?.touched;
    const dueDateTouched = this.taskForm.get('dueDate')?.touched;
    return !!(
      this.taskForm.hasError(errorKey) &&
      (statusTouched || dueDateTouched || this.taskForm.touched)
    );
  }

  onSubmit(): void {
    if (this.taskForm.invalid || this.isSaving()) {
      this.taskForm.markAllAsTouched();
      console.warn('Le formulaire contient des erreurs ou est en cours de sauvegarde.');
      return;
    }

    const rawValue = this.taskForm.getRawValue();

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

    // 6. Transmettre les données au composant parent via output()
    this.taskSubmit.emit(submittedTask);
  }

  onCancel(): void {
    this.resetFormDefaults();
    this.cancelEdit.emit();
  }
}
