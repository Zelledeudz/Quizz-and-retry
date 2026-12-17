import { Expose } from "class-transformer";
import type { Question } from "./types.ts";

// implements vérifie que la classe reste compatible avec ton front actuel.
export class QuestionPresenter implements Question {
  @Expose()
  text!: string;

  @Expose()
  choices!: string[];

  @Expose()
  correctChoiceIndex!: number;
}