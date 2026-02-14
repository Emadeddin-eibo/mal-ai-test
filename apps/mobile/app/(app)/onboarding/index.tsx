import { Redirect } from 'expo-router';
import { useOnboardingStore } from '../../../src/stores/onboarding.store';
import { ONBOARDING_STEPS } from '../../../src/constants/onboarding';

export default function OnboardingIndex() {
  const currentStep = useOnboardingStore((s) => s.currentStep);
  const stepRoute = ONBOARDING_STEPS[currentStep].route;

  return <Redirect href={`/(app)/onboarding/${stepRoute}` as any} />;
}
