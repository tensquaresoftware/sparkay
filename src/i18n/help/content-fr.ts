import type { HelpContent } from '@/i18n/help/types';

export const helpFr: HelpContent = {
  fieldLabels: {
    noteYear: 'Année',
    noteMonth: 'Mois',
    noteDate: 'Date',
    noteDay: 'Jour du mois',
    artist: 'Artiste',
    album: 'Album',
    title: 'Titre',
    genre: 'Genre',
    description: 'Description',
    startTime: 'Début',
    endTime: 'Fin',
    trackNumber: 'N° de piste',
    duration: 'Durée',
    tempo: 'Tempo',
    label: 'Label',
    releaseYear: 'Année',
    isCompilation: 'Compilation',
    isMix: 'Mix',
    comments: 'Commentaire',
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
      operatorLabel: 'Opérateurs d’inclusion/exclusion',
      query: '+guitar -drum',
      note: 'Correspond aux notes qui doivent inclure « guitar » et ne doivent pas inclure « drum ». Les autres mots sont optionnels (style OU).',
    },
    {
      kind: 'filters',
      title: 'Filtrer sur un nom d’artiste simple',
      queryShort: 'ar:goldie',
      queryLong: 'artist:goldie',
      note: 'Correspond aux notes dont le nom d’artiste contient « goldie ».',
    },
    {
      kind: 'filters',
      title: 'Filtrer sur un nom composé',
      queryShort: 'ar:"aes dana"',
      queryLong: 'artist:"aes dana"',
      note: 'Correspond aux notes dont l’artiste est l’expression complète « aes dana » ; les espaces à l’intérieur des guillemets font partie intégrante du nom recherché. Les accents sont ignorés lors de la correspondance.',
    },
    {
      kind: 'filters',
      title: 'Exclure un filtre',
      queryShort: '-g:metal',
      queryLong: '-genre:metal',
      note: 'Exclut les notes dont le genre contient « metal ». Ce n’est pas la même chose que −metal, qui recherche le mot « metal » n’importe où dans le texte indexé pour exclure les notes correspondantes.',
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
      note: 'Doit inclure « chorus » et « pad », ne doit pas inclure « sidechain », le genre contient ambient, le titre ne fait pas partie d’une compilation mais fait partie d’un mix. Les booléens courts c et m utilisent les valeurs y ou n ; les booléens longs compilation et mix utilisent les valeurs yes ou no.',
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
    optionalDetails: 'Infos optionnelles',
    editNote: 'Éditer une note',
    tips: 'Conseils & astuces',
    operatorsAndQuotes: 'Opérateurs & guillemets',
    filters: 'Filtres',
    examples: 'Exemples',
    troubleshooting: 'Bon à savoir',
  },
  sections: {
    aboutSparkae: {
      title: 'À PROPOS DE SPARKAE',
      paragraphs: [
        [
          { b: 'Sparkae' },
          { t: ' aide les producteurs de musique, les professionnels du son et les mélomanes curieux à stimuler leur ' },
          { b: 'créativité musicale' },
          { t: '.' },
        ],
        [
          { t: 'Transformez vos étincelles d’inspiration (morceaux, concerts, références, etc.) en ' },
          { b: 'notes textuelles structurées' },
          { t: ' : chacune peut décrire un ' },
          { b: 'événement musical' },
          { t: ' important pour vous en ' },
          { b: 'langage naturel' },
          { t: ', avec la possibilité d’ajouter des commentaires libres pour tout autre sujet qui vous passe par la tête.' },
        ],
        [
          { t: 'Lorsque vous avez besoin de concrétiser une intuition ou une idée lors d’une session en studio, la ' },
          { b: 'recherche structurée et les filtres' },
          { t: ' vous permettent de retrouver rapidement les notes pertinentes. Relire ces notes peut raviver votre élan créatif.' },
        ],
      ],
    },
    captureNotes: {
      title: 'CAPTURE & ÉDITION DE NOTES',
      intro: [
        [
          { b: 'Capture' },
          { t: ' transforme un ' },
          { b: 'événement musical' },
          { t: ' ayant retenu votre attention en une ' },
          { b: 'note structurée' },
          { t: ' : un son, une ambiance, une phrase musicale ou une technique repérée dans un morceau et dont vous souhaiteriez vous inspirer pour une future session de studio.' },
        ],
        [
          { t: 'Décrivez cet événement en ' },
          { b: 'langage naturel' },
          { t: ', en utilisant votre propre vocabulaire musical ou technique, et enrichissez vos notes au fil du temps.' },
        ],
        [
          { t: 'Lorsque vous démarrez une session de studio – avec une idée encore floue, une ébauche de projet ou simplement l’envie de programmer un rythme ou un preset de synthé – la fonction ' },
          { b: 'Recherche' },
          { t: ' vous permet de retrouver vos notes précédentes grâce à quelques mots-clés pertinents, stimulant ainsi votre créativité.' },
        ],
      ],
      subsections: {
        requiredFields: {
          title: 'Champs obligatoires',
          paragraphs: [
            [
              { b: 'INFOS DE PISTE' },
              { t: ' — Artiste, album, titre et genre sont obligatoires.' },
            ],
            [
              { b: 'ÉVÈNEMENT MUSICAL' },
              { t: ' — La description est obligatoire et constitue le cœur de la note : décrivez l’évènement musical avec vos propres mots. Les champs Début et Fin sont également obligatoires (format mm:ss ou hh:mm:ss ; Fin doit être supérieur à Début).' },
            ],
            [
              { t: 'Validez la capture de votre note avec le ' },
              { b: 'bouton Enregistrer' },
              { t: '. Un champ présentant une erreur fait apparaître un message rouge en dessous. Le ' },
              { b: 'bouton Enregistrer' },
              { t: ' reste inactif tant que chaque valeur obligatoire n’est pas valide.' },
            ],
          ],
        },
        optionalDetails: {
          title: 'Infos optionnelles',
          paragraphs: [
            [
              { t: 'Ouvrez le panneau ' },
              { b: 'INFOS OPTIONNELLES' },
              { t: ' pour renseigner le numéro de piste, la durée, le tempo (BPM), le label, l’année, les indicateurs compilation/mix et vos commentaires. Aucun de ces champs ne bloque l’enregistrement.' },
            ],
            [
              { t: 'Les commentaires sont prévus pour fournir un contexte supplémentaire (matériel, notes de session, rappels) – pas à décrire l’événement musical lui-même.' },
            ],
            [
              { t: 'Si la capture initiale de votre note s’est faite dans un moment de précipitation, vous pouvez l’éditer plus tard et compléter les infos manquantes dans un moment plus calme et posé.' },
            ],
          ],
        },
        editNote: {
          title: 'Éditer une note',
          paragraphs: [
            [
              { t: 'Il n’est pas nécessaire de renseigner une note complètement lors de sa création. Si vous êtes pressé, enregistrez-la en remplissant uniquement les ' },
              { b: 'champs obligatoires' },
              { t: ', surtout la ' },
              { b: 'description de l’événement musical' },
              { t: ' : c’est déjà l’essentiel !' },
            ],
            [
              { t: 'Vous pourrez ensuite rouvrir votre note et la compléter via le ' },
              { b: 'bouton Éditer' },
              { t: ' en bas de l’écran. Ajoutez tous les détails nécessaires et peaufinez votre texte : cela améliorera les résultats de recherche.' },
            ],
            [
              { b: 'Sparkae' },
              { t: ' vous suit partout dans vos déplacements avec votre smartphone. Même quelques minutes dans les transports en commun avec des écouteurs suffisent pour noter l’idée musicale qui vous a captivé. Complétez-la et peaufinez-la plus tard, lors d’un moment plus calme. Vous pourrez ensuite vous inspirer de vos notes pour vos projets musicaux !' },
            ],
          ],
        },
        tips: {
          title: 'Conseils & Astuces',
          paragraphs: [
            [
              { b: 'L’autocomplétion' },
              { t: ' propose des suggestions pour les champs Artiste, Album, Titre, Genre et Label à partir des notes déjà enregistrées.' },
            ],
            [
              { b: 'Sparkae' },
              { t: ' reste pleinement utilisable ' },
              { b: 'sans réseau mobile ni Wi-Fi' },
              { t: '. Vous pouvez ' },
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
      title: 'RECHERCHE DE NOTES',
      intro: [
        [
          { b: 'La recherche' },
          { t: ' permet de combiner des ' },
          { b: 'mots-clés' },
          { t: ' de votre choix avec des ' },
          { b: 'filtres structurés' },
          { t: ' optionnels. La correspondance est tolérante (insensible à la casse, accents ignorés). Avec plusieurs mots-clés, la barre de recherche fonctionne comme un ' },
          { b: 'OU' },
          { t: ' : une note correspond si l’un d’eux est présent, sauf si vous utilisez les ' },
          { b: 'opérateurs + ou -' },
          { t: ' décrits ci-après.' },
        ],
      ],
      subsections: {
        operators: {
          title: 'Opérateurs & Guillemets',
          bullets: [
            { lead: 'Mot simple', body: 'Correspondance optionnelle (OU avec les autres mots simples).' },
            { lead: '+mot', body: 'Obligatoire : la note doit contenir ce mot quelque part dans les textes indexés.' },
            { lead: '−mot', body: 'Exclu : la note ne doit pas contenir ce mot.' },
            {
              lead: '"plusieurs mots"',
              body: 'Les guillemets doubles regroupent les espaces : le texte entre guillemets forme un mot-clé complet. Fermez chaque guillemet ouvrant, un message vous avertit en cas de guillemet non refermé.',
            },
            {
              lead: 'filtre:valeur',
              body: 'Filtre structuré : alias (court ou long) suivi de ":" puis valeur. Les filtres sont décrits en détail ci-après. Utilisez la syntaxe +filtre:valeur ou -filtre:valeur pour exiger ou exclure la correspondance.',
            },
          ],
        },
        filters: {
          title: 'Filtres',
          introParagraphs: [
            [
              { t: 'La syntaxe d’un filtre est ' },
              { b: 'filtre:valeur' },
              { t: '. Chaque filtre pris en charge par la fonction ' },
              { b: 'Recherche' },
              { t: ' est listé ci-dessous avec ses alias courts et longs. Les textes sont insensibles aux accents. Les valeurs peuvent être des mots simples ou multi-mots.' },
            ],
            [
              { t: 'Valeurs multi-mots : entourez-les de ' },
              { b: 'guillemets doubles' },
              { t: ' (par exemple title:"it\'s my life").' },
            ],
            [
              { b: 'Filtres booléens' },
              { t: ' pour les regroupements Compilation et Mix : les alias courts (' },
              { b: 'c' },
              { t: ' et ' },
              { b: 'm' },
              { t: ') acceptent les valeurs y ou n ; les alias longs (compilation et mix) acceptent les valeurs yes ou no.' },
            ],
            [
              { b: 'Filtres temporels' },
              { t: ' (pour les champs Début, Fin, Durée) : utilisez le format ' },
              { b: 'hh:mm:ss' },
              { t: ' dans la recherche (ex: 01:05:30). Lors de la capture, la saisie au format ' },
              { b: 'mm:ss' },
              { t: ' est aussi acceptée ; les valeurs sont stockées au format hh:mm:ss dans la base de données.' },
            ],
          ],
          tagGroups: [
            { category: 'ÉVÈNEMENT MUSICAL', fields: ['description', 'startTime', 'endTime'] },
            { category: 'INFOS DE PISTE', fields: ['artist', 'album', 'title', 'genre'] },
            {
              category: 'INFOS OPTIONNELLES',
              fields: ['trackNumber', 'duration', 'tempo', 'label', 'releaseYear', 'isCompilation', 'isMix', 'comments'],
            },
            {
              category: 'INFOS DE NOTE',
              intro: 'Ces filtres s’appliquent à la date de création de chaque note.',
              introAfterTable: true,
              fields: ['noteDate', 'noteYear', 'noteMonth', 'noteDay'],
            },
          ],
        },
        examples: { title: 'Exemples' },
        troubleshooting: {
          title: 'Bon à savoir',
          bullets: [
            {
              lead: 'Filtre inconnu',
              body: [
                {
                  t: 'Si l’alias de filtre utilisé est incorrect ou inconnu, l’application affiche « ',
                },
                { b: 'Filtre inconnu : xxx.' },
                { t: ' » et ignore ce filtre.' },
              ],
            },
            {
              lead: 'Booléen invalide',
              body: [
                { t: 'Les alias longs ' },
                { b: 'compilation' },
                { t: ' et ' },
                { b: 'mix' },
                { t: ' acceptent uniquement les valeurs ' },
                { b: 'yes' },
                { t: ' ou ' },
                { b: 'no' },
                { t: '. Les alias courts ' },
                { b: 'c' },
                { t: ' et ' },
                { b: 'm' },
                { t: ' acceptent uniquement les valeurs ' },
                { b: 'y' },
                { t: ' ou ' },
                { b: 'n' },
                { t: '. Toute autre valeur génère un avertissement et le filtre est ignoré.' },
              ],
            },
            {
              lead: 'Filtre en cours de saisie',
              body: [
                { t: 'La ' },
                { b: 'barre de recherche' },
                {
                  t: ' attend la saisie complète d’un filtre et de sa valeur avant de lancer la recherche, évitant ainsi l’affichage d’un message d’erreur pendant la saisie.',
                },
              ],
            },
          ],
        },
      },
    },
    backupTransfer: {
      title: 'IMPORT & EXPORT DE NOTES',
      paragraphs: [
        [
          { t: 'Vos notes sont stockées ' },
          { b: 'localement' },
          { t: ' sur votre smartphone. Les fonctions ' },
          { b: 'Exporter CSV' },
          { t: ' et ' },
          { b: 'Importer CSV' },
          { t: ' de la page ' },
          { b: 'Système > Base de données' },
          { t: ' permettent de sauvegarder, déplacer ou partager votre bibliothèque sous forme de fichier CSV.' },
        ],
        [
          { t: 'Utilisez ' },
          { b: 'Exporter CSV' },
          { t: ' pour enregistrer toutes vos notes dans un fichier que vous pouvez archiver, envoyer sur un autre appareil ou partager avec un autre utilisateur Sparkae.' },
        ],
        [
          { t: 'Utilisez ' },
          { b: 'Importer CSV' },
          { t: ' pour charger des notes depuis un fichier - par exemple après un changement de téléphone ou en recevant une bibliothèque d’un autre utilisateur Sparkae. Le fichier doit respecter le format CSV de Sparkae ; les lignes invalides sont rejetées et rien n’est écrit dans la base de données tant que la validation n’a pas abouti.' },
        ],
      ],
    },
  },
};
