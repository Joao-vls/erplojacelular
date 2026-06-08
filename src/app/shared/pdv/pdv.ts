import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StatusVenda } from '../../enum/status-venda';
import { ItemVenda } from '../../models/item-venda';
import { Produto } from '../../models/produto';

@Component({
  selector: 'app-pdv',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pdv.html',
  styleUrls: ['./pdv.css']
})
export class Pdv {
  // Estado do layout do Recibo: 'horizontal' | 'vertical' | 'nota'
  public modeloRecibo = signal<'horizontal' | 'vertical' | 'nota'>('vertical');

  // Inputs de Venda / Pagamento
  public metodoPagamento = signal<string>('Pix');
  public parcelamento = signal<string>('1x');
  
  // Inputs do Cliente (Alinhados com a interface Cliente oficial)
  public clienteNome = signal<string>('');
  public clienteCpf = signal<string>('');
  public clienteTelefone = signal<string>('');
  public clienteEndereco = signal<string>('');
  public clienteData = signal<Date>(new Date()); // Tipado como Date conforme boas práticas

  // Inputs temporários para o produto atual selecionado no formulário
  public produtoSelecionado = signal<Produto | null>({
    id: 1,
    nome: 'Realme modelo 7899',
    codigo: '7789985',
    valorCompra: 4200.00,
    valorVenda: 2000.00,
    estoque: 20
  });
  public quantidadeAtual = signal<number>(1);

  // Lista de itens inclusos no carrinho (Utilizando estritamente a interface ItemVenda)
  public itensCarrinho = signal<ItemVenda[]>([
    { 
      id: 1, 
      quantidade: 1, 
      valorUnitario: 2000.00, 
      subtotal: 2000.00, 
      produto: { id: 1, nome: 'Realme modelo 7899', codigo: '7789985', valorCompra: 4200.00, valorVenda: 2000.00, estoque: 20 } 
    },
    { 
      id: 2, 
      quantidade: 3, 
      valorUnitario: 100.00, 
      subtotal: 300.00, 
      produto: { id: 6, nome: 'Fone modelo 7899', codigo: '7789985', valorCompra: 200.00, valorVenda: 100.00, estoque: 20 } 
    }
  ]);

  // Recálculo automático do valor total geral baseado nos subtotais de ItemVenda
  public valorTotalGeral = computed(() => {
    return this.itensCarrinho().reduce((acc, item) => acc + item.subtotal, 0);
  });

  /**
   * Adiciona o produto selecionado ao carrinho montando o objeto ItemVenda oficial
   */
  public adicionarProduto(): void {
    const produto = this.produtoSelecionado();
    if (!produto) return;
    
    const qtd = this.quantidadeAtual();
    const valorUnit = produto.valorVenda; // Usa o valor de venda real do produto

    const novoItem: ItemVenda = {
      id: 0, // ID temporário antes de salvar no banco
      quantidade: qtd,
      valorUnitario: valorUnit,
      subtotal: qtd * valorUnit,
      produto: produto
    };

    this.itensCarrinho.update(itens => [...itens, novoItem]);
    
    // Reseta quantidade padrão após adicionar
    this.quantidadeAtual.set(1);
  }

  public alterarModelo(modelo: 'horizontal' | 'vertical' | 'nota'): void {
    this.modeloRecibo.set(modelo);
  }

  /**
   * Consolida as informações simulando o payload final da sua interface Venda
   */
  public salvarInformacoes(): void {
    const payloadVenda = {
      dataVenda: this.clienteData(),
      valorTotal: this.valorTotalGeral(),
      status: StatusVenda.CONCLUIDA, // Exemplo de uso do seu enum de status
      itens: this.itensCarrinho(),
      // Dados para gerar o Recibo ou associar ao Cliente no backend
      cliente: {
        nome: this.clienteNome(),
        cpf: this.clienteCpf(),
        telefone: this.clienteTelefone(),
        endereco: this.clienteEndereco()
      }
    };

    console.log('Dados estruturados salvos no banco de dados:', payloadVenda);
    alert('Venda salva com sucesso!');
  }

  public removerProduto(index: number): void {
    this.itensCarrinho.update(itens => itens.filter((_, i) => i !== index));
  }

  public imprimirRecibo(): void {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }

  public baixarRecibo(): void {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }
}