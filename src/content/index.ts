import { bookQuestions } from './textbook';
import {finalQuestions,finalTopics} from './final';
import {finalLessonSources,finalLessonUnits} from './classroom';
import sourceData from "./sources.json";
import topicData from "./topics.json";
import lessonData from "./lessons.json";
import caseData from "./cases.json";
import questionData from "./questions.json";
import blueprintData from "./blueprints.json";
import { pastQuestions, pastCases, pastTopics } from './past';
import type {
  Source,
  Topic,
  Lesson,
  CaseStudy,
  Question,
  ExamBlueprint,
} from "../types";
export const sources = [...sourceData as Source[], ...finalLessonSources];
export const topics = topicData as Topic[];
export const lessons = lessonData as Lesson[];
export const cases = caseData as CaseStudy[];
export const questions = questionData as Question[];
export const blueprints = blueprintData as ExamBlueprint[];
export const classroomUnits = [...lessons, ...finalLessonUnits];
export const lessonMap = Object.fromEntries(lessons.map((l) => [l.id, l]));
export const classroomUnitMap = Object.fromEntries(classroomUnits.map((unit) => [unit.id, unit]));
export const allQuestions = [...questions, ...pastQuestions, ...finalQuestions, ...bookQuestions];
export const allCases = [...cases, ...pastCases];
export const allTopics = [...topics, ...pastTopics, ...finalTopics];
export const caseMap = Object.fromEntries(allCases.map((c) => [c.id, c]));
export const questionMap = Object.fromEntries(allQuestions.map((q) => [q.id, q]));
export const sourceMap = Object.fromEntries(sources.map((s) => [s.id, s]));
