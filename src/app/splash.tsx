import { useRouter } from 'expo-router';
import { useCallback, useRef } from 'react';

import { CuantixSplashScreen } from '@/components/splash/CuantixSplashScreen';
import { POST_SPLASH_ROUTE } from '@/constants/routes';

export default function SplashRoute() {
  const router = useRouter();
  const hasNavigatedRef = useRef(false);

  const handleComplete = useCallback(() => {
    if (hasNavigatedRef.current) {
      return;
    }
    hasNavigatedRef.current = true;
    router.replace(POST_SPLASH_ROUTE);
  }, [router]);

  return <CuantixSplashScreen onComplete={handleComplete} />;
}
