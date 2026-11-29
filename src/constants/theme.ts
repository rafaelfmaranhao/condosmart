import '@/global.css';

import { Platform } from 'react-native';

export type ModoTema = 'claro' | 'escuro' | 'sistema';
export type TemaEfetivo = 'light' | 'dark';

export interface PaletaTema {
    fundo: string;
    superficie: string;
    superficieSecundaria: string;
    superficieSutil: string;
    superficieDestaque: string;
    abasFundo: string;
    chipFundo: string;
    borda: string;
    bordaForte: string;
    bordaSutil: string;
    texto: string;
    textoSecundario: string;
    textoSuave: string;
    textoTerciario: string;
    textoMarca: string;
    placeholder: string;
    primaria: string;
    primariaEscura: string;
    primariaFundo: string;
    primariaBorda: string;
    primariaTextoSuave: string;
    sucesso: string;
    sucessoFundo: string;
    sucessoBorda: string;
    aviso: string;
    avisoFundo: string;
    avisoFundoClaro: string;
    avisoBorda: string;
    erro: string;
    erroFundo: string;
    erroFundoSuave: string;
    erroBorda: string;
    neutroBadge: string;
    neutroBadgeFundo: string;
    roxo: string;
    roxoFundo: string;
    roxoBorda: string;
    tabBarFundo: string;
    tabBarBorda: string;
    overlay: string;
    sombra: string;
    branco: string;
}

export const TEMA_CLARO: PaletaTema = {
    fundo: '#F7F9FC',
    superficie: '#FFFFFF',
    superficieSecundaria: '#F8FAFC',
    superficieSutil: '#F0F5FA',
    superficieDestaque: '#EBF3FA',
    abasFundo: '#EBF1F7',
    chipFundo: '#F1F5F9',
    borda: '#CADCEC',
    bordaForte: '#CBD5E1',
    bordaSutil: '#EFEEEA',
    texto: '#2B2B29',
    textoSecundario: '#5C5A55',
    textoSuave: '#8D8B84',
    textoTerciario: '#9C9A94',
    textoMarca: '#000000',
    placeholder: '#94A3B8',
    primaria: '#227dc3',
    primariaEscura: '#1769A9',
    primariaFundo: '#EBF3FA',
    primariaBorda: '#CADCEC',
    primariaTextoSuave: '#62788C',
    sucesso: '#2E7D32',
    sucessoFundo: '#E8F5E9',
    sucessoBorda: '#C8E6C9',
    aviso: '#A97A2A',
    avisoFundo: '#F5EEDE',
    avisoFundoClaro: '#FFF8E1',
    avisoBorda: '#E8D5A8',
    erro: '#B44D4D',
    erroFundo: '#FCE8E8',
    erroFundoSuave: '#FDF2F2',
    erroBorda: '#F5C2C2',
    neutroBadge: '#62788C',
    neutroBadgeFundo: '#EEF2F6',
    roxo: '#7E22CE',
    roxoFundo: '#F3E8FF',
    roxoBorda: '#E9D5FF',
    tabBarFundo: '#FFFFFF',
    tabBarBorda: '#E2E8F0',
    overlay: 'rgba(0, 0, 0, 0.45)',
    sombra: '#000000',
    branco: '#FFFFFF',
};

export const TEMA_ESCURO: PaletaTema = {
    fundo: '#0F172A',
    superficie: '#1E293B',
    superficieSecundaria: '#162033',
    superficieSutil: '#243247',
    superficieDestaque: '#173352',
    abasFundo: '#162235',
    chipFundo: '#243247',
    borda: '#334155',
    bordaForte: '#475569',
    bordaSutil: '#283548',
    texto: '#F1F5F9',
    textoSecundario: '#CBD5E1',
    textoSuave: '#94A3B8',
    textoTerciario: '#64748B',
    textoMarca: '#F8FAFC',
    placeholder: '#64748B',
    primaria: '#3898E8',
    primariaEscura: '#227dc3',
    primariaFundo: '#173352',
    primariaBorda: '#2B4C73',
    primariaTextoSuave: '#93C5FD',
    sucesso: '#4ADE80',
    sucessoFundo: '#143326',
    sucessoBorda: '#1F513A',
    aviso: '#FBBF24',
    avisoFundo: '#3B2E14',
    avisoFundoClaro: '#332914',
    avisoBorda: '#6B4E1B',
    erro: '#F87171',
    erroFundo: '#3B1D24',
    erroFundoSuave: '#2D161C',
    erroBorda: '#7F2D37',
    neutroBadge: '#94A3B8',
    neutroBadgeFundo: '#263345',
    roxo: '#C084FC',
    roxoFundo: '#2E1A47',
    roxoBorda: '#581C87',
    tabBarFundo: '#1E293B',
    tabBarBorda: '#334155',
    overlay: 'rgba(2, 6, 23, 0.72)',
    sombra: '#000000',
    branco: '#FFFFFF',
};

