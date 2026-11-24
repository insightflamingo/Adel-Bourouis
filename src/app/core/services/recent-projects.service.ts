import { Injectable, computed, signal } from '@angular/core';
import { Project as ProjectModel } from '../../features/projects/models/project.model';

@Injectable({ providedIn: 'root' })
export class RecentProjectsService {
  private readonly projectsSignal = signal<ProjectModel[]>([]);
  readonly isSidebarOpen = signal<boolean>(false);

  // Signal en lecture seule contenant les 5 derniers projets consultés (sans doublon)
  readonly recentProjects = this.projectsSignal.asReadonly();
  readonly count = computed<number>(() => this.projectsSignal().length);

  addProject(project: ProjectModel): void {
    this.projectsSignal.update((list) => {
      // Filtrer pour éliminer tout doublon
      const filtered = list.filter((p) => p.id !== project.id);
      // Placer en tête et limiter à 5
      return [project, ...filtered].slice(0, 5);
    });
  }

  toggleSidebar(): void {
    this.isSidebarOpen.update((open) => !open);
  }

  openSidebar(): void {
    this.isSidebarOpen.set(true);
  }

  closeSidebar(): void {
    this.isSidebarOpen.set(false);
  }

  clear(): void {
    this.projectsSignal.set([]);
  }
}
