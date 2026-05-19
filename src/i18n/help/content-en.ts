import type { HelpContent } from '@/i18n/help/types';

export const helpEn: HelpContent = {
  fieldLabels: {
    isFavorite: 'Favorite',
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
    webLink: 'Web Link',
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
      note: 'Must include “chorus” and “pad”, must not include “sidechain”, genre contains ambient, the title is not part of a compilation but is part of a mix.',
    },
  ],
  examples: {
    shortFilter: 'Short filter',
    longFilter: 'Long filter',
  },
  accessibility: {
    aboutSparkay: 'About Sparkay',
    captureNotesHelp: 'Capture/edit notes help',
    searchNotesHelp: 'Search for notes help',
    backupTransferHelp: 'Import/export notes help',
    backupExportCsv: 'Export CSV',
    backupImportCsv: 'Import CSV',
    requiredFields: 'Required fields',
    optionalDetails: 'Optional info',
    editNote: 'Edit a note',
    tips: 'Tips & tricks',
    operatorsAndQuotes: 'Operators and quotes',
    filters: 'Filters',
    examples: 'Examples',
    troubleshooting: 'Good to know',
    navigationHelp: 'Navigation help',
    userInterfaceHelp: 'User interface help',
    navigationBottomTabs: 'Tabs',
    navigationPages: 'Pages',
    navigationContextualHelp: 'Contextual help',
    navigationHome: 'Home screen',
    navigationCapture: 'Capture screen',
    navigationSearch: 'Search screen',
    navigationNoteDetail: 'Detailed note screen',
    navigationQuickFunctions: 'Back to the previous screen',
    userInterfaceLanguage: 'Language',
    userInterfaceTheme: 'Theme',
    userInterfaceColor: 'Color',
  },
  sections: {
    aboutSparkay: {
      title: 'ABOUT SPARKAY',
      paragraphs: [
        [
          { b: 'Sparkay' },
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
          { t: ' allow you to quickly find relevant notes. Re-reading your notes can then stimulate or reignite your creative spark. ' },
          { i: { name: 'sparkles', size: 14 } },
        ],
      ],
    },
    navigation: {
      title: 'NAVIGATION',
      intro: [
        [
          { t: 'Sparkay is built around ' },
          { b: 'five tabs' },
          { t: ' at the bottom of the screen: ' },
          { b: 'Home' },
          { t: ', ' },
          { b: 'Capture' },
          { t: ', ' },
          { b: 'Search' },
          { t: ', ' },
          { b: 'Help' },
          { t: ', and ' },
          { b: 'System' },
          { t: '.' },
        ],
        [
          { b: 'Capture' },
          { t: ' and ' },
          { b: 'Search' },
          { t: ' are the heart of the app: record notes when inspiration strikes, then find them again and draw inspiration from them.' },
        ],
      ],
      subsections: {
        bottomTabs: {
          title: 'Tabs',
          bullets: [
            {
              leadIcons: [{ name: 'home' }],
              lead: 'Home',
              body: 'Your recent notes at a glance: relive recent ideas and jump into Capture or Search.',
            },
            {
              leadIcons: [{ name: 'create' }],
              lead: 'Capture',
              body: 'Turn a musical moment that caught your attention into a structured note.',
            },
            {
              leadIcons: [{ name: 'sparkles' }],
              lead: 'Search',
              body: 'Find notes by keywords and filters when you need inspiration in the studio.',
            },
            {
              leadIcons: [{ name: 'help-circle' }],
              lead: 'Help',
              body: 'This guide.',
            },
            {
              leadIcons: [{ name: 'cog' }],
              lead: 'System',
              body: 'Preferences, backups, and advanced tools.',
            },
          ],
        },
        pages: {
          title: 'Pages',
          intro: [
            [
              { t: 'Each screen shows a ' },
              { b: 'title bar' },
              { t: ' at the top on a colored background. It names the page and usually offers ' },
              { b: 'icon buttons' },
              { t: ' for actions. A ' },
              { b: 'white' },
              { t: ' icon is active; a ' },
              { b: 'subdued' },
              { t: ' icon is inactive for now. The page title is tappable—see ' },
              { b: 'User Interface' },
              { t: ' in this Help page.' },
            ],
          ],
          bullets: [],
        },
        quickFunctions: {
          title: 'Back to the previous screen',
          bullets: [
            {
              leadIcons: [{ name: 'chevron-back', size: 16 }],
              lead: 'Back',
              body: 'When available, this Back button appears in the top-left of the page title bar and returns you to the previous screen.',
            },
          ],
        },
        home: {
          title: 'Home',
          intro: [
            [
              { t: 'Home focuses on your ' },
              { b: 'recent notes' },
              { t: ' with nothing extra in the way: a quick way back into your ideas before a session.' },
            ],
          ],
          bullets: [
            {
              leadIcons: [{ name: 'swap-vertical-outline', size: 17 }, { name: 'grid', size: 15 }],
              lead: 'Note display mode',
              body: 'Browse recent notes as a continuous scroll or as a paged grid.',
            },
          ],
        },
        capture: {
          title: 'Capture',
          bullets: [
            {
              lead: 'Track info first',
              body: [
                { t: 'Start with ' },
                { b: 'track info' },
                { t: ': only ' },
                { b: 'Artist' },
                { t: ' and ' },
                { b: 'Title' },
                { t: ' are required — like a web radio or car display (e.g. “Michael Jackson — Billie Jean”). That is often enough to find the track again later.' },
              ],
            },
            {
              lead: 'Musical event',
              body: [
                { t: 'The ' },
                { b: 'musical event' },
                { t: ' is the heart of the note: describe what caught your ear and mark the ' },
                { b: 'start' },
                { t: ' and ' },
                { b: 'end' },
                { t: ' points in the track.' },
              ],
            },
            {
              lead: 'Optional details',
              body: [
                { t: 'Open ' },
                { b: 'Optional info' },
                { t: ' at the bottom of the form to add album, genre, track number, tempo, label, a web link, comments, and more. They are not required to save, but they ' },
                { b: 'refine Search' },
                { t: ' and filters.' },
              ],
            },
          ],
        },
        search: {
          title: 'Search',
          bullets: [
            {
              leadIcons: [{ name: 'sparkles' }],
              leadMatchCount: '7',
              lead: 'Match indicator',
              body: 'When your query finds notes, the sparkles and count light up and show how many notes matched.',
            },
            {
              leadIcons: [{ name: 'swap-vertical-outline', size: 17 }, { name: 'grid', size: 15 }],
              lead: 'Note display mode',
              body: 'Browse the list of notes from your search as a continuous scroll or as a paged grid.',
            },
            {
              leadIcons: [{ name: 'bookmark', size: 14 }],
              lead: 'Save query',
              body: [
                { t: 'Adds the current search to ' },
                { b: 'Recent queries' },
                { t: ' so you can reuse a successful inspiration search later.' },
              ],
            },
          ],
        },
        noteDetail: {
          title: 'Detailed note',
          bullets: [
            {
              leadIcons: [{ name: 'play-skip-back' }],
              lead: 'First note',
              body: 'Jump to the first note in the list.',
            },
            {
              leadIcons: [{ name: 'caret-back' }],
              lead: 'Previous note',
              body: 'Show the previous note in that list.',
            },
            {
              leadIcons: [{ name: 'caret-forward' }],
              lead: 'Next note',
              body: 'Show the next note in that list.',
            },
            {
              leadIcons: [{ name: 'play-skip-forward' }],
              lead: 'Last note',
              body: 'Jump to the last note in the list.',
            },
            {
              leadIcons: [{ name: 'reorder-four' }],
              lead: 'Back to the note list',
              body: [
                { t: 'Return to Search or Home with your place in the list preserved. A small ' },
                { i: { name: 'hand-left', size: 13 } },
                { t: ' icon marks the note you opened from the list: when you go back, you see which one first caught your attention.' },
              ],
            },
            {
              leadIcons: [{ name: 'heart' }],
              lead: 'Favorite',
              body: [
                { t: 'Mark a note you want to find quickly. On the ' },
                { b: 'Search' },
                { t: ' page, filters ' },
                { b: 'f:' },
                { t: ' or ' },
                { b: 'favorite:' },
                { t: ' accept y or n (short alias) or yes or no (long alias) to list only notes marked as favorites.' },
              ],
            },
          ],
        },
        contextualHelp: {
          title: 'Contextual help',
          bullets: [
            {
              leadIcons: [{ name: 'help', size: 16 }],
              lead: 'Help icon',
              body: [
                { t: 'This icon appears in the title bar and sometimes elsewhere (for example in the search field). A tap opens this ' },
                { b: 'Help' },
                { t: ' page, directly in the matching section.' },
              ],
            },
          ],
        },
      },
    },
    userInterface: {
      title: 'USER INTERFACE',
      intro: [
        [
          { t: 'You can adjust language, theme, and colors in the ' },
          { b: 'System > Settings' },
          { t: ' tab. You can also change these quickly by tapping page titles, as described in the sections below (see ' },
          { b: 'Quick functions' },
          { t: ').' },
        ],
      ],
      subsections: {
        language: {
          title: 'Language',
          bullets: [
            {
              lead: 'Language choice',
              body: [
                { t: 'Sparkay is available in ' },
                { b: 'English' },
                { t: ' and ' },
                { b: 'French' },
                { t: '. On the ' },
                { b: 'System > Settings' },
                { t: ' page, select ' },
                { b: 'System' },
                {
                  t: ' language to match your smartphone. You can also set a fixed language by choosing ',
                },
                { b: 'English' },
                { t: ' or ' },
                { b: 'French' },
                { t: '.' },
              ],
            },
            {
              lead: 'Quick function',
              body: [
                { t: 'On the page title, a ' },
                { b: 'long press' },
                { t: ' switches immediately between English and French.' },
              ],
            },
          ],
        },
        theme: {
          title: 'Theme',
          bullets: [
            {
              lead: 'Theme choice',
              body: [
                { t: 'On the ' },
                { b: 'System > Settings' },
                { t: ' page, select the ' },
                { b: 'System' },
                {
                  t: ' theme to match your smartphone. You can also set a fixed theme by choosing ',
                },
                { b: 'Light' },
                { t: ' or ' },
                { b: 'Dark' },
                { t: '.' },
              ],
            },
            {
              lead: 'Quick function',
              body: [
                { t: 'A ' },
                { b: 'short tap' },
                { t: ' on the page title toggles between light and dark appearance right away.' },
              ],
            },
          ],
        },
        color: {
          title: 'Color',
          bullets: [
            {
              lead: 'Main color',
              body: [
                {
                  t: 'Tap a color swatch to set the app’s main color. An icon ',
                },
                { i: { name: 'sparkles', size: 14 } },
                { t: ' appears in the center of the swatch to show the current color.\n\n' },
                { t: 'Tap the ' },
                { b: 'Random' },
                { t: ' button to change the color at random each time the app launches.\n\n' },
                { t: 'Tap a second time to enable ' },
                { b: 'Random+' },
                {
                  t: ' mode: the color still changes at launch, and also on a regular interval based on the duration you set in minutes in the dropdown.\n\n',
                },
                { t: 'When ' },
                { b: 'Random/Random+' },
                { t: ' mode is on, tapping a swatch turns the mode off and fixes the color.' },
              ],
            },
            {
              lead: 'Quick function',
              body: [
                { t: 'A ' },
                { b: 'double tap' },
                { t: ' on the page title changes the app color by cycling through the palette on the ' },
                { b: 'Settings' },
                { t: ' page. This also turns off any random mode that is currently active.' },
              ],
            },
          ],
        },
      },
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
              { t: ' — Only Artist and Title are required (e.g. radio-style “Artist — Title”).' },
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
              { t: ' panel to enter album, genre, track number, duration, tempo (BPM), label, year, compilation/mix flags, a link, and your comment. None of these fields will prevent recording.' },
            ],
            [
              { t: 'The ' },
              { b: 'Web Link' },
              { t: ' field stores a web address to your reference material (for example YouTube, Vimeo, Dailymotion, Spotify, Deezer, Bandcamp, or SoundCloud). On the note detail screen, tap the link to open it in your browser or in the relevant app if it is installed.' },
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
              { b: 'Sparkay' },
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
              { b: 'Sparkay' },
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
              { t: ' for the ' },
              { b: 'Compilation' },
              { t: ' and ' },
              { b: 'Mix' },
              { t: ' groupings, and for ' },
              { b: 'Favorites' },
              { t: ': the short aliases (' },
              { b: 'c' },
              { t: ', ' },
              { b: 'm' },
              { t: ', and ' },
              { b: 'f' },
              { t: ') accept y or n; the long aliases (compilation, mix, and favorite) accept yes or no.' },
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
            { category: 'TRACK INFO', fields: ['artist', 'title'] },
            { category: 'MUSICAL EVENT', fields: ['description', 'startTime', 'endTime'] },
            {
              category: 'OPTIONAL INFO',
              fields: [
                'album',
                'genre',
                'trackNumber',
                'duration',
                'tempo',
                'label',
                'releaseYear',
                'isCompilation',
                'isMix',
                'webLink',
                'comments',
              ],
            },
            {
              category: 'NOTE INFO',
              intro: 'Date-type filters apply to each note’s creation date.',
              introAfterTable: true,
              fields: ['isFavorite', 'noteDate', 'noteYear', 'noteMonth', 'noteDay'],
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
                { t: ', ' },
                { b: 'mix' },
                { t: ', and ' },
                { b: 'favorite' },
                { t: ' only accept ' },
                { b: 'yes' },
                { t: ' or ' },
                { b: 'no' },
                { t: '. The short aliases ' },
                { b: 'c' },
                { t: ', ' },
                { b: 'm' },
                { t: ', and ' },
                { b: 'f' },
                { t: ' only accept ' },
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
      intro: [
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
      ],
      subsections: {
        exportCsv: {
          title: 'EXPORT CSV',
          paragraphs: [
            [
              { t: 'Use ' },
              { b: 'Export CSV' },
              { t: ' to save all your notes to a file you can archive, send to another device, or share with another Sparkay user.' },
            ],
          ],
        },
        importCsv: {
          title: 'IMPORT CSV',
          paragraphs: [
            [
              { t: 'Use ' },
              { b: 'Import CSV' },
              { t: ' to load notes from a file - for example after switching phones or receiving a library from another Sparkay user. The file must match Sparkay\'s CSV format; invalid rows are rejected and nothing is written to the database until validation succeeds.' },
            ],
          ],
        },
      },
    },
  },
};
