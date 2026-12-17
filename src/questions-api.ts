import { plainToInstance } from "class-transformer";
import { validateOrReject } from "class-validator";

import {
  QuizzApiResponseDto,
  type QuizzApiQuestionDto,
} from "./quizz-api.dto.ts";
import { QuestionPresenter } from "./question.presenter.ts";
import type { QuizOptions, QuizSettings } from "./types.ts";

const DEFAULT_SETTINGS: QuizSettings = {
  questionCount: 5,
  category: "tv_cinema",
  difficulty: "facile",
};

function toQuestionPresenter(item: QuizzApiQuestionDto): QuestionPresenter {
  // Le marqueur suit la bonne réponse quand on mélange les choix.
  const choices = [
    { text: item.answer, isCorrect: true },
    ...item.badAnswers.map((answer) => ({
      text: answer,
      isCorrect: false,
    })),
  ];

  for (let index = choices.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [choices[index], choices[randomIndex]] = [choices[randomIndex], choices[index]];
  }

  // On calcule l'indice de la bonne réponse dans l'ordre affiché au joueur.
  return plainToInstance(
    QuestionPresenter,
    {
      text: item.question,
      choices: choices.map((choice) => choice.text),
      correctChoiceIndex: choices.findIndex((choice) => choice.isCorrect),
    },
    { excludeExtraneousValues: true },
  );
}

export async function loadQuestions(
  options: QuizOptions = {},
): Promise<QuestionPresenter[]> {
  // Les filtres absents prennent la valeur par défaut.
  const {
    category = DEFAULT_SETTINGS.category,
    difficulty = DEFAULT_SETTINGS.difficulty,
  } = options;

  const params = new URLSearchParams({
    limit: String(DEFAULT_SETTINGS.questionCount),
    category,
    difficulty,
  });

  const response = await fetch(`https://quizzapi.fr/api/v2/quiz?${params}`, {
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    throw new Error(`Impossible de charger le quiz (HTTP ${response.status}).`);
  }

  const data: unknown = await response.json();

  // La réponse de l'API doit être un objet contenant le tableau quizzes.
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    throw new Error("QuizzAPI FR a renvoyé un format inattendu.");
  }

  // Seuls les champs décorés avec @Expose sont copiés dans les DTO.
  const dto = plainToInstance(QuizzApiResponseDto, data, {
    excludeExtraneousValues: true,
  });

  try {
    // Les règles du DTO sont appliquées à la réponse et à chaque question.
    await validateOrReject(dto);
  } catch (errors) {
    throw new Error("QuizzAPI FR a renvoyé des questions invalides.", {
      cause: errors,
    });
  }

  if (dto.quizzes.length !== DEFAULT_SETTINGS.questionCount) {
    throw new Error(
      `Le quiz doit contenir ${DEFAULT_SETTINGS.questionCount} questions.`,
    );
  }

  return dto.quizzes.map(toQuestionPresenter);
}