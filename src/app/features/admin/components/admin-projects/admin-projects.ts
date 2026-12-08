import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Project as ProjectService } from '../../../../core/services/project.service';
import { Project } from '../../../projects/models/project.model';

@Component({
  selector: 'app-admin-projects',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-projects.html',
  styleUrl: './admin-projects.css',
})
export class AdminProjects {
  readonly projectService = inject(ProjectService);
  readonly projects = signal<Project[]>([]);

  constructor() {
    this.projectService.getProjects().subscribe((p) => this.projects.set(p));
  }
}
