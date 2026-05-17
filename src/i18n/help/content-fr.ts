import type { HelpContent } from '@/i18n/help/types';

export const helpFr: HelpContent = {
  fieldLabels: {
    noteYear: 'Année',
    noteMonth: 'Mois',
    noteDate: 'Date complète',
    noteDay: 'Jour du mois',
    artist: 'Artiste',
    album: 'Album',
    title: 'Titre',
    genre: 'Genre',
    description: 'Description',
    startTime: 'Heure de début',
    endTime: 'Heure de fin',
    trackNumber: 'N° de piste',
    duration: 'Durée',
    tempo: 'Tempo',
    label: 'Label',
    releaseYear: 'Année',
    isCompilation: 'Compilation',
    isMix: 'Mix',
    comments: 'Commentaires',
  },
  filterTableHeaders: {
    filter: 'Filtre',
    short: 'Court',
    long: 'Long',
  },
  exampleQueries: [
    {
      kind: 'operators',
      title: 'Mots-clés optionnels (OU)',
      operatorLabel: 'Recherche par mots-clés naturels',
      query: 'vinyl sampling',
      note: 'Chaque mot est une option : une note apparaît dans les résultats si l’un de ces termes est trouvé dans le texte indexé. Utilisez +vinyl +sampling lorsque chaque terme doit correspondre.',
    },
    {
      kind: 'operators',
      title: 'Mots-clés obligatoires et exclus',
      operatorLabel: 'Opérateurs d’inclusion et d’exclusion',
      query: '+guitar -drum',
      note: 'Correspond aux notes qui doivent inclure « guitar » et ne doivent pas inclure « drum ». Les autres mots sont optionnels (style OU).',
    },
    {
      kind: 'filters',
      title: 'Artiste contient du texte',
      queryShort: 'ar:goldie',
      queryLong: 'artist:goldie',
      note: 'Correspond aux notes dont l’artiste normalisé contient « goldie ».',
    },
    {
      kind: 'filters',
      title: 'Valeur multi-mots entre guillemets',
      queryShort: 'ar:"aes dana"',
      queryLong: 'artist:"aes dana"',
      note: 'Correspond aux notes dont l’artiste est l’expression complète « aes dana » ; les espaces à l’intérieur des guillemets restent dans la valeur. Les accents sont ignorés lors de la correspondance.',
    },
    {
      kind: 'filters',
      title: 'Exclure un filtre',
      queryShort: '-g:metal',
      queryLong: '-genre:metal',
      note: 'Exclut les notes qui correspondent à ce filtre structuré (genre contenant « metal »). Ce n’est pas la même chose que −metal, qui recherche le mot « metal » n’importe où dans le texte indexé.',
    },
    {
      kind: 'filters',
      title: 'Combiner filtres et mots-clés',
      queryShort: 'ny:2024 g:jazz live',
      queryLong: 'noteyear:2024 genre:jazz live',
      note: 'Note créée en 2024, genre jazz, et le mot « live » comme terme optionnel.',
    },
    {
      kind: 'filters',
      title: 'Opérateurs, mots-clés et filtres',
      queryShort: '+chorus +pad -sidechain g:ambient c:n m:y',
      queryLong: '+chorus +pad -sidechain genre:ambient compilation:no mix:yes',
      note: 'Doit inclure « chorus » et « pad », ne doit pas inclure « sidechain », genre ambient, sorties non compilation (c:n / compilation:no), et pistes mix (m:y / mix:yes). Les booléens courts utilisent y ou n ; les booléens longs utilisent yes ou no.',
    },
  ],
  examples: {
    shortFilter: 'Filtre court',
    longFilter: 'Filtre long',
  },
  accessibility: {
    aboutSparkae: 'À propos de Sparkae',
    captureNotesHelp: 'Aide sur la capture et la modification de notes',
    searchNotesHelp: 'Aide sur la recherche de notes',
    backupTransferHelp: 'Aide sur la sauvegarde et le transfert',
    requiredFields: 'Champs obligatoires',
    optionalDetails: 'Détails optionnels',
    editNote: 'Éditer une note',
    tips: 'Conseils',
    operatorsAndQuotes: 'Opérateurs et guillemets',
    filters: 'Filtres',
    examples: 'Exemples',
    troubleshooting: 'Dépannage',
  },
  sections: {
    aboutSparkae: {
      title: 'À PROPOS DE SPARKAE',
      paragraphs: [
        [
          { b: 'Sparkae' },
          { t: ' aide les producteurs de musique, les professionnels du son et les auditeurs curieux à garder la ' },
          { b: 'créativité musicale' },
          { t: ' à portée de main.' },
        ],
        [
          { t: 'Transformez des étincelles d’inspiration — morceaux, concerts, références, etc. — en ' },
          { b: 'notes textuelles structurées' },
          { t: ' : chacune peut décrire un ' },
          { b: 'événement musical' },
          { t: ' qui compte pour vous en ' },
          { b: 'langage simple' },
          { t: ', plus des commentaires libres pour tout le reste.' },
        ],
        [
          { t: 'Quand vous devez agir sur une intuition ou une direction, la ' },
          { b: 'recherche structurée et les filtres' },
          { t: ' font ressortir les bonnes notes rapidement. Les relire peut raviver votre élan créatif.' },
        ],
      ],
    },
    captureNotes: {
      title: 'CAPTURER/ÉDITER DES NOTES',
      intro: [
        [
          { b: 'Capture' },
          { t: ' transforme un ' },
          { b: 'événement musical' },
          { t: ' qui a retenu votre attention en ' },
          { b: 'note textuelle structurée' },
          { t: ' : un son, une ambiance, une phrase musicale ou une technique repérée dans un morceau que vous souhaitez réutiliser en session studio.' },
        ],
        [
          { t: 'Décrivez-le en ' },
          { b: 'langage naturel' },
          { t: ', avec votre propre vocabulaire musical ou technique, et enrichissez vos notes au fil du temps.' },
        ],
        [
          { t: 'Au début d’une session studio — avec une idée vague, une ébauche de projet ou simplement l’envie de programmer un rythme ou un preset de synthé — la ' },
          { b: 'recherche dans Sparkae' },
          { t: ' fait remonter vos notes précédentes avec quelques mots-clés pertinents et ravive votre créativité.' },
        ],
      ],
      subsections: {
        requiredFields: {
          title: 'Champs obligatoires',
          paragraphs: [
            [
              { b: 'INFOS MORCEAU' },
              { t: ' — Artiste, album, titre et genre sont tous obligatoires.' },
            ],
            [
              { b: 'ÉVÉNEMENT MUSICAL' },
              { t: ' — La description est obligatoire et constitue le cœur de la note : décrivez le moment musical avec vos mots. Heure de début et heure de fin sont obligatoires aussi (format mm:ss ou hh:mm:ss ; la fin doit être après le début).' },
            ],
            [
              { t: 'Appuyez sur le ' },
              { b: 'bouton Enregistrer' },
              { t: ' pour valider votre note. Les erreurs s’affichent sous le champ. Le bouton Enregistrer reste inactif tant que chaque valeur obligatoire n’est pas valide.' },
            ],
          ],
        },
        optionalDetails: {
          title: 'Détails optionnels',
          paragraphs: [
            [
              { t: 'Ouvrez ' },
              { b: 'DÉTAILS OPTIONNELS' },
              { t: ' pour le numéro de piste, la durée, le tempo (BPM), le label, l’année, les indicateurs compilation/mix et les commentaires. Aucun de ces champs ne bloque l’enregistrement.' },
            ],
            [
              { t: 'Les commentaires servent au contexte supplémentaire (matériel, notes de session, rappels) — pas à l’événement musical lui-même.' },
            ],
            [
              { t: 'Si le premier enregistrement était précipité, vous pouvez rouvrir la note plus tard et compléter les ' },
              { b: 'détails optionnels' },
              { t: ' quand vous avez plus de temps.' },
            ],
          ],
        },
        editNote: {
          title: 'Éditer une note',
          paragraphs: [
            [
              { t: 'Vous n’avez pas besoin de terminer une note en une seule fois. Quand le temps manque, enregistrez avec les ' },
              { b: 'champs obligatoires' },
              { t: ' et la ' },
              { b: 'description de l’événement musical' },
              { t: ' — c’est déjà l’essentiel de la note.' },
            ],
            [
              { t: 'Plus tard, ouvrez la même note depuis l’accueil, la recherche ou le détail de la note, appuyez sur le ' },
              { b: 'bouton Éditer' },
              { t: ' en bas de l’écran, et sur l’écran ' },
              { b: 'Éditer la note' },
              { t: ' ajoutez des ' },
              { b: 'détails optionnels' },
              { t: ' ou affinez ce que vous avez écrit.' },
            ],
            [
              { t: 'Comme ' },
              { b: 'Sparkae' },
              { t: ' vit sur votre téléphone, une ' },
              { b: 'capture rapide' },
              { t: ' en déplacement — même quelques minutes dans les transports avec un casque — suffit pour garder l’idée. Un ' },
              { b: 'moment plus calme' },
              { t: ' est le bon moment pour ' },
              { b: 'compléter et peaufiner' },
              { t: ' la note.' },
            ],
          ],
        },
        tips: {
          title: 'Conseils',
          paragraphs: [
            [
              { b: 'L’autocomplétion' },
              { t: ' propose des valeurs pour artiste, album, titre, genre et label à partir des notes déjà enregistrées.' },
            ],
            [
              { b: 'Sparkae' },
              { t: ' reste pleinement utilisable sans réseau ni Wi‑Fi. Vous pouvez ' },
              { b: 'capturer' },
              { t: ' et enregistrer des notes ' },
              { b: 'localement' },
              { t: ' sur votre smartphone.' },
            ],
            [
              { t: 'Utilisez l’icône ' },
              { b: 'Aide' },
              { t: ' dans l’en-tête ' },
              { b: 'Capture' },
              { t: ' pour rouvrir cette section à tout moment.' },
            ],
          ],
        },
      },
    },
    searchForNotes: {
      title: 'RECHERCHER DES NOTES',
      intro:
        'La recherche combine des jetons en texte libre avec des filtres structurés optionnels. Les jetons correspondent de façon souple (accents ignorés, insensible à la casse). Plusieurs mots optionnels se comportent comme un OU : une note correspond si l’un d’eux est trouvé, sauf si vous utilisez les opérateurs + ou −.',
      subsections: {
        operators: {
          title: 'Opérateurs et guillemets',
          bullets: [
            { lead: 'Mot simple', body: 'Correspondance optionnelle (OU avec les autres mots simples).' },
            { lead: '+mot', body: 'Obligatoire : la note doit contenir ce mot quelque part dans le texte indexé.' },
            { lead: '−mot', body: 'Exclu : la note ne doit pas contenir ce mot.' },
            {
              lead: '« quelques mots »',
              body: 'Les guillemets doubles regroupent les espaces : seul le texte entre guillemets forme un jeton. Fermez chaque guillemet ouvrant, sinon un avertissement s’affichera.',
            },
            {
              lead: 'filtre:valeur',
              body: 'Filtre structuré : alias (court ou long), deux-points, puis valeur. Préfixez +filtre:valeur ou −filtre:valeur pour exiger ou exclure la correspondance.',
            },
          ],
        },
        filters: {
          title: 'Filtres',
          introParagraphs: [
            'Chaque filtre pris en charge est listé ci-dessous avec ses alias courts et longs. Les valeurs sont normalisées comme les jetons simples, sauf indication contraire.',
            'Texte insensible aux accents. Valeurs multi-mots : entourez-les de guillemets doubles, par ex. title:"it\'s my life".',
            'Filtres booléens (Compilation, Mix) : les alias courts (c, m) acceptent y ou n ; les alias longs acceptent yes ou no.',
            'Filtres temporels (heure de début, heure de fin, durée) : utilisez hh:mm:ss dans la recherche (ex. 01:05:30). Lors de la capture, la saisie mm:ss est aussi acceptée ; les valeurs sont stockées en hh:mm:ss.',
          ],
          tagGroups: [
            { category: 'ŒUVRE MUSICALE', fields: ['artist', 'album', 'title', 'genre'] },
            { category: 'ÉVÉNEMENT MUSICAL', fields: ['description', 'startTime', 'endTime', 'comments'] },
            {
              category: 'INFOS MORCEAU',
              fields: ['trackNumber', 'duration', 'tempo', 'label', 'releaseYear', 'isCompilation', 'isMix'],
            },
            {
              category: 'DATES DE NOTE',
              intro: 'Ces filtres s’appliquent à la date de création de chaque note.',
              introAfterTable: true,
              fields: ['noteDate', 'noteYear', 'noteMonth', 'noteDay'],
            },
          ],
        },
        examples: { title: 'Exemples' },
        troubleshooting: {
          title: 'Dépannage',
          bullets: [
            {
              lead: 'Filtre inconnu',
              body: 'Si l’alias n’est pas dans la liste ci-dessus, l’analyseur affiche « Filtre inconnu : … » et ignore ce jeton.',
            },
            {
              lead: 'Booléen invalide',
              body: 'compilation/mix n’acceptent que yes/no ; c/m n’acceptent que y/n. Toute autre valeur génère un avertissement et le jeton est ignoré.',
            },
            {
              lead: 'Filtre incomplet',
              body: 'Un jeton comme ar: sans valeur encore est ignoré jusqu’à ce que vous ayez terminé la saisie.',
            },
          ],
        },
      },
    },
    backupTransfer: {
      title: 'IMPORTER/EXPORTER DES NOTES',
      paragraphs: [
        [
          { t: 'Vos notes sont stockées ' },
          { b: 'localement' },
          { t: ' sur votre smartphone. ' },
          { b: 'Exporter CSV' },
          { t: ' et ' },
          { b: 'Importer CSV' },
          { t: ' sur la page ' },
          { b: 'Système > Base de données' },
          { t: ' permettent de sauvegarder, déplacer ou partager votre bibliothèque sous forme de fichier.' },
        ],
        [
          { t: 'Utilisez ' },
          { b: 'Exporter CSV' },
          { t: ' pour enregistrer toutes les notes dans un fichier que vous pouvez archiver, envoyer sur un autre appareil ou partager avec un autre utilisateur Sparkae.' },
        ],
        [
          { t: 'Utilisez ' },
          { b: 'Importer CSV' },
          { t: ' pour charger des notes depuis un fichier — par exemple après un changement de téléphone ou en recevant une bibliothèque de quelqu’un d’autre. Le fichier doit respecter le format CSV de Sparkae ; les lignes invalides sont rejetées et rien n’est écrit tant que la validation n’a pas réussi.' },
        ],
      ],
    },
  },
};
