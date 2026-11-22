export interface Colors {
  bg: string;
  card: string;
  text: string;
  muted: string;
  border: string;
  primary: string;
  /** Texte posé sur un fond `primary` (boutons). */
  onPrimary: string;
  primarySoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  /** Fond derrière les photos produit (souvent sur fond blanc, même en mode sombre). */
  imageBg: string;
}

export const lightColors: Colors = {
  bg: '#F6F4EF',
  card: '#FFFFFF',
  text: '#1F2A24',
  muted: '#6B746F',
  border: '#E3DFD6',
  primary: '#2F7D5B',
  onPrimary: '#FFFFFF',
  primarySoft: '#DCEFE5',
  warning: '#C9822B',
  warningSoft: '#FBEBD6',
  danger: '#B4483C',
  imageBg: '#FFFFFF',
};

export const darkColors: Colors = {
  bg: '#111613',
  card: '#1B221E',
  text: '#E8EDE9',
  muted: '#9AA69F',
  border: '#2C3630',
  primary: '#5DB88A',
  onPrimary: '#0B1A12',
  primarySoft: '#1E3A2C',
  warning: '#E0A050',
  warningSoft: '#3A2C17',
  danger: '#E07A6E',
  imageBg: '#FFFFFF',
};

export type ColorScheme = 'light' | 'dark';

export const radius = 14;
