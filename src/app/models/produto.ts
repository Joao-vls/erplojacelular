export interface Produto {
  id: number;
  nome: string;
  codigo: string;
  valorCompra: number;
  valorVenda: number;
  estoque: number;
  categoriaId?: number;
}