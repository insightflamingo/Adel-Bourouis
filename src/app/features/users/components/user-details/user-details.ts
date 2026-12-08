import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';
import { Project as ProjectService } from '../../../../core/services/project.service';
import { User } from '../../../projects/models/user.model';
import { Project } from '../../../projects/models/project.model';
import { Task } from '../../../projects/models/task.model';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';

@Component({
  selector: 'app-user-details',
  standalone: true,
  imports: [CommonModule, RouterLink, InitialsPipe],
  templateUrl: './user-details.html',
  styleUrl: './user-details.css',
})
export class UserDetails {
  readonly id = input.required<string>();

  readonly userService = inject(UserService);
  private readonly projectService = inject(ProjectService);

  readonly user = signal<User | null>(null);
  private readonly projects = signal<Project[]>([]);

  readonly assignedProjects = computed<Array<{ project: Project; tasks: Task[] }>>(() => {
    const uid = Number(this.id());
    if (!uid || isNaN(uid)) return [];
    return this.projects()
      .map((project) => ({
        project,
        tasks: (project.tasks || []).filter(
          (t) => t.assigneeId !== undefined && Number(t.assigneeId) === uid
        ),
      }))
      .filter((group) => group.tasks.length > 0);
  });

  constructor() {
    this.projectService.getProjects().subscribe((projects) => {
      this.projects.set(projects);
    });

    effect(() => {
      const userId = Number(this.id());
      if (!userId || isNaN(userId)) return;

      this.userService.getUserById(userId).subscribe({
        next: (u) => this.user.set(u),
        error: () => this.user.set(null),
      });
    });
  }
}
