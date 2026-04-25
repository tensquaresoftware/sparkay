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

const TIMECODE_REGEX = /^(\d{1,2}:)?[0-5]?\d:[0-5]\d$/;

function toSeconds(raw: string) {
  const parts = raw.split(':').map((part) => Number.parseInt(part, 10));
  if (parts.some((part) => Number.isNaN(part))) {
    return null;
  }
  if (parts.length === 2) {
    const [mm, ss] = parts;
    return mm * 60 + ss;
  }
  if (parts.length === 3) {
    const [hh, mm, ss] = parts;
    return hh * 3600 + mm * 60 + ss;
  }
  return null;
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
  } else if (!TIMECODE_REGEX.test(values.startTime.trim())) {
    errors.startTime = 'Expected format: mm:ss or hh:mm:ss';
  }

  if (!values.endTime.trim()) {
    errors.endTime = 'End time is required.';
  } else if (!TIMECODE_REGEX.test(values.endTime.trim())) {
    errors.endTime = 'Expected format: mm:ss or hh:mm:ss';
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

  if (values.duration.trim() && !TIMECODE_REGEX.test(values.duration.trim())) {
    errors.duration = 'Expected format: mm:ss or hh:mm:ss';
  }

  return errors;
}
