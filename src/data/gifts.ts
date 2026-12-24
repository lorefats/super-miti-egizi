// Codici regalo (GAME_DESIGN.md, sezione 16).
// Il progetto è pubblico: qui NON si scrive il codice, ma solo la sua "impronta" SHA-256, da cui non si risale al codice.
// Per averne uno nuovo: scrivere il codice in MAIUSCOLO, senza spazi né trattini, e nel Terminale:
//   printf 'CODICE' | shasum -a 256

export interface GiftCode {
  /** nome interno: serve a ricordare sul telefono che è già stato usato (non cambiarlo mai) */
  id: string;
  sha256: string;
  scarabs: number;
}

export const GIFT_CODES: GiftCode[] = [
  { id: 'regalo-1', sha256: 'd635b86e1ad3366e16e3e7d47a32c9692a5110852c6fe63557d7f3f8696ffad1', scarabs: 5000 },
];

/** Lettere al massimo nella casella del codice. */
export const GIFT_CODE_MAX_LENGTH = 30;
