export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  user_id: string;
  type: TransactionType;
  name: string;
  category: string;
  value: number;
  description: string | null;
  created_at: string;
}

export interface TransactionFormData {
  name: string;
  category: string;
  value: number | string;
  description?: string;
}

export const INCOME_CATEGORIES = [
  'Salário',
  'Auxílio',
  'Renda Extra',
  'Aluguel Recebido',
  'Vale Alimentação',
  'Freelance',
  'Investimentos',
  'Dividendos',
  'Bônus',
  'Pensão',
];

export const EXPENSE_CATEGORIES = [
  'Mercado',
  'Delivery',
  'Saúde',
  'Educação',
  'Lazer',
  'Energia',
  'Água',
  'Internet',
  'Aluguel',
  'Transporte',
  'Vestuário',
  'Assinaturas',
  'Seguros',
  'Pets',
  'Outros',
];
