export interface Question {
  text: string;
  choices: string[];
  correctChoiceIndex: number;
}

export interface QuizzApiQuestion {
  question: string;
  answer: string;
  badAnswers: string[];
}

export interface QuizzApiResponse {
  quizzes: QuizzApiQuestion[];
}

// Configuration complète d'une manche.
// Une fois les valeurs par défaut appliquées, les trois champs sont disponibles.
export interface QuizSettings {
  questionCount: number;
  category: string;
  difficulty: string;
}

// Pick sélectionne les deux réglages que le joueur peut choisir.
// Le nombre de questions reste fixé par le jeu.
type QuizFilters = Pick<QuizSettings, "category" | "difficulty">;

// Partial rend les deux filtres facultatifs.
// On peut passer la catégorie seule, la difficulté seule ou les deux.
export type QuizOptions = Partial<QuizFilters>;