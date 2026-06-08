import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; 
import { MovimentacaoCaixa } from '../../models/movimentacao-caixa';
import { TipoMovimentacao } from '../../enum/tipo-movimentacao';

@Component({
  selector: 'app-gastos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './gastos.html',
  styleUrls: ['./gastos.css']
})
export class GastosComponent implements OnInit {

  public movimentacoes = signal<MovimentacaoCaixa[]>([]);

  // Filtros Globais (Afetan ambos os blocos)
  public anoSelecionado = signal<number>(2026);
  public mesSelecionado = signal<string>('Jan');
  
  // Filtro Local: Afeta apenas a coluna de Variáveis
  public tipoOrdenacaoVariaveis = signal<'valor' | 'descricao'>('valor');

  // CONTROLADORES DE EDIÇÃO/INCLUSÃO INLINE
  public gastoEditandoId = signal<number | null>(null);
  public gastoForm = signal<MovimentacaoCaixa>({} as MovimentacaoCaixa);
  
  // Mantido como PUBLIC para corrigir o erro de acessibilidade no HTML
  public escopoNovoGasto: 'FIXO' | 'VARIAVEL' = 'FIXO';

  constructor() {}

  ngOnInit(): void {
    this.carregarDadosFluxoCaixa();
  }

  private carregarDadosFluxoCaixa(): void {
    const dadosBanco: MovimentacaoCaixa[] = [
      { id: 1, descricao: 'FIXO: Aluguel', tipo: TipoMovimentacao.SAIDA, valor: 2000.00, dataMovimento: new Date('2026-01-05') },
      { id: 2, descricao: 'FIXO: Internet local', tipo: TipoMovimentacao.SAIDA, valor: 100.00, dataMovimento: new Date('2026-01-10') },
      { id: 3, descricao: 'VARIAVEL: Luz', tipo: TipoMovimentacao.SAIDA, valor: 150.00, dataMovimento: new Date('2026-01-15') },
      { id: 4, descricao: 'VARIAVEL: Monitor', tipo: TipoMovimentacao.SAIDA, valor: 1200.00, dataMovimento: new Date('2026-01-18') },
      { id: 5, descricao: 'VARIAVEL: Teclado Mech', tipo: TipoMovimentacao.SAIDA, valor: 350.00, dataMovimento: new Date('2026-01-20') }
    ];

    this.movimentacoes.set(dadosBanco.filter(mov => mov.tipo === TipoMovimentacao.SAIDA));
  }

  public listaGastosFixos = computed(() => {
    return this.movimentacoes()
      .filter(mov => mov.descricao.toUpperCase().startsWith('FIXO:'))
      .map(mov => ({
        ...mov,
        descricao: mov.descricao.replace(/^FIXO:\s*/i, '')
      }))
      .sort((a, b) => a.descricao.localeCompare(b.descricao));
  });

  public listaGastosVariaveis = computed(() => {
    const listaTratada = this.movimentacoes()
      .filter(mov => mov.descricao.toUpperCase().startsWith('VARIAVEL:'))
      .map(mov => ({
        ...mov,
        descricao: mov.descricao.replace(/^VARIAVEL:\s*/i, '')
      }));

    const ordenacao = this.tipoOrdenacaoVariaveis();
    if (ordenacao === 'valor') {
      return [...listaTratada].sort((a, b) => b.valor - a.valor);
    } else {
      return [...listaTratada].sort((a, b) => a.descricao.localeCompare(b.descricao));
    }
  });

  public totalFixos = computed(() => {
    const total = this.listaGastosFixos().reduce((soma, item) => soma + item.valor, 0);
    return this.formatarMoedaExibicao(total);
  });

  public totalVariaveis = computed(() => {
    const total = this.listaGastosVariaveis().reduce((soma, item) => soma + item.valor, 0);
    return this.formatarMoedaExibicao(total);
  });

  private formatarMoedaExibicao(valor: number): string {
    return valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  public alternarOrdenacaoVariaveis(): void {
    this.tipoOrdenacaoVariaveis.set(this.tipoOrdenacaoVariaveis() === 'valor' ? 'descricao' : 'valor');
  }

  public editarGasto(gasto: MovimentacaoCaixa, tipoContexto: 'FIXO' | 'VARIAVEL'): void {
    this.gastoEditandoId.set(gasto.id);
    this.gastoForm.set({ 
      ...gasto, 
      descricao: `${tipoContexto}: ${gasto.descricao}` 
    });
  }

  public abrirInsercaoInline(categoria: 'FIXO' | 'VARIAVEL'): void {
    this.escopoNovoGasto = categoria;
    this.gastoEditandoId.set(0); 
    this.gastoForm.set({
      id: 0,
      descricao: '',
      valor: 0,
      tipo: TipoMovimentacao.SAIDA,
      dataMovimento: new Date()
    });
  }

  public cancelarAcaoInline(): void {
    this.gastoEditandoId.set(null);
  }

  public salvarGastoInline(): void {
    const itemForm = this.gastoForm();

    if (!itemForm.descricao.trim()) {
      alert('A descrição do gasto não pode estar vazia.');
      return;
    }

    if (itemForm.id === 0) {
      const prefixo = this.escopoNovoGasto === 'FIXO' ? 'FIXO: ' : 'VARIAVEL: ';
      if (!itemForm.descricao.toUpperCase().startsWith('FIXO:') && !itemForm.descricao.toUpperCase().startsWith('VARIAVEL:')) {
        itemForm.descricao = prefixo + itemForm.descricao;
      }
    }

    this.movimentacoes.update(lista => {
      if (itemForm.id === 0) {
        const todosIds = lista.map(m => m.id || 0);
        const novoId = todosIds.length > 0 ? Math.max(...todosIds) + 1 : 1;
        return [...lista, { ...itemForm, id: novoId }];
      }
      return lista.map(m => m.id === itemForm.id ? itemForm : m);
    });

    this.gastoEditandoId.set(null);
  }

  public excluirGastoInline(gasto: MovimentacaoCaixa): void {
    if (confirm(`Deseja remover o gasto "${gasto.descricao}" definitivamente?`)) {
      this.movimentacoes.update(lista => lista.filter(m => m.id !== gasto.id));
      this.gastoEditandoId.set(null);
    }
  }
}