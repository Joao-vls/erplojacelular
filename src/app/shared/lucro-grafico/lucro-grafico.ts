import { Component, computed, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType, Chart } from 'chart.js'; 
import { 
  BarController, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Legend, 
  Tooltip 
} from 'chart.js';

// Registro global do Chart.js
Chart.register(BarController, CategoryScale, LinearScale, BarElement, Legend, Tooltip);

// Mantida apenas como estrutura auxiliar local para o mapeamento do Chart
interface DadosMensais {
  mes: string;
  vendas: number;
  gastos: number;
}

@Component({
  selector: 'app-lucro-grafico',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './lucro-grafico.html',
  styleUrls: ['./lucro-grafico.css']
})
export class LucroGrafico implements OnInit {
  @ViewChild(BaseChartDirective) chart: BaseChartDirective | undefined;

  public anoSelecionado = signal<number>(2026);
  public tipoFiltro = signal<string>('Mensal');

  // Estado reativo contendo os dados estruturados para o gráfico
  private dadosBrutosDoBanco = signal<DadosMensais[]>([]);

  public barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: { color: '#ffffff', font: { family: 'Inter', size: 12 } }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#ffffff', font: { size: 11 } }
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: {
          color: '#94a3b8',
          callback: (value) => Number(value).toLocaleString('pt-BR')
        }
      }
    }
  };

  public barChartType: ChartType = 'bar';

  // Computed que reconstrói os datasets do gráfico sempre que os dados brutos mudarem
  public barChartData = computed<ChartData<'bar'>>(() => {
    const dados = this.dadosBrutosDoBanco();
    
    const labels = dados.map(d => d.mes);
    const datasetVendas = dados.map(d => d.vendas);
    const datasetGastos = dados.map(d => d.gastos);
    const datasetLucro = dados.map(d => d.vendas - d.gastos);

    return {
      labels: labels,
      datasets: [
        { 
          label: 'Vendas', 
          data: datasetVendas, 
          backgroundColor: '#3b82f6', 
          borderRadius: 4
        },
        { 
          label: 'Gastos', 
          data: datasetGastos, 
          backgroundColor: '#991b1b', 
          borderRadius: 4
        },
        { 
          label: 'Lucro', 
          data: datasetLucro, 
          backgroundColor: '#a3e635', 
          borderRadius: 4
        }
      ]
    };
  });

  ngOnInit(): void {
    this.buscarDadosFinanceiros();
  }

  /**
   * Simula a busca e o agrupamento mensal baseado nos seus modelos do banco de dados 
   * (Somatório de Venda.valorTotal e somatório de MovimentacaoCaixa.valor onde tipo = SAIDA)
   */
  private buscarDadosFinanceiros(): void {
    const mockBancoPostgres: DadosMensais[] = [
      { mes: 'Jan', vendas: 4000, gastos: 2500 },
      { mes: 'Fev', vendas: 3200, gastos: 1800 },
      { mes: 'Mar', vendas: 2200, gastos: 1200 },
      { mes: 'Abr', vendas: 8000, gastos: 4000 },
      { mes: 'Mai', vendas: 5200, gastos: 9000 }, 
      { mes: 'Jun', vendas: 6000, gastos: 4000 },
      { mes: 'Jul', vendas: 7000, gastos: 5000 },
      { mes: 'Ago', vendas: 5000, gastos: 3000 },
      { mes: 'Set', vendas: 6000, gastos: 2000 },
      { mes: 'Out', vendas: 8000, gastos: 5000 },
      { mes: 'Nov', vendas: 9000, gastos: 16000 }, 
      { mes: 'Dez', vendas: 17000, gastos: 5000 }
    ];

    this.dadosBrutosDoBanco.set(mockBancoPostgres);
  }
}