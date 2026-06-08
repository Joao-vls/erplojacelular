import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

interface MenuItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.css']
})
export class SidebarComponent {
  // Informações do rodapé da sidebar
  appVersion = signal('v.0.0');
  usuarioLogado = signal('joao.vls');

  // Itens do menu baseados no seu banco de dados e telas anteriores
  menuItems = signal<MenuItem[]>([
    { label: 'Loja', icon: '💲', route: '/dashboard' },
    { label: 'Estoque', icon: '📋', route: '/estoque' },
    { label: 'Venda', icon: '🤝', route: '/pdv' },
    { label: 'Clientes', icon: '👥', route: '/clientes' }
  ]);

  constructor(private router: Router) {}
}