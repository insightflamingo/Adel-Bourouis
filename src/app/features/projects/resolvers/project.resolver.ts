import { inject } from '@angular/core';
import { ResolveFn, Router } from '@angular/router';
import { EMPTY, catchError } from 'rxjs';
import { Project as ProjectService } from '../../../core/services/project.service';
import { Project } from '../models/project.model';

export const projectResolver: ResolveFn<Project> = (route) => {
  const projectService = inject(ProjectService);
  const router = inject(Router);

  const id = Number(route.paramMap.get('id'));
  if (!id || isNaN(id)) {
    router.navigate(['/404']);
    return EMPTY;
  }

  return projectService.getProjectById(id).pipe(
    catchError(() => {
      router.navigate(['/404']);
      return EMPTY;
    })
  );
};
