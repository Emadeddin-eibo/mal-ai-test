import { useOnboardingStore } from '../src/stores/onboarding.store';

// Mock AsyncStorage for persist middleware
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
  removeItem: jest.fn(() => Promise.resolve()),
}));

describe('Onboarding Store', () => {
  beforeEach(() => {
    useOnboardingStore.getState().reset();
  });

  describe('Draft Updates', () => {
    it('should update profile data in draft', () => {
      const store = useOnboardingStore.getState();

      store.updateProfile({ fullName: 'Jane Doe', dateOfBirth: '1990-05-15' });

      const updated = useOnboardingStore.getState();
      expect(updated.draft.profile.fullName).toBe('Jane Doe');
      expect(updated.draft.profile.dateOfBirth).toBe('1990-05-15');
    });

    it('should partially update without losing other fields', () => {
      const store = useOnboardingStore.getState();

      store.updateProfile({
        fullName: 'Jane Doe',
        dateOfBirth: '1990-05-15',
        nationality: 'US',
      });
      store.updateProfile({ fullName: 'Jane Smith' });

      const updated = useOnboardingStore.getState();
      expect(updated.draft.profile.fullName).toBe('Jane Smith');
      expect(updated.draft.profile.dateOfBirth).toBe('1990-05-15');
      expect(updated.draft.profile.nationality).toBe('US');
    });

    it('should update document, address, and consents independently', () => {
      const store = useOnboardingStore.getState();

      store.updateDocument({
        documentType: 'PASSPORT',
        documentNumber: 'P123',
      });
      store.updateAddress({
        addressLine1: '123 Main St',
        city: 'Springfield',
        country: 'US',
      });
      store.updateConsents({ termsAccepted: true });

      const updated = useOnboardingStore.getState();
      expect(updated.draft.document.documentNumber).toBe('P123');
      expect(updated.draft.address.city).toBe('Springfield');
      expect(updated.draft.consents.termsAccepted).toBe(true);
    });
  });

  describe('Step Progression', () => {
    it('should start at step 0', () => {
      expect(useOnboardingStore.getState().currentStep).toBe(0);
    });

    it('should advance step with nextStep()', () => {
      const store = useOnboardingStore.getState();

      store.nextStep();
      expect(useOnboardingStore.getState().currentStep).toBe(1);

      store.nextStep();
      expect(useOnboardingStore.getState().currentStep).toBe(2);
    });

    it('should not exceed max step (4)', () => {
      const store = useOnboardingStore.getState();

      for (let i = 0; i < 10; i++) store.nextStep();

      expect(useOnboardingStore.getState().currentStep).toBe(4);
    });

    it('should go back with prevStep()', () => {
      const store = useOnboardingStore.getState();

      store.setStep(3);
      store.prevStep();

      expect(useOnboardingStore.getState().currentStep).toBe(2);
    });

    it('should not go below step 0', () => {
      const store = useOnboardingStore.getState();

      store.prevStep();
      store.prevStep();

      expect(useOnboardingStore.getState().currentStep).toBe(0);
    });

    it('should jump to specific step with setStep()', () => {
      useOnboardingStore.getState().setStep(3);
      expect(useOnboardingStore.getState().currentStep).toBe(3);
    });
  });

  describe('Reset', () => {
    it('should reset draft and step to initial state', () => {
      const store = useOnboardingStore.getState();

      store.updateProfile({ fullName: 'Jane Doe' });
      store.setStep(3);
      store.reset();

      const updated = useOnboardingStore.getState();
      expect(updated.draft.profile.fullName).toBe('');
      expect(updated.currentStep).toBe(0);
      expect(updated.submissionStatus).toBe('idle');
    });
  });

  describe('Submission', () => {
    it('should set status to submitting during submit', async () => {
      jest
        .spyOn(
          require('../src/services/onboarding.service').onboardingService,
          'submit'
        )
        .mockResolvedValueOnce({
          submissionId: 'SUB-001',
          status: 'RECEIVED',
        });

      const store = useOnboardingStore.getState();
      store.updateProfile({
        fullName: 'Jane Doe',
        dateOfBirth: '1990-05-15',
        nationality: 'US',
      });

      const submitPromise = store.submit();

      expect(useOnboardingStore.getState().submissionStatus).toBe('submitting');

      await submitPromise;

      const updated = useOnboardingStore.getState();
      expect(updated.submissionStatus).toBe('success');
      expect(updated.draft.profile.fullName).toBe('');
      expect(updated.currentStep).toBe(0);
    });

    it('should preserve draft on submission failure', async () => {
      jest
        .spyOn(
          require('../src/services/onboarding.service').onboardingService,
          'submit'
        )
        .mockRejectedValueOnce({
          response: {
            data: { error: { message: 'Validation failed' } },
          },
        });

      const store = useOnboardingStore.getState();
      store.updateProfile({
        fullName: 'Jane Doe',
        dateOfBirth: '1990-05-15',
        nationality: 'US',
      });

      try {
        await store.submit();
      } catch {}

      const updated = useOnboardingStore.getState();
      expect(updated.submissionStatus).toBe('error');
      expect(updated.submissionError).toBe('Validation failed');
      expect(updated.draft.profile.fullName).toBe('Jane Doe');
    });
  });
});
