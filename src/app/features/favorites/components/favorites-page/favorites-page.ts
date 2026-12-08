import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavoritesService } from '../../../../core/services/favorites.service';
import { Project as ProjectService } from '../../../../core/services/project.service';
import { UserService } from '../../../../core/services/user.service';
import { Project } from '../../../projects/models/project.model';
import { User } from '../../../projects/models/user.model';
import { ProjectCard } from '../../../../components/project-card/project-card';
import { RecentProjectsService } from '../../../../core/services/recent-projects.service';

@Component({
  selector: 'app-favorites-page',
  standalone: true,
  imports: [RouterLink, ProjectCard],
  templateUrl: './favorites-page.html',
  styleUrl: './favorites-page.css',
})
export class FavoritesPage {
  readonly favoritesService = inject(FavoritesService);
  readonly projectService = inject(ProjectService);
  private readonly userService = inject(UserService);
  private readonly recentProjectsService = inject(RecentProjectsService);

  private readonly projects = signal<Project[]>([]);
  readonly users = signal<User[]>([]);

  readonly favoriteProjects = computed<Project[]>(() =>
    this.projects().filter((p) => this.favoritesService.isFavorite(p.id))
  );

  constructor() {
    this.projectService.getProjects().subscribe((projects) => {
      this.projects.set(projects);
    });

    this.userService.getUsers().subscribe((users) => {
      this.users.set(users);
    });
  }

  onProjectSelected(project: Project): void {
    this.recentProjectsService.addProject(project);
    this.recentProjectsService.openSidebar();
  }
}
