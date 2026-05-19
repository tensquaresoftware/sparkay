import type { HelpContent } from '@/i18n/help/types';

export const helpFr: HelpContent = {
  fieldLabels: {
    isFavorite: 'Favori',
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
    webLink: 'Lien Web',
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
      note: 'Doit inclure « chorus » et « pad », ne doit pas inclure « sidechain », le genre contient ambient, le titre ne fait pas partie d’une compilation mais fait partie d’un mix.',
    },
  ],
  examples: {
    shortFilter: 'Filtre court',
    longFilter: 'Filtre long',
  },
  accessibility: {
    aboutSparkay: 'À propos de Sparkay',
    captureNotesHelp: 'Aide sur la capture et la modification de notes',
    searchNotesHelp: 'Aide sur la recherche de notes',
    backupTransferHelp: 'Aide sur la sauvegarde et le transfert',
    backupExportCsv: 'Export CSV',
    backupImportCsv: 'Import CSV',
    requiredFields: 'Champs obligatoires',
    optionalDetails: 'Infos optionnelles',
    editNote: 'Éditer une note',
    tips: 'Conseils & astuces',
    operatorsAndQuotes: 'Opérateurs & guillemets',
    filters: 'Filtres',
    examples: 'Exemples',
    troubleshooting: 'Bon à savoir',
    navigationHelp: 'Aide navigation',
    userInterfaceHelp: 'Aide interface utilisateur',
    navigationBottomTabs: 'Onglets',
    navigationPages: 'Pages',
    navigationContextualHelp: 'Aide contextuelle',
    navigationHome: 'Écran Accueil',
    navigationCapture: 'Écran Capture',
    navigationSearch: 'Écran Recherche',
    navigationNoteDetail: 'Écran note détaillée',
    navigationQuickFunctions: 'Retour à la page précédente',
    userInterfaceLanguage: 'Langue',
    userInterfaceTheme: 'Thème',
    userInterfaceColor: 'Couleur',
  },
  sections: {
    aboutSparkay: {
      title: 'À PROPOS DE SPARKAY',
      paragraphs: [
        [
          { b: 'Sparkay' },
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
          { t: ' vous permettent de retrouver rapidement les notes pertinentes. Relire vos notes peut alors stimuler ou raviver votre élan créatif. ' },
          { i: { name: 'sparkles', size: 14 } },
        ],
      ],
    },
    navigation: {
      title: 'NAVIGATION',
      intro: [
        [
          { t: 'Sparkay s’organise autour de ' },
          { b: 'cinq onglets' },
          { t: ' en bas de l’écran : ' },
          { b: 'Accueil' },
          { t: ', ' },
          { b: 'Capture' },
          { t: ', ' },
          { b: 'Recherche' },
          { t: ', ' },
          { b: 'Aide' },
          { t: ' et ' },
          { b: 'Système' },
          { t: '.' },
        ],
        [
          { b: 'Capture' },
          { t: ' et ' },
          { b: 'Recherche' },
          { t: ' sont au cœur de l’application : capturer des notes, puis les retrouver pour s’en inspirer.' },
        ],
      ],
      subsections: {
        bottomTabs: {
          title: 'Onglets',
          bullets: [
            {
              leadIcons: [{ name: 'home' }],
              lead: 'Accueil',
              body: 'Vos notes récentes en un coup d’œil : retrouver des idées récentes et passer à Capture ou Recherche.',
            },
            {
              leadIcons: [{ name: 'create' }],
              lead: 'Capture',
              body: 'Transformer un moment musical ayant retenu votre attention, en note structurée.',
            },
            {
              leadIcons: [{ name: 'sparkles' }],
              lead: 'Recherche',
              body: 'Retrouver des notes par mots-clés et filtres quand vous avez besoin d’inspiration en studio.',
            },
            {
              leadIcons: [{ name: 'help-circle' }],
              lead: 'Aide',
              body: 'Ce guide.',
            },
            {
              leadIcons: [{ name: 'cog' }],
              lead: 'Système',
              body: 'Préférences, sauvegardes et outils avancés.',
            },
          ],
        },
        pages: {
          title: 'Pages',
          intro: [
            [
              { t: 'Chaque page affiche en haut une ' },
              { b: 'barre de titre' },
              { t: ' sur fond en couleur. Elle indique la page et propose le plus souvent des ' },
              { b: 'boutons à icônes' },
              { t: '. Une icône ' },
              { b: 'blanche' },
              { t: ' est active ; une icône ' },
              { b: 'atténuée' },
              { t: ' est inactive pour l’instant. Le titre de la page est cliquable : voir ' },
              { b: 'Interface Utilisateur' },
              { t: ' dans cette page Aide.' },
            ],
          ],
          bullets: [],
        },
        quickFunctions: {
          title: 'Retour à la page précédente',
          bullets: [
            {
              leadIcons: [{ name: 'chevron-back', size: 16 }],
              lead: 'Retour',
              body: 'Lorsqu’il est disponible, ce bouton Retour se trouve en haut à gauche dans la barre de titre des pages et permet de revenir à l’écran précédent.',
            },
          ],
        },
        home: {
          title: 'Accueil',
          intro: [
            [
              { t: 'L’accueil met en avant vos ' },
              { b: 'notes récentes' },
              { t: ', sans informations superflues : un accès direct à vos idées avant une session.' },
            ],
          ],
          bullets: [
            {
              leadIcons: [{ name: 'swap-vertical-outline', size: 17 }, { name: 'grid', size: 15 }],
              lead: 'Mode d’affichage des notes',
              body: 'Parcourir les notes récentes en défilement continu ou en grille paginée.',
            },
          ],
        },
        capture: {
          title: 'Capture',
          bullets: [
            {
              lead: 'Infos de piste en premier',
              body: [
                { t: 'Commencez par les ' },
                { b: 'infos de piste' },
                { t: ' : seuls ' },
                { b: 'Artiste' },
                { t: ' et ' },
                { b: 'Titre' },
                { t: ' sont obligatoires — comme sur une radio web ou un autoroute (ex. « Michael Jackson — Billie Jean »). Cela suffit souvent pour retrouver le morceau plus tard.' },
              ],
            },
            {
              lead: 'Événement musical',
              body: [
                { t: 'L’' },
                { b: 'événement musical' },
                { t: ' est le cœur de la note : décrivez ce qui vous a marqué et indiquez les points de ' },
                { b: 'début' },
                { t: ' et de ' },
                { b: 'fin' },
                { t: ' dans le morceau.' },
              ],
            },
            {
              lead: 'Infos optionnelles',
              body: [
                { t: 'Déployez ' },
                { b: 'Infos optionnelles' },
                { t: ' en bas du formulaire pour ajouter album, genre, numéro de piste, tempo, label, un lien web, des commentaires, etc. Elles ne sont pas obligatoires pour enregistrer, mais elles ' },
                { b: 'affinent la Recherche' },
                { t: ' et les filtres.' },
              ],
            },
          ],
        },
        search: {
          title: 'Recherche',
          bullets: [
            {
              leadIcons: [{ name: 'sparkles' }],
              leadMatchCount: '7',
              lead: 'Indicateur de résultats',
              body: 'Lorsque la recherche trouve des notes, les étincelles et le compteur s’activent et indiquent combien de notes correspondent.',
            },
            {
              leadIcons: [{ name: 'swap-vertical-outline', size: 17 }, { name: 'grid', size: 15 }],
              lead: 'Mode d’affichage des notes',
              body: 'Parcourir la liste de notes issues de la recherche en défilement continu ou en grille paginée.',
            },
            {
              leadIcons: [{ name: 'bookmark', size: 14 }],
              lead: 'Enregistrer la requête',
              body: [
                { t: 'Ajoute la recherche courante aux ' },
                { b: 'Requêtes récentes' },
                { t: ' pour réutiliser plus tard une recherche qui vous a inspirée.' },
              ],
            },
          ],
        },
        noteDetail: {
          title: 'Note détaillée',
          bullets: [
            {
              leadIcons: [{ name: 'play-skip-back' }],
              lead: 'Première note',
              body: 'Afficher la première note de la liste.',
            },
            {
              leadIcons: [{ name: 'caret-back' }],
              lead: 'Note précédente',
              body: 'Afficher la note précédente dans cette liste.',
            },
            {
              leadIcons: [{ name: 'caret-forward' }],
              lead: 'Note suivante',
              body: 'Afficher la note suivante dans cette liste.',
            },
            {
              leadIcons: [{ name: 'play-skip-forward' }],
              lead: 'Dernière note',
              body: 'Afficher la dernière note de la liste.',
            },
            {
              leadIcons: [{ name: 'reorder-four' }],
              lead: 'Retour à la liste de notes',
              body: [
                { t: 'Revenir à Recherche ou Accueil en conservant votre place dans la liste. Une petite icône ' },
                { i: { name: 'hand-left', size: 13 } },
                { t: ' marque la note par laquelle vous êtes entré en vue note détaillée : en revenant à la liste, vous retrouvez celle qui avait retenu votre attention.' },
              ],
            },
            {
              leadIcons: [{ name: 'heart' }],
              lead: 'Favori',
              body: [
                { t: 'Marquer une note à retrouver rapidement. Dans ' },
                { b: 'Recherche' },
                { t: ', les filtres ' },
                { b: 'f:' },
                { t: ' ou ' },
                { b: 'favorite:' },
                { t: ' acceptent les valeurs ' },
                { b: 'y' },
                { t: ' ou ' },
                { b: 'n' },
                { t: ' (alias court) ou ' },
                { b: 'yes' },
                { t: ' ou ' },
                { b: 'no' },
                { t: ' (alias long) pour lister uniquement les notes marquées en favori.' },
              ],
            },
          ],
        },
        contextualHelp: {
          title: 'Aide contextuelle',
          bullets: [
            {
              leadIcons: [{ name: 'help', size: 16 }],
              lead: 'Icône d’aide',
              body: [
                { t: 'Cette icône figure dans la barre de titre et parfois ailleurs (par exemple dans le champ de recherche). Un clic ouvre cette page ' },
                { b: 'Aide' },
                { t: ', directement dans la section correspondante.' },
              ],
            },
          ],
        },
      },
    },
    userInterface: {
      title: 'INTERFACE UTILISATEUR',
      intro: [
        [
          { t: 'Vous pouvez ajuster la langue, le thème et les couleurs dans l’onglet ' },
          { b: 'Système > Réglages' },
          { t: '. Ces éléments peuvent aussi être modifiés rapidement en cliquant sur les titres des pages, comme décrit dans les rubriques ci-dessous (voir ' },
          { b: 'Fonctions rapides' },
          { t: ').' },
        ],
      ],
      subsections: {
        language: {
          title: 'Langue',
          bullets: [
            {
              lead: 'Choix de la langue',
              body: [
                { t: 'Sparkay est disponible en ' },
                { b: 'français' },
                { t: ' et en ' },
                { b: 'anglais' },
                { t: '. Dans la page ' },
                { b: 'Système > Réglages' },
                { t: ', sélectionnez la langue ' },
                { b: 'Système' },
                {
                  t: ' pour correspondre au réglage de votre smartphone. Vous pouvez également imposer la langue en sélectionnant ',
                },
                { b: 'Anglais' },
                { t: ' ou ' },
                { b: 'Français' },
                { t: '.' },
              ],
            },
            {
              lead: 'Fonction rapide',
              body: [
                { t: 'Sur le titre de page, un ' },
                { b: 'appui long' },
                { t: ' bascule immédiatement entre le français et l’anglais.' },
              ],
            },
          ],
        },
        theme: {
          title: 'Thème',
          bullets: [
            {
              lead: 'Choix du thème',
              body: [
                { t: 'Dans la page ' },
                { b: 'Système > Réglages' },
                { t: ', sélectionnez le thème ' },
                { b: 'Système' },
                {
                  t: ' pour correspondre au réglage de votre smartphone. Vous pouvez également imposer le thème en sélectionnant ',
                },
                { b: 'Clair' },
                { t: ' ou ' },
                { b: 'Sombre' },
                { t: '.' },
              ],
            },
            {
              lead: 'Fonction rapide',
              body: [
                { t: 'Un ' },
                { b: 'appui simple' },
                { t: ' sur le titre de page bascule tout de suite entre l’apparence claire et sombre.' },
              ],
            },
          ],
        },
        color: {
          title: 'Couleur',
          bullets: [
            {
              lead: 'Couleur principale',
              body: [
                {
                  t: 'Tapez une pastille colorée pour fixer la couleur principale de l’application. Une icône ',
                },
                { i: { name: 'sparkles', size: 14 } },
                {
                  t: ' apparaît au centre de la pastille pour indiquer la couleur courante.\n\n',
                },
                { t: 'Tapez sur le bouton ' },
                { b: 'Aléatoire' },
                { t: ' pour un changement aléatoire de la couleur au lancement de l’application.\n\n' },
                { t: 'Tapez une deuxième fois pour activer le mode ' },
                { b: 'Aléatoire+' },
                {
                  t: ' : la couleur change au lancement de l’application, mais également à intervalle régulier selon la durée programmée en minutes dans le menu déroulant.\n\n',
                },
                { t: 'Lorsque le mode ' },
                { b: 'Aléatoire/Aléatoire+' },
                { t: ' est actif, taper sur une pastille colorée le désactive et fixe la couleur.' },
              ],
            },
            {
              lead: 'Fonction rapide',
              body: [
                { t: 'Un ' },
                { b: 'double appui' },
                { t: ' sur le titre de page change la couleur de l’application, en parcourant cycliquement la palette de couleurs de la page ' },
                { b: 'Réglages' },
                { t: '. Cela désactive également tout mode aléatoire actuellement actif.' },
              ],
            },
          ],
        },
      },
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
              { t: ' — Seuls Artiste et Titre sont obligatoires (ex. affichage radio : « Artiste — Titre »).' },
            ],
            [
              { b: 'ÉVÈNEMENT MUSICAL' },
              { t: ' — La description est obligatoire et constitue le cœur de la note : décrivez l’évènement musical avec vos propres mots. Les champs Début et Fin sont également obligatoires (format mm:ss ou hh:mm:ss ; Fin doit être supérieur à Début).' },
            ],
            [
              { t: 'Validez la capture de votre note avec le ' },
              { b: 'bouton Enregistrer' },
              { t: '. Un champ présentant une erreur fait apparaître un message rouge en dessous. Le bouton Enregistrer reste inactif tant que chaque valeur obligatoire n’est pas valide.' },
            ],
          ],
        },
        optionalDetails: {
          title: 'Infos optionnelles',
          paragraphs: [
            [
              { t: 'Ouvrez le panneau ' },
              { b: 'INFOS OPTIONNELLES' },
              { t: ' pour renseigner l’album, le genre, le numéro de piste, la durée, le tempo (BPM), le label, l’année, les indicateurs compilation/mix, un lien et vos commentaires. Aucun de ces champs ne bloque l’enregistrement.' },
            ],
            [
              { t: 'Le champ ' },
              { b: 'Lien Web' },
              { t: ' accueille une adresse web vers votre référence (par exemple YouTube, Vimeo, Dailymotion, Spotify, Deezer, Bandcamp ou SoundCloud). Sur l’écran détail de la note, touchez le lien pour l’ouvrir dans le navigateur ou dans l’application dédiée si elle est installée.' },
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
              { b: 'Sparkay' },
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
              { b: 'Sparkay' },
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
              { t: ' pour les regroupements ' },
              { b: 'Compilation' },
              { t: ' et ' },
              { b: 'Mix' },
              { t: ', et pour les ' },
              { b: 'Favoris' },
              { t: ' : les alias courts (' },
              { b: 'c' },
              { t: ', ' },
              { b: 'm' },
              { t: ' et ' },
              { b: 'f' },
              { t: ') acceptent les valeurs y ou n ; les alias longs (compilation, mix et favorite) acceptent les valeurs yes ou no.' },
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
            { category: 'INFOS DE PISTE', fields: ['artist', 'title'] },
            { category: 'ÉVÈNEMENT MUSICAL', fields: ['description', 'startTime', 'endTime'] },
            {
              category: 'INFOS OPTIONNELLES',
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
              category: 'INFOS DE NOTE',
              intro: 'Les filtres de type Date s’appliquent à la date de création des notes.',
              introAfterTable: true,
              fields: ['isFavorite', 'noteDate', 'noteYear', 'noteMonth', 'noteDay'],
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
                { t: ', ' },
                { b: 'mix' },
                { t: ' et ' },
                { b: 'favorite' },
                { t: ' acceptent uniquement les valeurs ' },
                { b: 'yes' },
                { t: ' ou ' },
                { b: 'no' },
                { t: '. Les alias courts ' },
                { b: 'c' },
                { t: ', ' },
                { b: 'm' },
                { t: ' et ' },
                { b: 'f' },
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
      intro: [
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
      ],
      subsections: {
        exportCsv: {
          title: 'EXPORT CSV',
          paragraphs: [
            [
              { t: 'Utilisez ' },
              { b: 'Exporter CSV' },
              { t: ' pour enregistrer toutes vos notes dans un fichier que vous pouvez archiver, envoyer sur un autre appareil ou partager avec un autre utilisateur Sparkay.' },
            ],
          ],
        },
        importCsv: {
          title: 'IMPORT CSV',
          paragraphs: [
            [
              { t: 'Utilisez ' },
              { b: 'Importer CSV' },
              { t: ' pour charger des notes depuis un fichier - par exemple après un changement de téléphone ou en recevant une bibliothèque d’un autre utilisateur Sparkay. Le fichier doit respecter le format CSV de Sparkay ; les lignes invalides sont rejetées et rien n’est écrit dans la base de données tant que la validation n’a pas abouti.' },
            ],
          ],
        },
      },
    },
  },
};
