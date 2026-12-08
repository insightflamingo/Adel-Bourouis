import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Project as ProjectService } from '../../../../core/services/project.service';
import { UserService } from '../../../../core/services/user.service';
import { Project } from '../../../projects/models/project.model';
import { User } from '../../../projects/models/user.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
})
export class AdminDashboard {
  private readonly projectService = inject(ProjectService);
  private readonly userService = inject(UserService);

  readonly projects = signal<Project[]>([]);
  readonly users = signal<User[]>([]);

  readonly totalTasks = computed<number>(() =>
    this.projects().reduce((sum, p) => sum + (p.tasks?.length ?? 0), 0)
  );

  readonly activeUsersCount = computed<number>(() =>
    this.users().filter((u) => u.active).length
  );

  constructor() {
    this.projectService.getProjects().subscribe((p) => this.projects.set(p));
    this.userService.getUsers().subscribe((u) => this.users.set(u));
  }
}
