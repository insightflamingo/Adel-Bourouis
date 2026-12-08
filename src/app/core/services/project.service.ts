import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, finalize, map, tap, throwError } from 'rxjs';
import { Project as ProjectModel } from '../../features/projects/models/project.model';

@Injectable({ providedIn: 'root' })
export class Project {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/projects';

  readonly id: number = Math.floor(Math.random() * 10000);

  readonly loading = signal<boolean>(false);
  readonly saving = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  constructor() {
    console.log(`[ProjectService] Instance créée avec l'identifiant : ${this.id}`);
  }

  private normalizeProject(p: ProjectModel): ProjectModel {
    return {
      ...p,
      id: Number(p.id),
      tasks: (p.tasks || []).map((t) => ({
        ...t,
        id: Number(t.id),
        assigneeId:
          t.assigneeId !== undefined && t.assigneeId !== null
            ? Number(t.assigneeId)
            : undefined,
      })),
    };
  }

  getProjects(): Observable<ProjectModel[]> {
    this.loading.set(true);
    this.error.set(null);
    return this.http.get<ProjectModel[]>(this.apiUrl).pipe(
      map((projects) => projects.map((p) => this.normalizeProject(p))),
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
      map((p) => this.normalizeProject(p)),
      tap(() => this.loading.set(false)),
      catchError((err) => {
        this.loading.set(false);
        this.error.set(err.message || `Erreur lors du chargement du projet ${id}`);
        return throwError(() => err);
      })
    );
  }

  addProject(project: ProjectModel): Observable<ProjectModel> {
    this.saving.set(true);
    this.error.set(null);
    return this.http.post<ProjectModel>(this.apiUrl, project).pipe(
      map((created) => this.normalizeProject(created)),
      catchError((err) => {
        this.error.set(err.message || "Erreur lors de l'ajout du projet");
        return throwError(() => err);
      }),
      finalize(() => this.saving.set(false))
    );
  }

  updateProject(id: number, project: ProjectModel): Observable<ProjectModel> {
    this.saving.set(true);
    this.error.set(null);
    return this.http.patch<ProjectModel>(`${this.apiUrl}/${id}`, project).pipe(
      map((updated) => this.normalizeProject(updated)),
      catchError((err) => {
        this.error.set(err.message || `Erreur lors de la mise à jour du projet ${id}`);
        return throwError(() => err);
      }),
      finalize(() => this.saving.set(false))
    );
  }
}

export { Project as ProjectService };
