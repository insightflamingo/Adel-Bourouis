import { Injectable, computed, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly favoriteIds = signal<number[]>([]);

  readonly count = computed<number>(() => this.favoriteIds().length);

  isFavorite(projectId: number): boolean {
    return this.favoriteIds().includes(projectId);
  }

  toggle(projectId: number): void {
    this.favoriteIds.update((current) => {
      if (current.includes(projectId)) {
        return current.filter((id) => id !== projectId);
      } else {
        return [...current, projectId];
      }
    });
  }

  getFavorites(): number[] {
    return this.favoriteIds();
  }
}
