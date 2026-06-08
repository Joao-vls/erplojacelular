import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucroGrafico } from "../lucro-grafico/lucro-grafico";
import { GastosComponent } from "../gastos/gastos";
import { Vendas } from "../vendas/vendas";



@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    LucroGrafico,
    GastosComponent,
    Vendas
],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class Dashboard {
  // Este componente serve como o orquestrador/layout principal da sua aplicação financeira
}