import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../../../core/services/user.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { emailExistsValidator } from '../../../../shared/validators/email-exists.validator';
import { ShowErrorDirective } from '../../../../shared/directives/show-error.directive';

export interface ProjectComment {
  id: number;
  author: string;
  email: string;
  content: string;
  createdAt: Date;
}

@Component({
  selector: 'app-comment-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ShowErrorDirective],
  templateUrl: './comment-form.html',
  styleUrl: './comment-form.css',
})
export class CommentForm {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly notificationService = inject(NotificationService);

  readonly comments = signal<ProjectComment[]>([]);

  readonly commentForm: FormGroup = this.fb.group({
    author: ['', [Validators.required]],
    email: [
      '',
      [Validators.required, Validators.email],
      [emailExistsValidator(this.userService)],
    ],
    content: ['', [Validators.required, Validators.minLength(10)]],
  });

  hasError(controlName: string, errorKey: string): boolean {
    const control = this.commentForm.get(controlName);
    return !!(control && control.hasError(errorKey) && (control.touched || control.dirty));
  }

  onSubmit(): void {
    if (this.commentForm.invalid || this.commentForm.pending) {
      this.commentForm.markAllAsTouched();
      return;
    }

    const { author, email, content } = this.commentForm.getRawValue();
    const newComment: ProjectComment = {
      id: Date.now(),
      author,
      email,
      content,
      createdAt: new Date(),
    };

    this.comments.update((list) => [newComment, ...list]);
    this.notificationService.show('Commentaire ajouté avec succès !', 'success');
    this.commentForm.reset();
  }
}
