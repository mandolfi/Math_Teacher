// Registro corsi materie (fase 5+). Aggiungere materia = file dati + voce qui.
import type { SubjectCourse } from "../subject-engine.ts";
import type { SubjectId } from "../subjects.ts";
import { deutschCourses } from "./deutsch.ts";
import { englischCourses } from "./englisch.ts";
import { geographieCourses } from "./geographie.ts";
import { naturTechnikCourses } from "./natur-technik.ts";

export const ALL_COURSES: SubjectCourse[] = [
  ...deutschCourses, ...englischCourses, ...geographieCourses, ...naturTechnikCourses,
];

export const courseFor = (subject: SubjectId, grade: number): SubjectCourse | undefined =>
  ALL_COURSES.find((c) => c.subject === subject && c.grade === grade);

export const coursesForGrade = (grade: number): SubjectCourse[] =>
  ALL_COURSES.filter((c) => c.grade === grade);
