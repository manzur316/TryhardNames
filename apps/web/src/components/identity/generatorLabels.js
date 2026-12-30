import { styles } from '../../utils/nameCatalog.js';

export const english = {
  result: 'Generated name', filters: 'Filters', game: 'Game', any: 'Any game', style: 'Style', all: 'All styles',
  length: 'Base length', anyLength: 'Any length', letters: 'letters', reset: 'Reset filters',
  copy: 'Copy', copied: 'Copied', retry: 'Retry', save: 'Save', remove: name => 'Remove ' + name + ' from saved picks',
  again: 'Generate again', batch: 'Generate 10', more: '9 more names', numbers: 'Numbers', symbols: 'Symbols',
  compatible: 'Letters and optional numbers only.', unlock: 'Choose Any game to use symbols.',
  styles, preview: 'Passport preview', open: 'Open Passport', discover: 'Discover players',
  passport: 'Link your games, earn badges and share one player profile.',
};

export const generatorLabels = {
  fr: {
    result: 'Pseudo', filters: 'Filtres', game: 'Jeu', any: 'Tous les jeux', style: 'Style', all: 'Tous les styles',
    length: 'Longueur', anyLength: 'Au choix', letters: 'lettres', reset: 'Réinitialiser',
    copy: 'Copier', copied: 'Copié', retry: 'Réessayer', save: 'Enregistrer', remove: name => 'Retirer ' + name + ' des favoris',
    again: 'Autre pseudo', batch: '10 pseudos', more: '9 autres pseudos', numbers: 'Chiffres', symbols: 'Symboles',
    compatible: 'Lettres et chiffres au choix, sans symboles.', unlock: 'Sélectionne « Tous les jeux » pour ajouter des symboles.',
    styles: { minimal: 'Minimaliste', competitive: 'Compétitif', japanese: 'Inspiration japonaise', fantasy: 'Fantastique', dark: 'Sombre', funny: 'Drôle', aesthetic: 'Esthétique' },
    preview: 'Aperçu du profil', open: 'Mon profil (EN)', discover: 'Joueurs (EN)',
    passport: 'Relie tes jeux, obtiens des badges et partage ton profil de joueur.',
    syncError: 'Impossible de synchroniser tes favoris.',
  },
  de: {
    result: 'Vorschlag', filters: 'Filter', game: 'Spiel', any: 'Alle Spiele', style: 'Stil', all: 'Alle Stile',
    length: 'Länge', anyLength: 'Beliebig', letters: 'Buchstaben', reset: 'Zurücksetzen',
    copy: 'Kopieren', copied: 'Kopiert', retry: 'Erneut', save: 'Speichern:', remove: name => name + ' aus Favoriten entfernen',
    again: 'Neuer Name', batch: '10 Namen', more: '9 weitere Namen', numbers: 'Zahlen', symbols: 'Symbole',
    compatible: 'Nur Buchstaben und auf Wunsch Zahlen.', unlock: 'Wähle „Alle Spiele“ für Symbole.',
    styles: { minimal: 'Schlicht', competitive: 'Kompetitiv', japanese: 'Japanisch inspiriert', fantasy: 'Fantasy', dark: 'Düster', funny: 'Lustig', aesthetic: 'Ästhetisch' },
    preview: 'Profilvorschau', open: 'Zum Profil (EN)', discover: 'Spieler (EN)',
    passport: 'Verknüpfe deine Spiele, sammle Abzeichen und teile dein Spielerprofil.',
    syncError: 'Deine Favoriten konnten nicht synchronisiert werden.',
  },
  es: {
    result: 'Nombre', filters: 'Filtros', game: 'Juego', any: 'Todos los juegos', style: 'Estilo', all: 'Todos los estilos',
    length: 'Longitud', anyLength: 'Cualquiera', letters: 'letras', reset: 'Restablecer',
    copy: 'Copiar', copied: 'Copiado', retry: 'Reintentar', save: 'Guardar', remove: name => 'Quitar ' + name + ' de favoritos',
    again: 'Otro nombre', batch: '10 nombres', more: '9 nombres más', numbers: 'Números', symbols: 'Símbolos',
    compatible: 'Solo letras y números opcionales.', unlock: 'Elige «Todos los juegos» para añadir símbolos.',
    styles: { minimal: 'Minimalista', competitive: 'Competitivo', japanese: 'Inspiración japonesa', fantasy: 'Fantasía', dark: 'Oscuro', funny: 'Divertido', aesthetic: 'Estético' },
    preview: 'Vista previa', open: 'Ver perfil (EN)', discover: 'Jugadores (EN)',
    passport: 'Vincula tus juegos, consigue insignias y comparte tu perfil de jugador.',
    syncError: 'No se pudieron sincronizar tus favoritos.',
  },
};
