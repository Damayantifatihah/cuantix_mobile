
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { OnboardingScreen } from '@/components/onboarding/OnboardingScreen';

export default function OnboardingRoute() {
  const router = useRouter();

  const handleComplete = async () => {
    await AsyncStorage.setItem('cuantix_onboarding_completed', 'true');
    router.replace('/auth/login' as any);
  };

  return <OnboardingScreen onComplete={handleComplete} />;
}
