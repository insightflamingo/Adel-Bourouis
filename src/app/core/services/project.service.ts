import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, tap, throwError } from 'rxjs';
import { Project as ProjectModel } from '../../features/projects/models/project.model';

@Injectable({ providedIn: 'root' })
export class Project {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/projects';

  readonly id: number = Math.floor(Math.random() * 10000);

  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  constructor() {
    console.log(`[ProjectService] Instance créée avec l'identifiant : ${this.id}`);
  }

  getProjects(): Observable<ProjectModel[]> {
    this.loading.set(true);
    this.error.set(null);
    return this.http.get<ProjectModel[]>(this.apiUrl).pipe(
      map((projects) =>
        projects.map((p) => ({
          ...p,
          id: Number(p.id),
          tasks: (p.tasks || []).map((t) => ({
            ...t,
            id: Number(t.id),
            assigneeId: t.assigneeId !== undefined && t.assigneeId !== null ? Number(t.assigneeId) : undefined,
          })),
        }))
      ),
      tap(() => this.loading.set(false)),
      catchError((err) => {
        this.loading.set(false);
        this.error.set(err.message || 'Erreur lors du chargement des projets');
        return throwError(() => err);
      })
    );
  }

  getProjectById(id: number): Observable<ProjectModel> {
    this.loading.set(true);
    this.error.set(null);
    return this.http.get<ProjectModel>(`${this.apiUrl}/${id}`).pipe(
      map((p) => ({
        ...p,
        id: Number(p.id),
        tasks: (p.tasks || []).map((t) => ({
          ...t,
          id: Number(t.id),
          assigneeId: t.assigneeId !== undefined && t.assigneeId !== null ? Number(t.assigneeId) : undefined,
        })),
      })),
      tap(() => this.loading.set(false)),
      catchError((err) => {
        this.loading.set(false);
        this.error.set(err.message || `Erreur lors du chargement du projet ${id}`);
        return throwError(() => err);
      })
    );
  }
}

export { Project as ProjectService };
