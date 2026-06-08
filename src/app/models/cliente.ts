import { Venda } from './venda';

export interface Cliente {
  id: number;
  nome: string;
  cpf: string;
  telefone: string;
  endereco: string;

  vendas?: Venda[];
}