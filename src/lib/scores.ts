// Every published admission formula we hold, one JSON file per research group.
import a from "@/data/scores/bg-a.json";
import b from "@/data/scores/bg-b.json";
import c from "@/data/scores/bg-c.json";
import d from "@/data/scores/bg-d.json";
import type { ScoreFormula } from "@/lib/score-types";

export const scoreFormulas = [a, b, c, d].flat() as unknown as ScoreFormula[];
