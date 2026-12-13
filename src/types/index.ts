export type Case = "Nominative" | "Genitive" | "Dative" | "Accusative";
export type Gender = "M" | "F" | "N";
export type Number = "Sg" | "Pl";

export interface Article {
  form: string;
  case: Case;
  gender: Gender;
  number: Number;
}

export interface Question {
  categoryLabel: string;
  correctForm: string;
  correctArticles: Article[];
  targetArticle: Article;
  options: string[];
}

export interface GameState {
  currentQuestion: Question | null;
  selectedOption: string | null;
  isAnswered: boolean;
  isCorrect: boolean;
  score: {
    correct: number;
    total: number;
  };
}