const MAPA_CORES_ESCURO: Record<string, string> = {
    '#F7F9FC': TEMA_ESCURO.fundo,
    '#FFFFFF': TEMA_ESCURO.superficie,
    '#FFF': TEMA_ESCURO.superficie,
    '#F8FAFC': TEMA_ESCURO.superficieSecundaria,
    '#FAFAFA': TEMA_ESCURO.superficieSecundaria,
    '#F0F5FA': TEMA_ESCURO.superficieSutil,
    '#F1F5F9': TEMA_ESCURO.chipFundo,
    '#F2F2F2': TEMA_ESCURO.superficieSutil,
    '#EDF2F7': TEMA_ESCURO.superficieSutil,
    '#EBF3FA': TEMA_ESCURO.superficieDestaque,
    '#EBF1F7': TEMA_ESCURO.abasFundo,
    '#CADCEC': TEMA_ESCURO.borda,
    '#E2E8F0': TEMA_ESCURO.borda,
    '#CBD5E1': TEMA_ESCURO.bordaForte,
    '#EFEEEA': TEMA_ESCURO.bordaSutil,
    '#E2E0DA': TEMA_ESCURO.borda,
    '#F0EFEB': TEMA_ESCURO.bordaSutil,
    '#2B2B29': TEMA_ESCURO.texto,
    '#1E293B': TEMA_ESCURO.texto,
    '#24374B': TEMA_ESCURO.texto,
    '#334155': TEMA_ESCURO.textoSecundario,
    '#5C5A55': TEMA_ESCURO.textoSecundario,
    '#5C5A56': TEMA_ESCURO.textoSecundario,
    '#8D8B84': TEMA_ESCURO.textoSuave,
    '#64748B': TEMA_ESCURO.textoSuave,
    '#62788C': TEMA_ESCURO.primariaTextoSuave,
    '#9C9A94': TEMA_ESCURO.textoSuave,
    '#94A3B8': TEMA_ESCURO.textoSuave,
    '#A0A0A0': TEMA_ESCURO.textoSuave,
    '#7890A5': TEMA_ESCURO.textoSuave,
    '#227DC3': TEMA_ESCURO.primaria,
    '#1769A9': TEMA_ESCURO.primaria,
    '#2E7D32': TEMA_ESCURO.sucesso,
    '#E8F5E9': TEMA_ESCURO.sucessoFundo,
    '#A97A2A': TEMA_ESCURO.aviso,
    '#D39F3E': TEMA_ESCURO.aviso,
    '#F5EEDE': TEMA_ESCURO.avisoFundo,
    '#FFF6DF': TEMA_ESCURO.avisoFundo,
    '#FFF8E1': TEMA_ESCURO.avisoFundoClaro,
    '#FEF3C7': TEMA_ESCURO.avisoFundo,
    '#B44D4D': TEMA_ESCURO.erro,
    '#FCE8E8': TEMA_ESCURO.erroFundo,
    '#FCEEEE': TEMA_ESCURO.erroFundo,
    '#FDF2F2': TEMA_ESCURO.erroFundoSuave,
    '#F5C2C2': TEMA_ESCURO.erroBorda,
    '#EEF2F6': TEMA_ESCURO.neutroBadgeFundo,
    '#7E22CE': TEMA_ESCURO.roxo,
    '#F3E8FF': TEMA_ESCURO.roxoFundo,
};

export function adaptarCorTema(cor: string, ehEscuro: boolean): string {
    if (!ehEscuro) return cor;
    return MAPA_CORES_ESCURO[cor.toUpperCase()] ?? cor;
}

export const Colors = {
    light: {
        text: TEMA_CLARO.texto,
        background: TEMA_CLARO.fundo,
        backgroundElement: TEMA_CLARO.superficie,
        backgroundSelected: TEMA_CLARO.superficieDestaque,
        textSecondary: TEMA_CLARO.textoSuave,
    },
    dark: {
        text: TEMA_ESCURO.texto,
        background: TEMA_ESCURO.fundo,
        backgroundElement: TEMA_ESCURO.superficie,
        backgroundSelected: TEMA_ESCURO.superficieDestaque,
        textSecondary: TEMA_ESCURO.textoSuave,
    },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
    ios: {
        sans: 'system-ui',
        serif: 'ui-serif',
        rounded: 'ui-rounded',
        mono: 'ui-monospace',
    },
    default: {
        sans: 'normal',
        serif: 'serif',
        rounded: 'normal',
        mono: 'monospace',
    },
    web: {
        sans: 'var(--font-display)',
        serif: 'var(--font-serif)',
        rounded: 'var(--font-rounded)',
        mono: 'var(--font-mono)',
    },
});

export const Spacing = {
    half: 2,
    one: 4,
    two: 8,
    three: 16,
    four: 24,
    five: 32,
    six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
