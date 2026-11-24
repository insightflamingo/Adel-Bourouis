import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, tap, throwError } from 'rxjs';
import { User } from '../../features/projects/models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/users';

  readonly id: number = Math.floor(Math.random() * 10000);

  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  constructor() {
    console.log(`[UserService] Instance créée avec l'identifiant : ${this.id}`);
  }

  getUsers(): Observable<User[]> {
    this.loading.set(true);
    this.error.set(null);
    return this.http.get<User[]>(this.apiUrl).pipe(
      map((users) => users.map((u) => ({ ...u, id: Number(u.id) }))),
      tap(() => this.loading.set(false)),
      catchError((err) => {
        this.loading.set(false);
        this.error.set(err.message || 'Erreur lors du chargement des utilisateurs');
        return throwError(() => err);
      })
    );
  }

  getUserById(id: number): Observable<User> {
    this.loading.set(true);
    this.error.set(null);
    return this.http.get<User>(`${this.apiUrl}/${id}`).pipe(
      map((u) => ({ ...u, id: Number(u.id) })),
      tap(() => this.loading.set(false)),
      catchError((err) => {
        this.loading.set(false);
        this.error.set(err.message || `Erreur lors du chargement de l'utilisateur ${id}`);
        return throwError(() => err);
      })
    );
  }
}
