export type CategoryId =
  | "health"
  | "disability"
  | "education"
  | "housing"
  | "insurance"
  | "family"
  | "memorial";

export interface Category {
  id: CategoryId;
  label: string;
  color: string;
  icon: CategoryId;
}

export interface Pair {
  id: string;
  category: CategoryId;
  /** Pairs that share a group are easy to confuse; Easy mode keeps them apart. */
  group?: string;
  situation: string;
  benefit: string;
  explanation: string;
  url: string;
  source: { section: string; page: number; pdfPage: number };
  lastChecked: string;
}

export interface Deck {
  source: { title: string; publisher: string; note: string; url: string };
  categories: Category[];
  pairs: Pair[];
}

export type CardKind = "situation" | "benefit";

export interface GameCard {
  uid: string;
  pairId: string;
  kind: CardKind;
}

export type Difficulty = "easy" | "medium" | "hard";

export interface Settings {
  timer: boolean;
  sound: boolean;
  categories: CategoryId[];
}

export interface GameResult {
  difficulty: Difficulty;
  moves: number;
  seconds: number | null;
  pairs: Pair[];
}
