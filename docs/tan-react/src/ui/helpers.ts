import { useRouter } from '@tanstack/react-router';

export const usePathStartWith = (...values: string[]) => {
  const router = useRouter();
  const path = router.latestLocation.pathname;
  return values.some(v => path.startsWith(v));
};
