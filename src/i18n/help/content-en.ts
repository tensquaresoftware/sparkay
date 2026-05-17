import type { HelpContent } from '@/i18n/help/types';

export const helpEn: HelpContent = {
  fieldLabels: {
    noteYear: 'Year',
    noteMonth: 'Month',
    noteDate: 'Full date',
    noteDay: 'Day of month',
    artist: 'Artist',
    album: 'Album',
    title: 'Title',
    genre: 'Genre',
    description: 'Description',
    startTime: 'Start time',
    endTime: 'End time',
    trackNumber: 'Track #',
    duration: 'Duration',
    tempo: 'Tempo',
    label: 'Label',
    releaseYear: 'Year',
    isCompilation: 'Compilation',
    isMix: 'Mix',
    comments: 'Comments',
  },
  filterTableHeaders: {
    filter: 'Filter',
    short: 'Short',
    long: 'Long',
  },
  exampleQueries: [
    {
      kind: 'operators',
      title: 'Optional keywords (OR)',
      operatorLabel: 'Natural keyword search',
      query: 'vinyl sampling',
      note: 'Each word is an option: a note appears in the results if any of these terms is found in searchable text. Use +vinyl +sampling when every term must match.',
    },
    {
      kind: 'operators',
      title: 'Required and excluded keywords',
      operatorLabel: 'Inclusion & exclusion operators',
      query: '+guitar -drum',
      note: 'Matches notes that must include “guitar” and must not include “drum”. Other words are optional (OR-style).',
    },
    {
      kind: 'filters',
      title: 'Artist contains text',
      queryShort: 'ar:goldie',
      queryLong: 'artist:goldie',
      note: 'Matches notes whose artist normalizes to contain “goldie”.',
    },
    {
      kind: 'filters',
      title: 'Quoted multi-word value',
      queryShort: 'ar:"aes dana"',
      queryLong: 'artist:"aes dana"',
      note: 'Matches notes whose artist is the full phrase “aes dana”; spaces inside quotes stay in the value. Accent marks are folded when matching.',
    },
    {
      kind: 'filters',
      title: 'Exclude a filter',
      queryShort: '-g:metal',
      queryLong: '-genre:metal',
      note: 'Excludes notes that match this structured filter (genre contains “metal”). This is not the same as −metal, which searches for the word “metal” anywhere in searchable text.',
    },
    {
      kind: 'filters',
      title: 'Combine filters and keywords',
      queryShort: 'ny:2024 g:jazz live',
      queryLong: 'noteyear:2024 genre:jazz live',
      note: 'Note created on 2024, genre jazz, and the word “live” as an optional term.',
    },
    {
      kind: 'filters',
      title: 'Operators, keywords, and filters',
      queryShort: '+chorus +pad -sidechain g:ambient c:n m:y',
      queryLong: '+chorus +pad -sidechain genre:ambient compilation:no mix:yes',
      note: 'Must include “chorus” and “pad”, must not include “sidechain”, genre ambient, non-compilation releases (c:n / compilation:no), and mix tracks (m:y / mix:yes). Short booleans use y or n; long booleans use yes or no.',
    },
  ],
  examples: {
    shortFilter: 'Short filter',
    longFilter: 'Long filter',
  },
  accessibility: {
    aboutSparkae: 'About Sparkae',
    captureNotesHelp: 'Capture/edit notes help',
    searchNotesHelp: 'Search for notes help',
    backupTransferHelp: 'Import/export notes help',
    requiredFields: 'Required fields',
    optionalDetails: 'Optional details',
    editNote: 'Edit a note',
    tips: 'Tips',
    operatorsAndQuotes: 'Operators and quotes',
    filters: 'Filters',
    examples: 'Examples',
    troubleshooting: 'Troubleshooting',
  },
  sections: {
    aboutSparkae: {
      title: 'ABOUT SPARKAE',
      paragraphs: [
        [
          { b: 'Sparkae' },
          { t: ' helps music producers, sound professionals, and curious listeners keep ' },
          { b: 'musical creativity' },
          { t: ' within reach.' },
        ],
        [
          { t: 'Turn sparks of inspiration — Tracks, Gigs, References, etc. — into ' },
          { b: 'structured text notes' },
          { t: ': each one can describe a ' },
          { b: 'musical event' },
          { t: ' that matters to you in ' },
          { b: 'plain language' },
          { t: ', plus free comments for anything else on your mind.' },
        ],
        [
          { t: 'When you need to act on a feeling or a direction, ' },
          { b: 'structured search and filters' },
          { t: ' bring the right notes back fast. Re-reading those notes can reignite your creative momentum.' },
        ],
      ],
    },
    captureNotes: {
      title: 'CAPTURE/EDIT NOTES',
      intro: [
        [
          { b: 'Capture' },
          { t: ' turns a ' },
          { b: 'musical event' },
          { t: ' that caught your attention into a ' },
          { b: 'structured text note' },
          { t: ': a sound, a mood, a musical phrase, or a technique you noticed in a track and would like to draw on for inspiration in a future studio session.' },
        ],
        [
          { t: 'Describe it in ' },
          { b: 'natural language' },
          { t: ', using your own musical or technical vocabulary, and enrich your notes over time.' },
        ],
        [
          { t: 'When you start a studio session — with a vague idea, a rough draft of a project, or simply the desire to program a rhythm or a synth preset — ' },
          { b: 'Search in Sparkae' },
          { t: ' brings up your previous notes using a few relevant keywords, sparking your creativity.' },
        ],
      ],
      subsections: {
        requiredFields: {
          title: 'Required Fields',
          paragraphs: [
            [
              { b: 'TRACK INFO' },
              { t: ' — Artist, Album, Title, and Genre are all required.' },
            ],
            [
              { b: 'MUSICAL EVENT' },
              { t: ' — Description is required and is the heart of the note: describe the musical moment in your own words. Start Time and End Time are required too (mm:ss or hh:mm:ss format; end time must be after start time).' },
            ],
            [
              { t: 'Tap the ' },
              { b: 'Save button' },
              { t: ' to validate your note. Errors show under the field. The Save button stays inactive until every required value is valid.' },
            ],
          ],
        },
        optionalDetails: {
          title: 'Optional Details',
          paragraphs: [
            [
              { t: 'Open ' },
              { b: 'OPTIONAL DETAILS' },
              { t: ' for track number, duration, tempo (BPM), label, year, compilation/mix flags, and comments. None of these block saving.' },
            ],
            [
              { t: 'Comments is for extra context (gear, session notes, reminders) — not the musical event itself.' },
            ],
            [
              { t: 'If the first save was rushed, you can open the note again later and fill in ' },
              { b: 'optional details' },
              { t: ' when you have more time.' },
            ],
          ],
        },
        editNote: {
          title: 'Edit a Note',
          paragraphs: [
            [
              { t: 'You do not need to finish a note in one sitting. When time is tight, save with the ' },
              { b: 'required fields' },
              { t: ' and the ' },
              { b: 'musical event description' },
              { t: ' — that is already the essence of the note.' },
            ],
            [
              { t: 'Later, open the same note from Home, Search, or Note detail, tap the ' },
              { b: 'Edit button' },
              { t: ' at the bottom of the screen, and on the ' },
              { b: 'Edit Note' },
              { t: ' screen add ' },
              { b: 'optional details' },
              { t: ' or refine what you wrote.' },
            ],
            [
              { t: 'Because ' },
              { b: 'Sparkae' },
              { t: ' lives on your phone, a ' },
              { b: 'quick capture' },
              { t: ' on the move — even a couple of minutes on a commute with headphones — is enough to hold the idea. A ' },
              { b: 'calmer moment' },
              { t: ' is the right time to ' },
              { b: 'complete and polish' },
              { t: ' the note.' },
            ],
          ],
        },
        tips: {
          title: 'Tips',
          paragraphs: [
            [
              { b: 'Autocompletion' },
              { t: ' suggests values for artist, album, title, genre, and label based on notes you have already saved.' },
            ],
            [
              { b: 'Sparkae' },
              { t: ' remains fully operational without network or Wi‑Fi. You can ' },
              { b: 'capture' },
              { t: ' and save notes ' },
              { b: 'locally' },
              { t: ' on your smartphone.' },
            ],
            [
              { t: 'Use the ' },
              { b: 'Help' },
              { t: ' icon in the ' },
              { b: 'Capture' },
              { t: ' header to reopen this section anytime.' },
            ],
          ],
        },
      },
    },
    searchForNotes: {
      title: 'SEARCH FOR NOTES',
      intro:
        'Search combines free-text tokens with optional structured filters. Tokens match in a forgiving way (accents folded, case-insensitive). Several optional words act like OR: a note matches if any of them hit, unless you use + or − operators.',
      subsections: {
        operators: {
          title: 'Operators & Quotes',
          bullets: [
            { lead: 'Plain word', body: 'Optional match (OR with other plain words).' },
            { lead: '+word', body: 'Required: the note must contain this word somewhere in searchable text.' },
            { lead: '−word', body: 'Excluded: the note must not contain this word.' },
            {
              lead: '"some words"',
              body: 'Double quotes group spaces: only text inside quotes is one token. Close every opening quote or you will see a reminder warning.',
            },
            {
              lead: 'filter:value',
              body: 'Structured filter: alias (short or long), colon, then value. Prefix +filter:value or −filter:value to require or exclude that match.',
            },
          ],
        },
        filters: {
          title: 'Filters',
          introParagraphs: [
            'Every supported filter is listed below with short and long aliases. Values are normalized like plain tokens unless noted.',
            'Accent-insensitive text. Multi-word values: wrap in double quotes, e.g. title:"it\'s my life".',
            'Boolean filters (Compilation, Mix): short aliases (c, m) accept y or n; long aliases accept yes or no.',
            'Time filters (Start time, End time, Duration): use hh:mm:ss in search (e.g. 01:05:30). While capturing a note, mm:ss entry is also accepted; values are stored as hh:mm:ss.',
          ],
          tagGroups: [
            { category: 'MUSICAL WORK', fields: ['artist', 'album', 'title', 'genre'] },
            { category: 'MUSICAL EVENT', fields: ['description', 'startTime', 'endTime', 'comments'] },
            {
              category: 'TRACK INFOS',
              fields: ['trackNumber', 'duration', 'tempo', 'label', 'releaseYear', 'isCompilation', 'isMix'],
            },
            {
              category: 'NOTE DATES',
              intro: 'These filters apply to each note’s creation date.',
              introAfterTable: true,
              fields: ['noteDate', 'noteYear', 'noteMonth', 'noteDay'],
            },
          ],
        },
        examples: { title: 'Examples' },
        troubleshooting: {
          title: 'Troubleshooting',
          bullets: [
            {
              lead: 'Unknown filter',
              body: 'If the alias is not in the list above, the parser shows “Unknown filter: …” and skips that token.',
            },
            {
              lead: 'Invalid boolean',
              body: 'compilation/mix only accept yes/no; c/m only accept y/n. Anything else yields a warning and the token is ignored.',
            },
            {
              lead: 'Incomplete filter',
              body: 'A token like ar: with no value yet is ignored until you finish typing the value.',
            },
          ],
        },
      },
    },
    backupTransfer: {
      title: 'IMPORT/EXPORT NOTES',
      paragraphs: [
        [
          { t: 'Your notes are stored ' },
          { b: 'locally' },
          { t: ' on your smartphone. ' },
          { b: 'Export CSV' },
          { t: ' and ' },
          { b: 'Import CSV' },
          { t: ' on the ' },
          { b: 'System > Database' },
          { t: ' page let you back up, move, or share your library as a file.' },
        ],
        [
          { t: 'Use ' },
          { b: 'Export CSV' },
          { t: ' to save all notes to a file you can archive, send to another device, or share with another Sparkae user.' },
        ],
        [
          { t: 'Use ' },
          { b: 'Import CSV' },
          { t: ' to load notes from a file — for example after switching phones or receiving a library from someone else. The file must match Sparkae\'s CSV format; invalid rows are rejected and nothing is written until validation passes.' },
        ],
      ],
    },
  },
};
