import "reflect-metadata";
import { Expose, Type } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsObject,
  IsString,
  ValidateNested,
} from "class-validator";

export class QuizzApiQuestionDto {
  // Expose autorise ce champ lors de la transformation du JSON.
  @Expose()
  @IsString()
  @IsNotEmpty()
  question!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  answer!: string;

  // Chaque question doit avoir trois mauvaises réponses non vides.
  @Expose()
  @IsArray()
  @ArrayMinSize(3)
  @ArrayMaxSize(3)
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  badAnswers!: string[];
}

export class QuizzApiResponseDto {
  @Expose()
  @IsArray()
  @IsObject({ each: true })
  // Type transforme chaque objet du tableau en QuizzApiQuestionDto.
  // ValidateNested applique ensuite les règles à chaque question.
  @Type(() => QuizzApiQuestionDto)
  @ValidateNested({ each: true })
  quizzes!: QuizzApiQuestionDto[];
}