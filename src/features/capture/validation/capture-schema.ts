export type CaptureFormValues = {
  artist: string;
  album: string;
  title: string;
  genre: string;
  startTime: string;
  endTime: string;
  description: string;
  year: string;
  duration: string;
  trackNumber: string;
  tempo: string;
  label: string;
  isCompilation: boolean;
  isMix: boolean;
  comments: string;
};

export type CaptureFormErrors = Partial<Record<keyof CaptureFormValues, string>>;

export const INITIAL_CAPTURE_VALUES: CaptureFormValues = {
  artist: '',
  album: '',
  title: '',
  genre: '',
  startTime: '',
  endTime: '',
  description: '',
  year: '',
  duration: '',
  trackNumber: '',
  tempo: '',
  label: '',
  isCompilation: false,
  isMix: false,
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

function validateTimeValue(raw: string) {
  const parsed = parseTimeParts(raw);
  if (!parsed) {
    return 'Use mm:ss or hh:mm:ss.';
  }
  if (parsed.hh < 0 || parsed.hh > 99) {
    return 'Hours must be between 00 and 99.';
  }
  if (parsed.mm < 0 || parsed.mm > 59) {
    return 'Minutes must be between 00 and 59.';
  }
  if (parsed.ss < 0 || parsed.ss > 59) {
    return 'Seconds must be between 00 and 59.';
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

export function validateCaptureForm(values: CaptureFormValues): CaptureFormErrors {
  const errors: CaptureFormErrors = {};

  if (!values.artist.trim()) {
    errors.artist = 'Artist is required.';
  }

  if (!values.album.trim()) {
    errors.album = 'Album is required.';
  }

  if (!values.title.trim()) {
    errors.title = 'Title is required.';
  }

  if (!values.genre.trim()) {
    errors.genre = 'Genre is required.';
  }

  if (!values.startTime.trim()) {
    errors.startTime = 'Start time is required.';
  } else {
    const timeError = validateTimeValue(values.startTime.trim());
    if (timeError) {
      errors.startTime = timeError;
    }
  }

  if (!values.endTime.trim()) {
    errors.endTime = 'End time is required.';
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
      errors.endTime = 'End time must be greater than start time.';
    }
  }

  if (!values.description.trim()) {
    errors.description = 'Description is required.';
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
      errors.trackNumber = 'Track Number must be between 1 and 999.';
    }
  }

  if (values.tempo.trim()) {
    const n = Number.parseInt(values.tempo, 10);
    if (!/^\d+$/.test(values.tempo) || n < 0 || n > 999) {
      errors.tempo = 'Tempo must be between 0 and 999 BPM.';
    }
  }

  if (values.year.trim()) {
    const n = Number.parseInt(values.year, 10);
    if (!/^\d{4}$/.test(values.year) || n < 1900 || n > 2100) {
      errors.year = 'Year must be between 1900 and 2100.';
    }
  }

  return errors;
}
