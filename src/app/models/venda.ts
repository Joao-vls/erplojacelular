import { ItemVenda } from './item-venda';
import { StatusVenda } from '../enum/status-venda';

export interface Venda {
  id: number;

  dataVenda: Date;

  valorTotal: number;

  status: StatusVenda;

  itens: ItemVenda[];

  selecionada?: boolean;
}