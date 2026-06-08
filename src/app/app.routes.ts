import { Routes } from '@angular/router';

export const routes: Routes = [
  // Rota padrão: redireciona para o dashboard ou deixa vazio
  { 
    path: '', 
    redirectTo: 'dashboard', 
    pathMatch: 'full' 
  },
    { 
    path: 'dashboard', 
    loadComponent: () => import('./shared/dashboard/dashboard').then(m => m.Dashboard) 
  },
  { 
    path: 'estoque', 
    loadComponent: () => import('./shared/estoque/estoque').then(m => m.Estoque) 
  },
  { 
    path: 'pdv', 
    loadComponent: () => import('./shared/pdv/pdv').then(m => m.Pdv) 
  },
    { 
    path: 'clientes', 
    loadComponent: () => import('./shared/clientes/clientes').then(m => m.Clientes) 
  },
];