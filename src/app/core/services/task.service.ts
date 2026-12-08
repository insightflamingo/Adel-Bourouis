import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, finalize, map, switchMap, tap, throwError } from 'rxjs';
import { Project as ProjectModel } from '../../features/projects/models/project.model';
import { Task } from '../../features/projects/models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly http = inject(HttpClient);
  private readonly projectsUrl = 'http://localhost:3000/projects';

  readonly saving = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly refreshTrigger = signal<number>(0);

  /**
   * Ajoute une tâche dans le tableau `tasks` du projet ciblé dans db.json.
   */
  addTask(projectId: number, task: Task): Observable<Task> {
    this.saving.set(true);
    this.error.set(null);
    return this.http.get<ProjectModel>(`${this.projectsUrl}/${projectId}`).pipe(
      switchMap((project) => {
        const updatedTasks = [...(project.tasks || []), task];
        return this.http.patch<ProjectModel>(`${this.projectsUrl}/${projectId}`, {
          tasks: updatedTasks,
        });
      }),
      map(() => ({ ...task, id: Number(task.id) })),
      tap(() => this.refreshTrigger.update((v) => v + 1)),
      catchError((err) => {
        this.error.set(err.message || "Erreur lors de l'ajout de la tâche");
        return throwError(() => err);
      }),
      finalize(() => this.saving.set(false))
    );
  }

  /**
   * Met à jour une tâche existante en recherchant son projet parent dans db.json.
   */
  updateTask(id: number, task: Task): Observable<Task> {
    this.saving.set(true);
    this.error.set(null);
    return this.http.get<ProjectModel[]>(this.projectsUrl).pipe(
      switchMap((projects) => {
        const targetProject = projects.find((p) =>
          (p.tasks || []).some((t) => Number(t.id) === Number(id))
        );

        if (!targetProject) {
          return throwError(() => new Error(`Tâche #${id} introuvable dans db.json`));
        }

        const updatedTasks = (targetProject.tasks || []).map((t) =>
          Number(t.id) === Number(id) ? { ...task, id: Number(id) } : t
        );

        return this.http.patch<ProjectModel>(`${this.projectsUrl}/${targetProject.id}`, {
          tasks: updatedTasks,
        });
      }),
      map(() => ({ ...task, id: Number(id) })),
      tap(() => this.refreshTrigger.update((v) => v + 1)),
      catchError((err) => {
        this.error.set(err.message || `Erreur lors de la mise à jour de la tâche #${id}`);
        return throwError(() => err);
      }),
      finalize(() => this.saving.set(false))
    );
  }
}
