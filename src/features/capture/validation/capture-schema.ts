export type CaptureFormValues = {
  artist: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  album: string;
  genre: string;
  trackNumber: string;
  duration: string;
  tempo: string;
  label: string;
  year: string;
  isCompilation: boolean;
  isMix: boolean;
  webLink: string;
  comments: string;
};

export type CaptureFormErrors = Partial<Record<keyof CaptureFormValues, string>>;

export const INITIAL_CAPTURE_VALUES: CaptureFormValues = {
  artist: '',
  title: '',
  description: '',
  startTime: '',
  endTime: '',
  album: '',
  genre: '',
  trackNumber: '',
  duration: '',
  tempo: '',
  label: '',
  year: '',
  isCompilation: false,
  isMix: false,
  webLink: '',
  comments: '',
};

function parseTimeParts(raw: string) {
  const parts = raw.split(':');
  if (!(parts.length === 2 || parts.length === 3)) {
    return null;
  }
  if (parts.some((part) => part.length === 0 || !/^\d+$/.test(part))) {
    return null;
  }

  if (parts.length === 2) {
    const [mm, ss] = parts.map((part) => Number.parseInt(part, 10));
    return { hh: 0, mm, ss };
  }

  const [hh, mm, ss] = parts.map((part) => Number.parseInt(part, 10));
  return { hh, mm, ss };
}

function validateTimeValue(raw: string): string | undefined {
  const parsed = parseTimeParts(raw);
  if (!parsed) {
    return 'validation.timeFormat';
  }
  if (parsed.hh < 0 || parsed.hh > 99) {
    return 'validation.hoursRange';
  }
  if (parsed.mm < 0 || parsed.mm > 59) {
    return 'validation.minutesRange';
  }
  if (parsed.ss < 0 || parsed.ss > 59) {
    return 'validation.secondsRange';
  }
  return undefined;
}

function toSeconds(raw: string) {
  const parsed = parseTimeParts(raw);
  if (!parsed) {
    return null;
  }
  return parsed.hh * 3600 + parsed.mm * 60 + parsed.ss;
}

export function validateOptionalWebLink(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) {
    return undefined;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return 'validation.webLinkProtocol';
    }
    return undefined;
  } catch {
    return 'validation.webLinkFormat';
  }
}

export function hasOptionalCaptureDetails(values: CaptureFormValues): boolean {
  return (
    values.album.trim() !== '' ||
    values.genre.trim() !== '' ||
    values.year.trim() !== '' ||
    values.duration.trim() !== '' ||
    values.trackNumber.trim() !== '' ||
    values.tempo.trim() !== '' ||
    values.label.trim() !== '' ||
    values.isCompilation ||
    values.isMix ||
    values.webLink.trim() !== '' ||
    values.comments.trim() !== ''
  );
}

export function validateCaptureForm(values: CaptureFormValues): CaptureFormErrors {
  const errors: CaptureFormErrors = {};

  if (!values.artist.trim()) {
    errors.artist = 'validation.artistRequired';
  }

  if (!values.title.trim()) {
    errors.title = 'validation.titleRequired';
  }

  if (!values.startTime.trim()) {
    errors.startTime = 'validation.startTimeRequired';
  } else {
    const timeError = validateTimeValue(values.startTime.trim());
    if (timeError) {
      errors.startTime = timeError;
    }
  }

  if (!values.endTime.trim()) {
    errors.endTime = 'validation.endTimeRequired';
  } else {
    const timeError = validateTimeValue(values.endTime.trim());
    if (timeError) {
      errors.endTime = timeError;
    }
  }

  if (!errors.startTime && !errors.endTime) {
    const startSeconds = toSeconds(values.startTime.trim());
    const endSeconds = toSeconds(values.endTime.trim());
    if (startSeconds !== null && endSeconds !== null && endSeconds <= startSeconds) {
      errors.endTime = 'validation.endAfterStart';
    }
  }

  if (!values.description.trim()) {
    errors.description = 'validation.descriptionRequired';
  }

  if (values.duration.trim()) {
    const durationError = validateTimeValue(values.duration.trim());
    if (durationError) {
      errors.duration = durationError;
    }
  }

  if (values.trackNumber.trim()) {
    const n = Number.parseInt(values.trackNumber, 10);
    if (!/^\d+$/.test(values.trackNumber) || n < 1 || n > 999) {
      errors.trackNumber = 'validation.trackNumberRange';
    }
  }

  if (values.tempo.trim()) {
    const n = Number.parseInt(values.tempo, 10);
    if (!/^\d+$/.test(values.tempo) || n < 0 || n > 999) {
      errors.tempo = 'validation.tempoRange';
    }
  }

  if (values.year.trim()) {
    const n = Number.parseInt(values.year, 10);
    if (!/^\d{4}$/.test(values.year) || n < 1900 || n > 2100) {
      errors.year = 'validation.yearRange';
    }
  }

  const webLinkError = validateOptionalWebLink(values.webLink);
  if (webLinkError) {
    errors.webLink = webLinkError;
  }

  return errors;
}
