import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatusVenda } from '../../enum/status-venda';
import { ItemVenda } from '../../models/item-venda';
import { Produto } from '../../models/produto';
import { Venda } from '../../models/venda';

interface VendaDia {
  data: Date;
  quantidade: number; // SUM(quantidade) de todos os itens do dia
  produtos: string[];  
  classeCor: string;
}

interface MesGrafico {
  nome: string;
  dias: VendaDia[];
}

@Component({
  selector: 'app-vendas',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './vendas.html',
  styleUrls: ['./vendas.css']
})
export class Vendas implements OnInit {
  public anoSelecionado = signal<number>(2026);
  public listaAnos = signal<number[]>([2026, 2027, 2028, 2029]);
  public dadosGrafico = signal<MesGrafico[]>([]);

  // Pool de produtos baseado estritamente na assinatura do seu modelo Produto oficial
  private poolProdutos: Produto[] = [
    { id: 1, nome: 'Fone modelo 7899', codigo: 'F7899', valorCompra: 100.00, valorVenda: 200.00, estoque: 20 },
    { id: 2, nome: 'celular', codigo: 'CEL01', valorCompra: 1500.00, valorVenda: 2200.00, estoque: 20 },
    { id: 3, nome: 'Iphone modelo 5478', codigo: 'IP5478', valorCompra: 3500.00, valorVenda: 4400.00, estoque: 20 },
    { id: 4, nome: 'Iphone modelo 8799', codigo: 'IP8799', valorCompra: 3500.00, valorVenda: 4400.00, estoque: 20 },
    { id: 5, nome: 'Realme modelo 7899', codigo: 'RM7899', valorCompra: 3500.00, valorVenda: 4400.00, estoque: 20 },
    { id: 6, nome: 'Realme modelo 887', codigo: 'RM887', valorCompra: 3500.00, valorVenda: 4400.00, estoque: 20 },
    { id: 7, nome: 'Carregador modelo 887', codigo: 'CAR887', valorCompra: 200.00, valorVenda: 400.00, estoque: 20 },
    { id: 8, nome: 'Xiaomi modelo 221', codigo: 'XI221', valorCompra: 3500.00, valorVenda: 4400.00, estoque: 20 }
  ];

  ngOnInit(): void {
    this.gerarDadosDoAno(this.anoSelecionado());
  }

  public alterarAno(ano: number): void {
    this.anoSelecionado.set(ano);
    this.gerarDadosDoAno(ano);
  }

  private gerarDadosDoAno(ano: number): void {
    const nomesMeses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    const estruturaAno: MesGrafico[] = [];
    let contadorVendaId = 1;
    let contadorItemVendaId = 1;

    for (let mes = 0; mes < 12; mes++) {
      const diasDoMes: VendaDia[] = [];
      const totalDias = new Date(ano, mes + 1, 0).getDate();

      for (let dia = 1; dia <= totalDias; dia++) {
        const semente = Math.random();
        
        let totalItensDoDia = 0;
        const stringsTooltip: string[] = [];

        let metaMinima = 0;
        let metaMaxima = 0;

        if (semente > 0.95) { metaMinima = 15; metaMaxima = 22; }      // v-mais15
        else if (semente > 0.87) { metaMinima = 11; metaMaxima = 14; } // v-ate14
        else if (semente > 0.75) { metaMinima = 6; metaMaxima = 10; }  // v-ate10
        else if (semente > 0.55) { metaMinima = 3; metaMaxima = 5; }   // v-ate5
        else if (semente > 0.35) { metaMinima = 1; metaMaxima = 2; }   // v-ate2
        else { metaMinima = 0; metaMaxima = 0; }                       // v-zero

        if (metaMaxima > 0) {
          const alvoItens = Math.floor(Math.random() * (metaMaxima - metaMinima + 1)) + metaMinima;
          
          while (totalItensDoDia < alvoItens) {
            // Instanciando uma estrutura que simula seu modelo oficial 'Venda'
            const novaVenda: Venda = {
              id: contadorVendaId++,
              dataVenda: new Date(ano, mes, dia),
              valorTotal: 0,
              status: StatusVenda.CONCLUIDA, // Utiliza o Enum oficial
              itens: []
            };

            const totalItensDestaVenda = Math.floor(Math.random() * 2) + 1; 
            
            for (let i = 0; i < totalItensDestaVenda; i++) {
              const restante = alvoItens - totalItensDoDia;
              if (restante <= 0) break;

              const produtoSorteado = this.poolProdutos[Math.floor(Math.random() * this.poolProdutos.length)];
              const qtdItem = Math.min(Math.floor(Math.random() * 3) + 1, restante);
              
              totalItensDoDia += qtdItem;

              // Monta o item baseado na assinatura de 'ItemVenda'
              const novoItem: ItemVenda = {
                id: contadorItemVendaId++,
                quantidade: qtdItem,
                valorUnitario: produtoSorteado.valorVenda,
                subtotal: qtdItem * produtoSorteado.valorVenda,
                produto: produtoSorteado
              };

              novaVenda.itens.push(novoItem);
              novaVenda.valorTotal += novoItem.subtotal;

              // Mantém o preenchimento da string para renderização visual do heatmap
              stringsTooltip.push(
                `${qtdItem}x ${produtoSorteado.nome} (R$ ${produtoSorteado.valorVenda.toFixed(2)})`
              );
            }
          }
        }

        diasDoMes.push({
          data: new Date(ano, mes, dia),
          quantidade: totalItensDoDia,
          produtos: stringsTooltip,
          classeCor: this.getClasseCor(totalItensDoDia)
        });
      }

      estruturaAno.push({
        nome: nomesMeses[mes],
        dias: diasDoMes
      });
    }

    this.dadosGrafico.set(estruturaAno);
  }

  private getClasseCor(qtd: number): string {
    if (qtd === 0) return 'v-zero';
    if (qtd <= 2) return 'v-ate2';
    if (qtd <= 5) return 'v-ate5';
    if (qtd <= 10) return 'v-ate10';
    if (qtd <= 14) return 'v-ate14';
    return 'v-mais15';
  }
}