// Discover interest assessment (M3). Original items written for GetThatDegree,
// organised by the public Holland / RIASEC model. Results are guidance for
// exploring fields, not a psychological diagnosis.

import { fields, fieldsForCode } from "@/lib/fields";
import type { AssessmentResult, FieldId, Riasec } from "@/lib/types";

export type Item = { id: string; code: Riasec; text: string };

export const items: Item[] = [
  // Realistic
  { id: "r1", code: "R", text: "Take apart a broken gadget to find out what is wrong" },
  { id: "r2", code: "R", text: "Build a piece of furniture from a set of plans" },
  { id: "r3", code: "R", text: "Spend a day doing fieldwork outdoors" },
  { id: "r4", code: "R", text: "Program a robot to move around obstacles" },
  { id: "r5", code: "R", text: "Repair a bicycle or a car engine" },
  { id: "r6", code: "R", text: "Use tools and machines in a workshop" },
  { id: "r7", code: "R", text: "Set up the lights and sound for a school event" },
  { id: "r8", code: "R", text: "Grow plants or look after animals" },
  // Investigative
  { id: "i1", code: "I", text: "Run an experiment to test an idea" },
  { id: "i2", code: "I", text: "Work out why a maths proof is true" },
  { id: "i3", code: "I", text: "Read about a new scientific discovery" },
  { id: "i4", code: "I", text: "Analyse data to find a pattern nobody noticed" },
  { id: "i5", code: "I", text: "Investigate how a disease spreads" },
  { id: "i6", code: "I", text: "Solve a difficult logic puzzle" },
  { id: "i7", code: "I", text: "Write code that solves a hard problem efficiently" },
  { id: "i8", code: "I", text: "Look at cells or crystals under a microscope" },
  // Artistic
  { id: "a1", code: "A", text: "Design a poster, logo or website" },
  { id: "a2", code: "A", text: "Write a short story or poem" },
  { id: "a3", code: "A", text: "Act in a play or make a short film" },
  { id: "a4", code: "A", text: "Play an instrument or compose music" },
  { id: "a5", code: "A", text: "Sketch or paint something you imagined" },
  { id: "a6", code: "A", text: "Redesign how a room looks and feels" },
  { id: "a7", code: "A", text: "Take photographs that tell a story" },
  { id: "a8", code: "A", text: "Invent a new way of doing something ordinary" },
  // Social
  { id: "s1", code: "S", text: "Explain a difficult topic to a classmate" },
  { id: "s2", code: "S", text: "Volunteer to help people in your community" },
  { id: "s3", code: "S", text: "Listen to a friend and help them through a problem" },
  { id: "s4", code: "S", text: "Coach younger students in a sport or subject" },
  { id: "s5", code: "S", text: "Care for someone who is ill or injured" },
  { id: "s6", code: "S", text: "Organise activities that bring a group together" },
  { id: "s7", code: "S", text: "Learn how other cultures live and think" },
  { id: "s8", code: "S", text: "Help settle a disagreement between two people" },
  // Enterprising
  { id: "e1", code: "E", text: "Start a small business or sell something you made" },
  { id: "e2", code: "E", text: "Convince others to support your idea" },
  { id: "e3", code: "E", text: "Lead a team towards a deadline" },
  { id: "e4", code: "E", text: "Take part in a debate competition" },
  { id: "e5", code: "E", text: "Negotiate a good deal" },
  { id: "e6", code: "E", text: "Run for student council" },
  { id: "e7", code: "E", text: "Pitch a project to a panel of judges" },
  { id: "e8", code: "E", text: "Plan the marketing for an event" },
  // Conventional
  { id: "c1", code: "C", text: "Keep a budget or a set of accounts in order" },
  { id: "c2", code: "C", text: "Organise files, notes or data so anything is easy to find" },
  { id: "c3", code: "C", text: "Check a document carefully for mistakes" },
  { id: "c4", code: "C", text: "Build a spreadsheet that does calculations automatically" },
  { id: "c5", code: "C", text: "Follow a clear procedure step by step" },
  { id: "c6", code: "C", text: "Plan a schedule so everything happens on time" },
  { id: "c7", code: "C", text: "Compare prices and options before a decision" },
  { id: "c8", code: "C", text: "Keep records of results over time" },
];

export const scale = [
  { value: 1, label: "Dislike" },
  { value: 2, label: "Not for me" },
  { value: 3, label: "Unsure" },
  { value: 4, label: "Like" },
  { value: 5, label: "Love it" },
];

/** School subjects rated for affinity; each nudges the fields that rely on it. */
export const subjects = ["Mathematics", "Physics", "Chemistry", "Biology", "Informatics", "Literature", "History", "Foreign languages", "Art"];

export type Answers = { items: Record<string, number>; subjects: Record<string, number> };

/** Shuffle items deterministically so codes are interleaved but order is stable. */
export function orderedItems() {
  const order: Riasec[] = ["R", "I", "A", "S", "E", "C"];
  const byCode = order.map((c) => items.filter((i) => i.code === c));
  return Array.from({ length: 8 }, (_, round) => order.map((_, k) => byCode[(k + round) % 6][round])).flat();
}

export function score(answers: Answers, completedAt: string): AssessmentResult {
  const totals = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 } as Record<Riasec, number>;
  const counts = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 } as Record<Riasec, number>;
  for (const item of items) {
    const v = answers.items[item.id];
    if (v === undefined) continue;
    totals[item.code] += v;
    counts[item.code] += 1;
  }
  // Normalise to 0–100 so partially answered sections stay comparable.
  const scores = Object.fromEntries(
    (Object.keys(totals) as Riasec[]).map((c) => [c, counts[c] ? Math.round(((totals[c] / counts[c] - 1) / 4) * 100) : 0]),
  ) as Record<Riasec, number>;
  const code = (Object.keys(scores) as Riasec[]).sort((a, b) => scores[b] - scores[a]).slice(0, 3);

  const base = fieldsForCode(code);
  const fieldScore = new Map<FieldId, number>(base.map((id, i) => [id, base.length - i]));
  for (const f of fields) {
    const affinity = f.subjects.map((s) => answers.subjects[s]).filter((v): v is number => v !== undefined);
    if (affinity.length === 0) continue;
    const avg = affinity.reduce((a, b) => a + b, 0) / affinity.length;
    fieldScore.set(f.id, (fieldScore.get(f.id) ?? 0) + (avg - 3) * 2);
  }
  const ranked = [...fieldScore].filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]).map(([id]) => id);

  return { scores, code, fields: ranked, completedAt };
}
