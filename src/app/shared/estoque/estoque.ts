import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Categoria } from '../../models/categoria';
import { Produto } from '../../models/produto';

@Component({
  selector: 'app-estoque',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './estoque.html',
  styleUrls: ['./estoque.css']
})
export class Estoque {
  
  public produtoEditandoId = signal<number | null>(null);
  public produtoForm = signal<Produto>({} as Produto);

  public categoriasComProdutos = signal<Categoria[]>([
    {
      id: 1,
      nome: 'Celulares',
      produtos: [
        { id: 1, nome: 'Realme modelo 7899', valorCompra: 4200.00, valorVenda: 4400.00, estoque: 20, codigo: '7789985', categoriaId: 1 },
        { id: 2, nome: 'Realme modelo 887', valorCompra: 4200.00, valorVenda: 4400.00, estoque: 20, codigo: '7789985', categoriaId: 1 }
      ]
    },
    {
      id: 2,
      nome: 'Acessórios',
      produtos: [
        { id: 6, nome: 'Fone modelo 7899', valorCompra: 200.00, valorVenda: 400.00, estoque: 20, codigo: '7789985', categoriaId: 2 }
      ]
    }
  ]);

  public editarProduto(produto: Produto): void {
    this.produtoEditandoId.set(produto.id);
    this.produtoForm.set({ ...produto });
  }

  // Prepara o formulário com um objeto totalmente limpo e ID = 0 para criação
  public adicionarProduto(categoriaId: number): void {
    this.produtoEditandoId.set(0); // 0 indica que é um produto NOVO sendo inserido
    this.produtoForm.set({
      id: 0,
      nome: '',
      valorCompra: 0,
      valorVenda: 0,
      estoque: 0,
      codigo: '',
      categoriaId: categoriaId
    });
  }

  public cancelarEdicao(): void {
    this.produtoEditandoId.set(null);
  }

  public salvarProduto(): void {
    const itemForm = this.produtoForm();
    
    if (!itemForm.nome.trim()) {
      alert('O nome do produto não pode estar vazio.');
      return;
    }

    this.categoriasComProdutos.update(categorias => 
      categorias.map(cat => {
        if (cat.id === itemForm.categoriaId && cat.produtos) {
          
          // SE ID === 0, SIGNIFICA QUE É UM NOVO PRODUTO
          if (itemForm.id === 0) {
            // Gera um ID incremental baseado no maior ID existente no sistema
            const todosIds = categorias.flatMap(c => c.produtos?.map(p => p.id) || []);
            const novoId = todosIds.length > 0 ? Math.max(...todosIds) + 1 : 1;
            
            const novoProduto: Produto = { ...itemForm, id: novoId };
            return {
              ...cat,
              produtos: [...cat.produtos, novoProduto]
            };
          } 
          
          // CASO CONTRÁRIO, É APENAS EDIÇÃO DE UM EXISTENTE
          return {
            ...cat,
            produtos: cat.produtos.map(p => p.id === itemForm.id ? itemForm : p)
          };
        }
        return cat;
      })
    );

    this.produtoEditandoId.set(null);
  }

  public excluirProduto(produto: Produto): void {
    if (confirm(`Tem certeza que deseja excluir o produto "${produto.nome}"?`)) {
      this.categoriasComProdutos.update(categorias => 
        categorias.map(cat => {
          if (cat.id === produto.categoriaId && cat.produtos) {
            return {
              ...cat,
              produtos: cat.produtos.filter(p => p.id !== produto.id)
            };
          }
          return cat;
        })
      );
      this.produtoEditandoId.set(null);
    }
  }
}