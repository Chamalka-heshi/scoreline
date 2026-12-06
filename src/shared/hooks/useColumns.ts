import { useWindowDimensions } from 'react-native';

/** One column on phones, two on tablets / landscape (>= 700dp wide). */
export const useColumns = (): number => {
  const { width } = useWindowDimensions();
  return width >= 700 ? 2 : 1;
};
