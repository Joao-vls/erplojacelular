import { TipoMovimentacao } from '../enum/tipo-movimentacao';

export interface MovimentacaoCaixa {
  id: number;

  descricao: string;

  tipo: TipoMovimentacao;

  valor: number;

  dataMovimento: Date;
}