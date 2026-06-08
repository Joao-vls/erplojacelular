import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Cliente } from '../../models/cliente';
import { Venda } from '../../models/venda';
import { StatusVenda } from '../../enum/status-venda';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './clientes.html',
  styleUrls: ['./clientes.css']
})
export class Clientes {

  // ==========================================================
  // ESTADO DA UI
  // ==========================================================

  clienteExpandidoId = signal<number | null>(null);

  public vendasSelecionadas = signal<
    Record<number, boolean>
  >({});

  public formatosImpressao = signal<
    Record<number, 'horizontal' | 'vertical' | 'nota'>
  >({});

  // ==========================================================
  // DADOS MOCKADOS
  // ==========================================================

  clientes = signal<Cliente[]>([
    {
      id: 1,
      nome: 'João Silva',
      endereco: 'Rua Exemplo, 123',
      cpf: '111.111.111-11',
      telefone: '(38) 99999-9999',

      vendas: [
        {
          id: 1,
          dataVenda: new Date('2026-01-20'),
          valorTotal: 2400,
          status: StatusVenda.PAGA,

          itens: [
            {
              id: 1,
              quantidade: 1,
              valorUnitario: 2200,
              subtotal: 2200,

              produto: {
                id: 1,
                nome: 'Celular',
                codigo: 'CEL001',
                valorCompra: 1800,
                valorVenda: 2200,
                estoque: 10
              }
            },
            {
              id: 2,
              quantidade: 1,
              valorUnitario: 200,
              subtotal: 200,

              produto: {
                id: 2,
                nome: 'Fone modelo 7899',
                codigo: 'F7899',
                valorCompra: 120,
                valorVenda: 200,
                estoque: 20
              }
            }
          ]
        },

        {
          id: 2,
          dataVenda: new Date('2026-02-10'),
          valorTotal: 4400,
          status: StatusVenda.PAGA,

          itens: [
            {
              id: 3,
              quantidade: 1,
              valorUnitario: 4400,
              subtotal: 4400,

              produto: {
                id: 3,
                nome: 'Iphone modelo 8799',
                codigo: 'IP8799',
                valorCompra: 3900,
                valorVenda: 4400,
                estoque: 8
              }
            }
          ]
        }
      ]
    }
  ]);

  // ==========================================================
  // CONTROLE DE EXPANSÃO
  // ==========================================================

  toggleCliente(id: number): void {

    this.clienteExpandidoId.update(
      atual => atual === id ? null : id
    );

  }

  // ==========================================================
  // CONTROLE DE CHECKBOX
  // ==========================================================

  alterarSelecao(
    vendaId: number,
    selecionado: boolean
  ): void {

    this.vendasSelecionadas.update(atual => ({
      ...atual,
      [vendaId]: selecionado
    }));

  }

  isVendaSelecionada(
    vendaId: number
  ): boolean {

    return this.vendasSelecionadas()[vendaId] ?? false;

  }

  // ==========================================================
  // CONTROLE DE FORMATO DE IMPRESSÃO
  // ==========================================================

  alterarFormato(
    vendaId: number,
    formato: 'horizontal' | 'vertical' | 'nota'
  ): void {

    this.formatosImpressao.update(atual => ({
      ...atual,
      [vendaId]: formato
    }));

  }

  obterFormato(
    vendaId: number
  ): 'horizontal' | 'vertical' | 'nota' {

    return (
      this.formatosImpressao()[vendaId]
      ?? 'vertical'
    );

  }

  // ==========================================================
  // RECUPERA VENDAS SELECIONADAS
  // ==========================================================

  private obterVendasSelecionadas(
    cliente: Cliente
  ): Venda[] {

    const selecionadas =
      this.vendasSelecionadas();

    return (
      cliente.vendas ?? []
    ).filter(
      venda => selecionadas[venda.id]
    );

  }

  // ==========================================================
  // IMPRESSÃO
  // ==========================================================

  reimprimirRecibo(
    cliente: Cliente
  ): void {

    const vendasSelecionadas =
      this.obterVendasSelecionadas(cliente);

    if (!vendasSelecionadas.length) {

      alert(
        'Selecione ao menos uma venda para impressão.'
      );

      return;
    }

    console.log(
      'Cliente:',
      cliente
    );

    console.log(
      'Vendas selecionadas:',
      vendasSelecionadas
    );

    if (typeof window !== 'undefined') {
      window.print();
    }

  }

  // ==========================================================
  // EXCLUSÃO
  // ==========================================================

  deletarVendasSelecionadas(
    clienteId: number
  ): void {

    const cliente =
      this.clientes().find(
        c => c.id === clienteId
      );

    if (!cliente) {
      return;
    }

    const selecionadas =
      this.vendasSelecionadas();

    const vendasMarcadas =
      (cliente.vendas ?? []).filter(
        venda => selecionadas[venda.id]
      );

    if (!vendasMarcadas.length) {

      alert(
        'Marque ao menos uma venda.'
      );

      return;
    }

    if (
      !confirm(
        'Deseja apagar as vendas selecionadas?'
      )
    ) {
      return;
    }

    const vendasRestantes =
      (cliente.vendas ?? []).filter(
        venda => !selecionadas[venda.id]
      );

    if (!vendasRestantes.length) {

      this.clientes.update(lista =>
        lista.filter(
          c => c.id !== clienteId
        )
      );

      this.clienteExpandidoId.set(null);

      return;
    }

    this.clientes.update(lista =>
      lista.map(clienteAtual => {

        if (
          clienteAtual.id !== clienteId
        ) {
          return clienteAtual;
        }

        return {
          ...clienteAtual,
          vendas: vendasRestantes
        };

      })
    );

    // Limpa checkboxes removidos

    this.vendasSelecionadas.update(atual => {

      const novoEstado = { ...atual };

      vendasMarcadas.forEach(venda => {
        delete novoEstado[venda.id];
      });

      return novoEstado;

    });

  }

  // ==========================================================
  // AUXILIARES DE EXIBIÇÃO
  // ==========================================================

  obterQuantidadeItens(
    venda: Venda
  ): number {

    return venda.itens.reduce(
      (total, item) =>
        total + item.quantidade,
      0
    );

  }

  obterDescricaoVenda(
    venda: Venda
  ): string {

    return venda.itens
      .map(item =>
        `${item.quantidade}x ${item.produto.nome}`
      )
      .join(', ');

  }

  obterTotalItensVenda(
    venda: Venda
  ): number {

    return venda.itens.length;

  }

  possuiVendasSelecionadas(
    cliente: Cliente
  ): boolean {

    return this.obterVendasSelecionadas(cliente)
      .length > 0;

  }

}