import { Routes } from '@angular/router';
import { ProjectList } from './components/project-list/project-list';
import { ProjectCreate } from './features/projects/components/project-create/project-create';
import { ProjectDetails } from './features/projects/components/project-details/project-details';
import { ProjectEdit } from './features/projects/components/project-edit/project-edit';
import { TaskCreate } from './features/tasks/components/task-create/task-create';
import { TaskEdit } from './features/tasks/components/task-edit/task-edit';
import { UserList } from './components/user-list/user-list';
import { UserDetails } from './features/users/components/user-details/user-details';
import { FavoritesPage } from './features/favorites/components/favorites-page/favorites-page';
import { NotFound } from './shared/components/not-found/not-found';
import { adminGuard } from './core/guards/admin.guard';
import { unsavedChangesGuard } from './core/guards/unsaved-changes.guard';
import { projectResolver } from './features/projects/resolvers/project.resolver';

export const routes: Routes = [
  { path: '', redirectTo: 'projects', pathMatch: 'full' },
  { path: 'projects', component: ProjectList },
  {
    path: 'projects/new',
    component: ProjectCreate,
    canDeactivate: [unsavedChangesGuard],
  },
  {
    path: 'projects/:id',
    component: ProjectDetails,
    resolve: { project: projectResolver },
    runGuardsAndResolvers: 'always',
    children: [
      { path: 'tasks/new', component: TaskCreate },
      { path: 'tasks/:taskId/edit', component: TaskEdit },
    ],
  },
  {
    path: 'projects/:id/edit',
    component: ProjectEdit,
    canDeactivate: [unsavedChangesGuard],
  },
  { path: 'users', component: UserList },
  { path: 'users/:id', component: UserDetails },
  { path: 'favorites', component: FavoritesPage },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadChildren: () =>
      import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  { path: '**', component: NotFound },
];
