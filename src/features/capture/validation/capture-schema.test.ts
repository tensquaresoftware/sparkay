import {
  INITIAL_CAPTURE_VALUES,
  validateCaptureForm,
  validateOptionalWebLink,
  type CaptureFormValues,
} from '@/features/capture/validation/capture-schema';

function validCapture(overrides: Partial<CaptureFormValues> = {}): CaptureFormValues {
  return {
    ...INITIAL_CAPTURE_VALUES,
    artist: 'Burial',
    title: 'Archangel',
    description: 'Night bus',
    startTime: '00:10',
    endTime: '00:40',
    ...overrides,
  };
}

describe('validateCaptureForm', () => {
  it('requires a non-empty artist', () => {
    expect(validateCaptureForm(validCapture({ artist: '  ' })).artist).toBe(
      'validation.artistRequired',
    );
  });

  it('requires a non-empty title', () => {
    expect(validateCaptureForm(validCapture({ title: '' })).title).toBe(
      'validation.titleRequired',
    );
  });

  it('requires a start time', () => {
    expect(validateCaptureForm(validCapture({ startTime: '' })).startTime).toBe(
      'validation.startTimeRequired',
    );
  });

  it('rejects an end time that is not after the start time', () => {
    expect(
      validateCaptureForm(validCapture({ startTime: '00:40', endTime: '00:40' })).endTime,
    ).toBe('validation.endAfterStart');
  });

  it('accepts a complete valid capture', () => {
    expect(validateCaptureForm(validCapture())).toEqual({});
  });

  it('rejects a year outside the allowed range', () => {
    expect(validateCaptureForm(validCapture({ year: '1899' })).year).toBe(
      'validation.yearRange',
    );
  });
});

describe('validateOptionalWebLink', () => {
  it('accepts an empty optional web link', () => {
    expect(validateOptionalWebLink('')).toBeUndefined();
  });

  it('rejects a non-http web link protocol', () => {
    expect(validateOptionalWebLink('ftp://example.com/track')).toBe(
      'validation.webLinkProtocol',
    );
  });
});
