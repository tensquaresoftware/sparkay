import type { HelpContent } from '@/i18n/help/types';

export const helpEn: HelpContent = {
  fieldLabels: {
    noteYear: 'Year',
    noteMonth: 'Month',
    noteDate: 'Date',
    noteDay: 'Day of month',
    artist: 'Artist',
    album: 'Album',
    title: 'Title',
    genre: 'Genre',
    description: 'Description',
    startTime: 'Start Time',
    endTime: 'End Time',
    trackNumber: 'Track #',
    duration: 'Duration',
    tempo: 'Tempo',
    label: 'Label',
    releaseYear: 'Year',
    isCompilation: 'Compilation',
    isMix: 'Mix',
    comments: 'Comment',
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
      note: 'Each word is an option: a note appears in the results if any of these terms is found in indexed text. Use +vinyl +sampling when every term must match.',
    },
    {
      kind: 'operators',
      title: 'Required and excluded keywords',
      operatorLabel: 'Inclusion/exclusion operators',
      query: '+guitar -drum',
      note: 'Matches notes that must include “guitar” and must not include “drum”. Other words are optional (OR-style).',
    },
    {
      kind: 'filters',
      title: 'Filter on a simple artist name',
      queryShort: 'ar:goldie',
      queryLong: 'artist:goldie',
      note: 'Matches notes whose artist name contains “goldie”.',
    },
    {
      kind: 'filters',
      title: 'Filter on a compound name',
      queryShort: 'ar:"aes dana"',
      queryLong: 'artist:"aes dana"',
      note: 'Matches notes whose artist is the full phrase “aes dana”; spaces inside quotes are an integral part of the name being searched. Accent marks are folded when matching.',
    },
    {
      kind: 'filters',
      title: 'Exclude a filter',
      queryShort: '-g:metal',
      queryLong: '-genre:metal',
      note: 'Excludes notes whose genre contains “metal”. This is not the same as −metal, which searches for the word “metal” anywhere in indexed text to exclude matching notes.',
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
      note: 'Must include “chorus” and “pad”, must not include “sidechain”, genre contains ambient, the title is not part of a compilation but is part of a mix. Short booleans c and m use the values y or n; long booleans compilation and mix use the values yes or no.',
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
    optionalDetails: 'Optional info',
    editNote: 'Edit a note',
    tips: 'Tips & tricks',
    operatorsAndQuotes: 'Operators and quotes',
    filters: 'Filters',
    examples: 'Examples',
    troubleshooting: 'Good to know',
  },
  sections: {
    aboutSparkae: {
      title: 'ABOUT SPARKAE',
      paragraphs: [
        [
          { b: 'Sparkae' },
          { t: ' helps music producers, sound professionals, and curious music lovers fuel their ' },
          { b: 'musical creativity' },
          { t: '.' },
        ],
        [
          { t: 'Transform your sparks of inspiration (songs, concerts, references, etc.) into ' },
          { b: 'structured text notes' },
          { t: ": each can describe a " },
          { b: 'musical event' },
          { t: " that's important to you in " },
          { b: 'natural language' },
          { t: ', with the option to add free-form comments on any other topic that comes to mind.' },
        ],
        [
          { t: 'When you need to flesh out an intuition or idea during a studio session, ' },
          { b: 'structured search and filters' },
          { t: ' allow you to quickly find relevant notes. Reviewing these notes can reignite your creative spark.' },
        ],
      ],
    },
    captureNotes: {
      title: 'CAPTURE & EDIT NOTES',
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
          { t: 'Describe this event in ' },
          { b: 'natural language' },
          { t: ', using your own musical or technical vocabulary, and enrich your notes over time.' },
        ],
        [
          { t: 'When you start a studio session - with a vague idea, a rough draft of a project, or simply the desire to program a rhythm or a synth preset - ' },
          { b: 'Search' },
          { t: ' function brings up your previous notes using a few relevant keywords, sparking your creativity.' },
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
              { t: ' — The description is required and forms the core of the note: describe the musical event in your own words. Start Time and End Time are also required (mm:ss or hh:mm:ss format; End Time must be greater than Start Time).' },
            ],
            [
              { t: 'Confirm your note with the ' },
              { b: 'Save button' },
              { t: '. A field containing an error will display a ' },
              { b: 'red message' },
              { t: ' below it. The Save button will remain inactive until each required value is valid.' },
            ],
          ],
        },
        optionalDetails: {
          title: 'Optional Info',
          paragraphs: [
            [
              { t: 'Open the ' },
              { b: 'OPTIONAL INFO' },
              { t: ' panel to enter the track number, duration, tempo (BPM), label, year, compilation/mix flags, and your comment. None of these fields will prevent recording.' },
            ],
            [
              { t: 'Comment is intended to provide additional context (equipment, session notes, reminders) – not to describe the musical event itself.' },
            ],
            [
              { t: "If your initial note was captured in a rush, you can edit it later and add any missing information when you're more relaxed and focused." },
            ],
          ],
        },
        editNote: {
          title: 'Edit a Note',
          paragraphs: [
            [
              { t: "You don't need to fill out a note completely when you create it. If you're in a hurry, save it by only filling in the " },
              { b: 'required fields' },
              { t: ', especially the ' },
              { b: 'description of the musical event' },
              { t: ": that's all you need!" },
            ],
            [
              { t: 'You can then reopen your note and complete it using the ' },
              { b: 'Edit button' },
              { t: ' at the bottom of the screen. Add all the necessary details and refine your text: this will improve search results.' },
            ],
            [
              { b: 'Sparkae' },
              { t: ' goes with you everywhere you go with your smartphone. Even a few minutes on public transport with headphones is enough to jot down a musical idea that captivated you. Complete and refine it later, during a quieter moment. You can then draw inspiration from your notes for your musical projects!' },
            ],
          ],
        },
        tips: {
          title: 'Tips & Tricks',
          paragraphs: [
            [
              { b: 'Autocomplete' },
              { t: ' offers suggestions for the Artist, Album, Title, Genre, and Label fields based on previously saved notes.' },
            ],
            [
              { b: 'Sparkae' },
              { t: ' remains fully usable ' },
              { b: 'without a mobile network or Wi-Fi' },
              { t: '. You can ' },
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
              { t: ' header to reopen this section at any time.' },
            ],
          ],
        },
      },
    },
    searchForNotes: {
      title: 'SEARCH FOR NOTES',
      intro: [
        [
          { b: 'Search function' },
          { t: ' allows you to combine ' },
          { b: 'keywords' },
          { t: ' of your choice with optional ' },
          { b: 'structured filters' },
          { t: '. Matching is tolerant (case-insensitive, accents are ignored). With multiple keywords, the search bar functions like an ' },
          { b: 'OR operator' },
          { t: ': a result matches if one of them is present, unless you use the ' },
          { b: '+ or - operators' },
          { t: ' described below.' },
        ],
      ],
      subsections: {
        operators: {
          title: 'Operators & Quotes',
          bullets: [
            { lead: 'Plain word', body: 'Optional match (OR with other plain words).' },
            { lead: '+word', body: 'Required: the note must contain this word somewhere in indexed text.' },
            { lead: '−word', body: 'Excluded: the note must not contain this word.' },
            {
              lead: '"several words"',
              body: 'Double quotes group spaces: text inside quotes forms one complete keyword. Close every opening quote; a message warns you if a quote is left unclosed.',
            },
            {
              lead: 'filter:value',
              body: 'Structured filter: alias (short or long) followed by ":" then value. Filters are described in detail below. Use the +filter:value or -filter:value syntax to require or exclude a match.',
            },
          ],
        },
        filters: {
          title: 'Filters',
          introParagraphs: [
            [
              { t: 'The syntax for a filter is ' },
              { b: 'filter:value' },
              { t: '. Each filter supported by the ' },
              { b: 'Search function' },
              { t: ' is listed below with its short and long aliases. Texts are accent-insensitive. Values can be single words or multi-words.' },
            ],
            [
              { t: 'Multi-word values: enclose them in ' },
              { b: 'double quotes' },
              { t: ' (e.g., title:"it\'s my life").' },
            ],
            [
              { b: 'Boolean filters' },
              { t: ' for the Compilation and Mix groupings: the short aliases (' },
              { b: 'c' },
              { t: ' and ' },
              { b: 'm' },
              { t: ') accept the values y or n; the long aliases (compilation and mix) accept the values yes or no.' },
            ],
            [
              { b: 'Time filters' },
              { t: ' (for the Start Time, End Time, and Duration fields): use the format ' },
              { b: 'hh:mm:ss' },
              { t: ' in the search (e.g., 01:05:30). During capture, input in the ' },
              { b: 'mm:ss' },
              { t: ' format is also accepted; values are stored in the hh:mm:ss format in the database.' },
            ],
          ],
          tagGroups: [
            { category: 'MUSICAL EVENT', fields: ['description', 'startTime', 'endTime'] },
            { category: 'TRACK INFO', fields: ['artist', 'album', 'title', 'genre'] },
            {
              category: 'OPTIONAL INFO',
              fields: ['trackNumber', 'duration', 'tempo', 'label', 'releaseYear', 'isCompilation', 'isMix', 'comments'],
            },
            {
              category: 'NOTE INFO',
              intro: 'These filters apply to each note’s creation date.',
              introAfterTable: true,
              fields: ['noteDate', 'noteYear', 'noteMonth', 'noteDay'],
            },
          ],
        },
        examples: { title: 'Examples' },
        troubleshooting: {
          title: 'Good to know',
          bullets: [
            {
              lead: 'Unknown filter',
              body: [
                {
                  t: 'If the filter alias used is incorrect or unknown, the app displays “',
                },
                { b: 'Unknown filter: xxx.' },
                { t: '” and ignores that filter.' },
              ],
            },
            {
              lead: 'Invalid boolean',
              body: [
                { t: 'The long aliases ' },
                { b: 'compilation' },
                { t: ' and ' },
                { b: 'mix' },
                { t: ' only accept the values ' },
                { b: 'yes' },
                { t: ' or ' },
                { b: 'no' },
                { t: '. The short aliases ' },
                { b: 'c' },
                { t: ' and ' },
                { b: 'm' },
                { t: ' only accept the values ' },
                { b: 'y' },
                { t: ' or ' },
                { b: 'n' },
                { t: '. Any other value triggers a warning and the filter is ignored.' },
              ],
            },
            {
              lead: 'Filter in progress',
              body: [
                { t: 'The ' },
                { b: 'search bar' },
                {
                  t: ' waits until you have finished typing a filter and its value before running the search, so you do not see an error message while typing.',
                },
              ],
            },
          ],
        },
      },
    },
    backupTransfer: {
      title: 'IMPORT & EXPORT NOTES',
      paragraphs: [
        [
          { t: 'Your notes are stored ' },
          { b: 'locally' },
          { t: ' on your smartphone. The ' },
          { b: 'Export CSV' },
          { t: ' and ' },
          { b: 'Import CSV' },
          { t: ' features on the ' },
          { b: 'System > Database' },
          { t: ' page let you back up, move, or share your library as a CSV file.' },
        ],
        [
          { t: 'Use ' },
          { b: 'Export CSV' },
          { t: ' to save all your notes to a file you can archive, send to another device, or share with another Sparkae user.' },
        ],
        [
          { t: 'Use ' },
          { b: 'Import CSV' },
          { t: ' to load notes from a file - for example after switching phones or receiving a library from another Sparkae user. The file must match Sparkae\'s CSV format; invalid rows are rejected and nothing is written to the database until validation succeeds.' },
        ],
      ],
    },
  },
};
