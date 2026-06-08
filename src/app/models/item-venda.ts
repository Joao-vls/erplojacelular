import { Produto } from './produto';

export interface ItemVenda {
  id: number;

  quantidade: number;

  valorUnitario: number;

  subtotal: number;

  produto: Produto;
}