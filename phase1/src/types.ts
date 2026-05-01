export interface SalaryStream {
  monthly_net: number;
  start_month?: string;
  end_month?: string;
}

export interface RentalStream {
  monthly_net: number;
  start_month?: string;
  end_month?: string;
}

export interface RSUVest {
  vest_date: string;
  shares: number;
  assumed_price: number;
  withholding_rate?: number;
  label?: string;
}

export interface OneTimeFlow {
  date: string;
  amount: number;
  label: string;
}

export interface FixedExpense {
  label: string;
  amount: number;
  start_month?: string;
  end_month?: string;
}

export interface Inputs {
  starting_balance: number;
  target_ending_balance: number;
  horizon_months: number;
  start_month?: string;
  salary?: SalaryStream;
  rental?: RentalStream;
  rsu_vests?: RSUVest[];
  one_time_income?: OneTimeFlow[];
  fixed_expenses?: FixedExpense[];
  one_time_expenses?: OneTimeFlow[];
  variable_budget_override?: number;
  min_balance?: number;
}

export interface MonthRow {
  month: string;
  monthLabel: string;
  opening: number;
  income: number;
  incomeBreakdown: { label: string; amount: number }[];
  fixedExpense: number;
  fixedBreakdown: { label: string; amount: number }[];
  oneTimeExpense: number;
  oneTimeBreakdown: { label: string; amount: number }[];
  variableBudget: number;
  closing: number;
}

export interface Projection {
  rows: MonthRow[];
  requiredVariableBudget: number;
  appliedVariableBudget: number;
  lowestBalance: number;
  lowestMonth: string;
  totalIncome: number;
  totalFixedExpense: number;
  totalOneTimeExpense: number;
  feasible: boolean;
  bindingMonth: string;
}
