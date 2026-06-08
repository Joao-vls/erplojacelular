export interface Recibo {
  id: number;

  clienteNome: string;

  clienteCpf: string;

  valorTotal: number;

  dataEmissao: Date;
}