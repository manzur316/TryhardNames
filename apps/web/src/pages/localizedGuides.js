import { brazilGuides } from './brazilGuides.js';
import { italianGuides } from './italianGuides.js';
import { turkishGuides } from './turkishGuides.js';
import { indonesianGuides } from './indonesianGuides.js';
import { polishGuides } from './polishGuides.js';

export const guides = {
  'pt-BR': brazilGuides,
  it: italianGuides,
  tr: turkishGuides,
  id: indonesianGuides,
  pl: polishGuides,
  fr: {
    examples: 'Pseudos à copier', faq: 'Questions fréquentes',
    'free-fire': {
      title: 'Générateur de pseudos Free Fire',
      intro: 'Choisis un pseudo court pour jouer en escouade ou porter les couleurs de ta guilde.',
      description: 'Crée un pseudo Free Fire pour le rush, le duel ou le jeu en équipe. Compare dix idées et trouve un nom facile à lire avec ton tag de guilde.',
      heading: 'Fais le test du tag sur mobile',
      tip: 'Place le tag de ta guilde devant deux versions du même pseudo. Avec le tag AX, BrumeBleue devient AXBrumeBleue. AXBrume garde le même son et laisse plus de place sur un petit écran. Demande à ton équipe quelle version elle repère en premier.',
      names: 'Brume Rafale PicNord Givre HautVol VifArgent PareFeu OndeBleue',
      questions: [
        ['Comment assortir deux pseudos pour un duo ?', 'Garde une terminaison commune, comme dans PicNord et VentNord. Les premières syllabes restent distinctes quand un coéquipier vous appelle.'],
        ['Comment décorer un pseudo FF ?', 'Copie ton nom dans la rubrique Symboles et choisis un cadre léger. Vérifie le rendu dans le jeu avant de confirmer et garde une copie sans décoration.'],
      ],
    },
    roblox: {
      title: 'Générateur de pseudos Roblox',
      intro: 'Trouve un nom Roblox que tes amis pourront écrire après l’avoir entendu une seule fois.',
      description: 'Génère des idées de pseudos Roblox courts, drôles ou discrets. Compare les styles et découvre comment adapter un nom déjà pris sans utiliser ta date de naissance.',
      heading: 'Une idée de pseudo à partir de ton univers préféré',
      tip: 'Pars d’un objet que tu aimes construire et ajoute une action. Un pont peut donner PontVolant, PontSecret ou PontQuiRit. Essaie ensuite de le dire à voix haute : si tu dois préciser chaque chiffre, simplifie la fin.',
      names: 'PontVolant LutinCube BulleRose MiniPiste CielCarre PlumePop QuaiBleu MurQuiRit',
      questions: [
        ['Le générateur vérifie-t-il les noms disponibles ?', 'Non. Vérifie le nom sur Roblox et garde une deuxième proposition. Remplacer un seul mot permet souvent de garder le même thème.'],
        ['Comment créer un nom court sans chiffres ?', 'Désactive les chiffres, sélectionne une longueur de trois à cinq lettres et compare une série. Écarte les noms qui se ressemblent quand on les lit en minuscules.'],
      ],
    },
    home: {
      title: 'Générateur de pseudos tryhard',
      intro: 'Trouve un pseudo court ou stylé pour tes jeux, avec ou sans symboles.',
      description: 'Crée un pseudo tryhard pour Fortnite, Roblox Rivals ou Valorant. Compare dix idées, choisis la longueur et copie ton pseudo avec ou sans symboles.',
      heading: 'Un pseudo facile à retenir en équipe',
      tip: 'Dis « Suivez Nox » puis « Suivez NoxÉclair » à voix haute. Si tes amis raccourcissent toujours le deuxième, garde Nox pour le vocal et choisis NoxFlash pour le profil. Pour un duo, essaie deux débuts distincts avec la même fin : NoxFlash et LynxFlash.',
      names: 'NoxFlash LynxFlash Brume Azur VifEcho Onde LuneVive Kiro',
      questions: [
        ['Comment trouver un pseudo de trois lettres ?', 'Choisis « 3 lettres » dans les filtres. Désactive les chiffres et les symboles pour conserver exactement trois caractères, puis compare plusieurs séries.'],
        ['Pourquoi les symboles sont-ils bloqués pour certains jeux ?', 'Le générateur propose une version simple dès que tu choisis un jeu. Garde cette base pour jouer et réserve la version décorée à un profil qui accepte les symboles.'],
      ],
    },
    fortnite: {
      title: 'Pseudos tryhard Fortnite',
      intro: 'Crée un pseudo pour les duels, le mode Zéro construction ou ta prochaine coupe.',
      description: 'Trouve un pseudo Fortnite tryhard avec des idées inspirées des edits, des duels et des fins de partie. Génère dix variantes et copie ta préférée.',
      heading: 'Construction ou Zéro construction ?',
      tip: 'QuickCone évoque une prise de pièce rapide, tandis que LayerSwap rappelle les changements de hauteur. En Zéro construction, essaie EndZone ou LastCircle : même en changeant de mode, la référence à la dernière zone reste claire.',
      questions: [
        ['Quel pseudo choisir en duo ?', 'Associe deux actions, par exemple QuickCone et QuickEdit. Si vous vous appelez souvent en vocal, place plutôt la partie commune à la fin : ConeRush et EditRush.'],
        ['Le pseudo est-il disponible sur Fortnite ?', 'La liste ne vérifie pas les comptes Epic. Prépare une deuxième proposition, par exemple ZoneHold au lieu de EndZone, puis vérifie le nom dans ton compte.'],
      ],
    },
    'roblox-rivals': {
      title: 'Pseudos tryhard Roblox Rivals',
      intro: 'Choisis un pseudo de duel inspiré des parades, des glissades et des tirs précis.',
      description: 'Génère un pseudo Roblox Rivals pour tes duels. Compare des noms courts inspirés du mouvement et de la visée, puis copie ton choix pour Roblox.',
      heading: 'Fais ressortir ton style de duel',
      tip: 'Si tu joues au contact, QuickParry met l’accent sur le timing. Pour un style plus mobile, compare SlideTrace et DashScope. Lis les noms en minuscules : si deux mots se confondent, remplace le premier par un verbe plus court.',
      questions: [
        ['Comment assortir deux pseudos Rivals ?', 'Garde un thème commun et change le premier mot : DashScope et RushScope forment une paire, mais restent faciles à distinguer en début de manche.'],
        ['Est-ce que le générateur change mon nom Roblox ?', 'Non. Il copie le texte seulement. Dans Roblox, vérifie si tu veux modifier le nom affiché ou le nom d’utilisateur avant de confirmer.'],
      ],
    },
    valorant: {
      title: 'Pseudos tryhard Valorant',
      intro: 'Trouve un nom court et clair pour tes parties classées et tes appels en vocal.',
      description: 'Crée un pseudo Valorant pour la ranked. Explore des idées inspirées des entrées sur site et des duels, et prépare le nom de ton Riot ID.',
      heading: 'Un nom distinct des annonces en jeu',
      tip: '« Flash » et « Mid » peuvent passer pour des consignes en plein round. Essaie FlashCut ou MidSwipe et demande à ton équipe de les prononcer. Pour un joueur qui suit son duelliste, SnapTrade décrit mieux le rôle qu’un simple nom d’arme.',
      questions: [
        ['Faut-il ajouter le tag après le pseudo ?', 'Les propositions correspondent au nom de jeu. Saisis le tag séparément dans ton compte Riot et vérifie la combinaison avant de la valider.'],
        ['Comment garder le même pseudo en changeant d’agent ?', 'Pars d’une action commune à plusieurs agents. Par exemple, HardClear évoque la vérification des angles sans te lier à une capacité particulière.'],
      ],
    },
  },
  de: {
    examples: 'Namen zum Kopieren', faq: 'Häufige Fragen',
    'free-fire': {
      title: 'Free Fire Namensgenerator',
      intro: 'Finde einen kurzen Spielernamen für dein Duo oder deine Gilde in Free Fire.',
      description: 'Erstelle Free Fire Namen für dein Team. Vergleiche zehn Vorschläge, teste verschiedene Längen und passe deinen Nick an das Kürzel deiner Gilde an.',
      heading: 'So bleibt dein Name neben dem Gildenkürzel lesbar',
      tip: 'Schreib das Kürzel einmal vor den ganzen Namen und einmal vor die Kurzform. Aus Nordlicht wird mit dem Kürzel NX zuerst NXNordlicht und dann NXNord. Wenn dein Team dich ohnehin Nord nennt, ist die kurze Variante oft die bessere Wahl.',
      names: 'Nordlicht Eiswand Blitzflug Sturmrot Zielklar Nebelpfad Glutkern Funkstille',
      questions: [
        ['Welche Namen passen für ein Free Fire Duo?', 'Verbinde zwei unterschiedliche Wörter mit demselben Schluss. Eisflug und Blitzflug klingen zusammengehörig, lassen sich aber schon am Anfang unterscheiden.'],
        ['Was tun, wenn ein Zeichen im Spiel fehlt?', 'Entferne zuerst die Verzierung und teste nur den Namen. Füge danach die Zeichen einzeln wieder ein und prüfe die Anzeige im Spiel.'],
      ],
    },
    roblox: {
      title: 'Roblox Namen generieren',
      intro: 'Finde einen Roblox-Benutzernamen, der zu deiner Spielidee passt.',
      description: 'Entdecke kurze, lustige und kreative Namen für Roblox. Filtere nach Stil und Länge und finde Alternativen, wenn dein Wunschname schon vergeben ist.',
      heading: 'Vom Lieblingsspiel zum eigenen Namen',
      tip: 'Überleg dir, was du in Roblox am liebsten machst. Für einen Hindernisparcours passen Sprung und Turm, für eine Stadt eher Hafen und Bahn. Kombiniere die Begriffe mit einer Farbe oder Tageszeit: RotSprung, NachtTurm oder BlauHafen.',
      names: 'NachtTurm KeksBahn BlauHafen Mondstein BauKiste PixelWerk LuftPost WolkenTor',
      questions: [
        ['Kann ich sehen, ob der Roblox-Name noch frei ist?', 'Nein, die Verfügbarkeit prüfst du direkt bei Roblox. Speichere mehrere Varianten, damit du bei Bedarf gleich die nächste ausprobieren kannst.'],
        ['Wie vermeide ich persönliche Daten im Namen?', 'Nimm statt Geburtsjahr oder Wohnort eine Eigenschaft deiner Figur. Aus einer schnellen Figur und dem Begriff Post wird zum Beispiel BlitzPost.'],
      ],
    },
    home: {
      title: 'Tryhard-Namen-Generator',
      intro: 'Finde kurze Gaming-Namen mit oder ohne Zahlen und Symbole.',
      description: 'Erstelle Tryhard-Namen für Fortnite, Roblox Rivals und Valorant. Vergleiche zehn Vorschläge, wähle Stil und Länge und kopiere deinen Favoriten.',
      heading: 'Welcher Name bleibt im Kopf?',
      tip: 'Sag „Nebel, komm mit!“ und danach „NebelKlang, komm mit!“. Wenn dein Team ohnehin nur den Anfang nutzt, sollte er sich klar von den Namen der anderen unterscheiden. Für ein Duo passen deshalb FrostKlang und NebelKlang besser als NebelEis und NebelWind.',
      names: 'FrostKlang NebelKlang Funke Riva Eisflug Vex Nachtwind Karo',
      questions: [
        ['Wie bekomme ich genau vier Buchstaben?', 'Wähle die Länge „4 Buchstaben“ und schalte Zahlen und Symbole aus. Vergleiche dann mehrere Vorschläge im Kleinformat, etwa für eine Freundesliste.'],
        ['Warum fehlen bei der Spielauswahl die Symbole?', 'Für einzelne Spiele erzeugt der Generator schlichte Varianten aus Buchstaben und optionalen Zahlen. Unter „Alle Spiele“ kannst du eine verzierte Fassung für dein Profil erstellen.'],
      ],
    },
    fortnite: {
      title: 'Tryhard-Namen für Fortnite',
      intro: 'Finde einen Namen für schnelle Edits, Zero Build oder das nächste Duo-Turnier.',
      description: 'Generiere Fortnite-Tryhard-Namen für Builds und Zero Build. Vergleiche kurze Namen für dein Duo, ändere den Stil und kopiere deine Auswahl.',
      heading: 'Vom Spielzug zum Fortnite-Namen',
      tip: 'QuickCone passt zu einem schnellen Bauteilwechsel, HeightHold zu einer verteidigten Position über dem Gegner. Spielst du oft ohne Bauen, probiere EndZone oder LastCircle. Beide Namen funktionieren auch dann, wenn du später den Modus wechselst.',
      questions: [
        ['Wie finde ich passende Duo-Namen?', 'Kombiniere zwei unterschiedliche Anfänge mit demselben Schluss, etwa RampRush und ZoneRush. So hört ihr im Sprachchat sofort, wer gemeint ist.'],
        ['Sind die Namen bei Epic noch frei?', 'Der Generator prüft keine Verfügbarkeit. Teste deinen Favoriten im Epic-Konto und halte eine Alternative bereit, zum Beispiel ZoneHold statt EndZone.'],
      ],
    },
    'roblox-rivals': {
      title: 'Tryhard-Namen für Roblox Rivals',
      intro: 'Entdecke kurze Namen für präzise Schüsse und schnelle Duelle.',
      description: 'Finde einen Roblox-Rivals-Namen für deinen Spielstil. Vergleiche Vorschläge für Bewegung, Timing und Zielgenauigkeit und kopiere deinen Favoriten.',
      heading: 'Ein Name für deinen Duellstil',
      tip: 'QuickParry steht für den richtigen Moment im Nahkampf. SlideTrace betont Bewegung, DashScope den Wechsel zwischen Sprint und Zielen. Schreib deinen Favoriten einmal klein: Auch ohne Großbuchstaben sollten beide Teile gut erkennbar bleiben.',
      questions: [
        ['Wie unterscheiden sich passende Teamnamen?', 'Nutze ein gemeinsames Ende und verschiedene erste Silben. Bei DashScope und RushScope ist die Verbindung sichtbar, ohne dass beide Namen gleich klingen.'],
        ['Ändert sich mein Roblox-Name beim Kopieren?', 'Nein. Der Name landet nur in der Zwischenablage. Prüfe in Roblox vor dem Speichern, ob du den Anzeigenamen oder den Benutzernamen ändern möchtest.'],
      ],
    },
    valorant: {
      title: 'Tryhard-Namen für Valorant',
      intro: 'Finde einen kurzen Namen, den dein Team auch mitten in der Runde versteht.',
      description: 'Erstelle einen Valorant-Namen für Ranked und deine Riot ID. Vergleiche kurze Namen für den Sprachchat und kopiere deinen Favoriten ohne Tagline.',
      heading: 'Klarer Name statt missverständlicher Ansage',
      tip: '„Flash“ klingt im Sprachchat wie eine Warnung. FlashCut ist eindeutiger. Begleitest du oft den ersten Spieler auf den Spot, passt SnapTrade. Teste „SnapTrade, links!“ im Team, bevor du dich festlegst.',
      questions: [
        ['Ist die Tagline schon enthalten?', 'Nein. Die Vorschläge sind für den Spielnamen gedacht. Ergänze die Tagline separat im Riot-Konto und prüfe dort die Kombination.'],
        ['Was passt, wenn ich häufig den Agenten wechsle?', 'Wähle eine wiederkehrende Aktion statt einer speziellen Fähigkeit. HardClear erinnert an das Prüfen von Ecken und passt zu mehreren Rollen.'],
      ],
    },
  },
  es: {
    examples: 'Nombres para copiar', faq: 'Preguntas frecuentes',
    'free-fire': {
      title: 'Generador de nombres para Free Fire',
      intro: 'Crea un nick para FF que se lea bien en el celular y combine con tu escuadra.',
      description: 'Prueba nombres para Free Fire con ideas para dúos, clanes y partidas clasificatorias. Filtra por estilo, compara diez nicks y copia el que más te guste.',
      heading: 'Deja espacio para la etiqueta del clan',
      tip: 'Prueba el nombre junto a las iniciales de tu clan. Si usas MX y te gusta RayoRojo, compara MXRayoRojo con MXRayo. Pídele a un compañero que lo lea en voz alta: si solo dice Rayo, ya tienes una versión corta para jugar.',
      names: 'RayoRojo MuroAzul PulsoFino DobleHielo SinRuido ZonaSur TiroNube FuegoLento',
      questions: [
        ['¿Cómo hago nombres que combinen para mi dúo de FF?', 'Elijan una terminación en común y dos inicios distintos. MuroSur y RayoSur comparten una firma, pero es fácil saber a quién llaman durante la partida.'],
        ['¿Cómo le pongo símbolos a mi nick de Free Fire?', 'Copia el nombre y pruébalo en la herramienta Símbolos. Comprueba cómo se ve dentro del juego antes de confirmar el cambio. Si falta algún carácter, usa la versión sin adornos.'],
      ],
    },
    roblox: {
      title: 'Generador de nombres para Roblox',
      intro: 'Busca un nombre de usuario para Roblox que tus amigos puedan recordar y escribir.',
      description: 'Crea nombres para Roblox cortos, divertidos o de estilo aesthetic. Compara ideas, guarda tus favoritas y prueba alternativas sin revelar tus datos personales.',
      heading: 'Convierte un apodo en un nombre de usuario',
      tip: 'Empieza con una palabra que te guste y añade una acción. Si eliges Nube, prueba NubeSalta, NubeGira o NubeVuela. Si ya usas un apodo para jugar con amigos, ponlo al principio para que te reconozcan.',
      names: 'NubeSalta CuboLunar TorreMenta SaltoDoble IslaPixel FresaPop TintaSol RisaNeon',
      questions: [
        ['¿Estos nombres están disponibles en Roblox?', 'El generador propone ideas, pero no consulta cuentas de Roblox. Comprueba la disponibilidad allí y conserva otra opción por si la primera ya está en uso.'],
        ['¿Cómo puedo variar un nombre sin añadir mi año de nacimiento?', 'Cambia una palabra por un color, una textura o un movimiento. CuboLunar puede convertirse en CuboAzul o CuboGira sin incluir datos personales.'],
      ],
    },
    home: {
      title: 'Generador de nombres tryhard',
      intro: 'Crea un nombre corto para jugar, con o sin números y símbolos.',
      description: 'Genera nombres tryhard para Fortnite, Roblox Rivals y Valorant. Compara diez opciones, ajusta la longitud y copia tu nick con o sin símbolos.',
      heading: 'Un nombre que tu equipo recuerde',
      tip: 'Prueba a decir «Niebla, ven» y luego «NieblaPolar, ven». Si todos acortan el segundo, conserva Niebla como apodo. Para un dúo, combina dos inicios distintos con un final en común: NieblaPolar y RayoPolar se reconocen desde la primera sílaba.',
      names: 'NieblaPolar RayoPolar Bruma Zeta EcoLunar Luz Kiro Veloz',
      questions: [
        ['¿Cómo genero nombres de tres letras?', 'En Filtros elige la longitud de tres letras. Desactiva los números y los símbolos para que el resultado tenga exactamente tres caracteres y compara varias tandas.'],
        ['¿Por qué se bloquean los símbolos al elegir un juego?', 'El generador prioriza una versión sencilla con letras y números opcionales. Elige «Todos los juegos» para crear una versión decorada y comprueba si tu plataforma la admite.'],
      ],
    },
    fortnite: {
      title: 'Nombres tryhard para Fortnite',
      intro: 'Encuentra un nick para tus duelos, partidas de Cero construcción o torneos en dúo.',
      description: 'Genera nombres tryhard para Fortnite inspirados en ediciones, duelos y cierres de zona. Compara nicks para tu dúo y copia el que mejor suene.',
      heading: 'Del estilo de juego al nombre',
      tip: 'Si sueles encerrar al rival, prueba QuickCone o FullBox. Si prefieres mantener la altura, HeightHold cuenta otra historia. Para Cero construcción, EndZone y LastCircle aluden al cierre de la partida sin depender de una mecánica de edición.',
      questions: [
        ['¿Qué nombres combinan para un dúo?', 'Compara QuickCone y QuickEdit con ConeRush y EditRush. La segunda pareja comparte el final, pero las primeras sílabas permiten distinguir a cada jugador por voz.'],
        ['¿Estos nombres están disponibles en Fortnite?', 'No comprobamos disponibilidad en Epic. Prueba tu favorito en tu cuenta y prepara una alternativa, por ejemplo ZoneHold en lugar de EndZone.'],
      ],
    },
    'roblox-rivals': {
      title: 'Nombres tryhard para Roblox Rivals',
      intro: 'Crea un nick de duelo inspirado en tus movimientos, reflejos y puntería.',
      description: 'Encuentra nombres cortos para Roblox Rivals. Genera opciones para duelos, compara nicks que combinen con tu compañero y copia tu favorito.',
      heading: 'Elige el movimiento que te distingue',
      tip: 'QuickParry destaca el momento justo de un bloqueo. SlideTrace sugiere movimiento y DashScope combina velocidad con puntería. Lee tu opción en minúsculas: si cuesta separar las palabras, cambia la primera por una más corta.',
      questions: [
        ['¿Cómo creo dos nombres que combinen en Rivals?', 'Conserva una palabra común y cambia la acción: DashScope y RushScope se ven como una pareja, pero se distinguen al inicio de la ronda.'],
        ['¿Al copiar se cambia mi nombre de Roblox?', 'No. Solo se copia el texto. En Roblox revisa si quieres cambiar el nombre para mostrar o el de usuario antes de confirmar.'],
      ],
    },
    valorant: {
      title: 'Nombres tryhard para Valorant',
      intro: 'Elige un nick corto y fácil de reconocer por voz en tus partidas competitivas.',
      description: 'Genera nombres para Valorant y elige un nick para tu Riot ID. Compara ideas de entrada, precisión y apoyo que se distingan en el chat de voz.',
      heading: 'Evita que tu nick suene a una instrucción',
      tip: 'En plena ronda, «Flash» puede sonar a aviso. Prueba FlashCut y pide a tu equipo que lo diga junto con una ubicación. Si entras detrás del duelista para cubrirlo, SnapTrade describe mejor tu papel que el nombre de un arma.',
      questions: [
        ['¿El nombre incluye la etiqueta de Riot ID?', 'No. Las propuestas son para el nombre de juego. Introduce la etiqueta por separado en tu cuenta de Riot y comprueba la combinación antes de guardar.'],
        ['¿Qué nombre me sirve si cambio de agente?', 'Usa una acción que repitas con varios agentes. HardClear alude a revisar los ángulos sin depender de una habilidad concreta.'],
      ],
    },
  },
};
