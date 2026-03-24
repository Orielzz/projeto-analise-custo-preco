export const Plataforma = {
  SHOPEE: 'SHOPEE',
  SHEIN: 'SHEIN',
  MERCADO_LIVRE_PREMIUM: 'MERCADO LIVRE (PREMIUM)',
  MERCADO_LIVRE_CLASSICO: 'MERCADO LIVRE (CLÁSSICO)',
  AMAZON: 'AMAZON',
  TIK_TOK_SHOP: 'TIK TOK SHOP',
  MAGALU: 'MAGALU',
  KWAI_SHOP: 'KWAI SHOP',
  TEMU: 'TEMU'
} as const;

export type Plataforma = typeof Plataforma[keyof typeof Plataforma];