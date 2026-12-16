export interface Question {
  text: string;
  choices: string[];
  correctChoiceIndex: number;
}

export interface OpenTriviaQuestion {
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
}

export interface OpenTriviaResponse {
  response_code: number;
  results: OpenTriviaQuestion[];
}