import { Colors } from '@/constants/theme';
import { useTema } from '@/contexts/ThemeContext';

export function useTheme() {
    const { temaEfetivo } = useTema();
    return Colors[temaEfetivo];
}

export { useTema, useEstilos } from '@/contexts/ThemeContext';
