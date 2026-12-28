import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { Client } from "pg";
import { MODULES, LESSONS, INTERVIEW_SCENARIOS, FINAL_ASSESSMENT, PRICING_SEED } from "../src/content/index";

function loadEnv() {
  for (const file of [".env.local", ".env"]) {
    const path = resolve(process.cwd(), file);
    if (existsSync(path)) {
      try {
        process.loadEnvFile(path);
      } catch {
        // Host-provided environment variables win.
      }
    }
  }
}

async function main() {
  loadEnv();
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("DATABASE_URL is required. Copy .env.example to .env.local first.");
    process.exit(1);
  }
  const client = new Client({ connectionString });
  await client.connect();
  try {
    await client.query("BEGIN");

    for (const mod of MODULES) {
      await client.query(
        `INSERT INTO modules (id, week, position, title, subtitle, goal, estimated_minutes)
         VALUES ($1,$2,$3,$4,$5,$6,$7)
         ON CONFLICT (id) DO UPDATE SET week = EXCLUDED.week, position = EXCLUDED.position, title = EXCLUDED.title,
           subtitle = EXCLUDED.subtitle, goal = EXCLUDED.goal, estimated_minutes = EXCLUDED.estimated_minutes`,
        [mod.id, mod.week, mod.position, mod.title, mod.subtitle, mod.goal, mod.estimatedMinutes],
      );
    }

    for (const lesson of LESSONS) {
      await client.query(
        `INSERT INTO lessons (id, module_id, position, title, objective, estimated_minutes, difficulty, kind)
         VALUES ($1,$2,$3,$4,$5,$6,$7,'standard')
         ON CONFLICT (id) DO UPDATE SET module_id = EXCLUDED.module_id, position = EXCLUDED.position, title = EXCLUDED.title,
           objective = EXCLUDED.objective, estimated_minutes = EXCLUDED.estimated_minutes, difficulty = EXCLUDED.difficulty,
           content_version = lessons.content_version + 1`,
        [lesson.id, lesson.moduleId, lesson.position, lesson.title, lesson.objective, lesson.estimatedMinutes, lesson.difficulty],
      );
    }

    for (const lesson of LESSONS) {
      for (const concept of lesson.concepts) {
        await client.query(
          `INSERT INTO concepts (id, module_id, lesson_id, name, summary) VALUES ($1,$2,$3,$4,$5)
           ON CONFLICT (id) DO UPDATE SET module_id = EXCLUDED.module_id, lesson_id = EXCLUDED.lesson_id, name = EXCLUDED.name, summary = EXCLUDED.summary`,
          [concept.id, concept.moduleId, lesson.id, concept.name, concept.summary],
        );
        await client.query(
          `INSERT INTO lesson_concepts (lesson_id, concept_id, is_primary) VALUES ($1,$2,$3)
           ON CONFLICT (lesson_id, concept_id) DO UPDATE SET is_primary = EXCLUDED.is_primary`,
          [lesson.id, concept.id, lesson.concepts[0]?.id === concept.id],
        );
      }
      await client.query("DELETE FROM lesson_prerequisites WHERE lesson_id = $1", [lesson.id]);
      for (const prerequisite of lesson.prerequisites) {
        if (LESSONS.some((l) => l.id === prerequisite)) {
          await client.query(
            "INSERT INTO lesson_prerequisites (lesson_id, prerequisite_lesson_id) VALUES ($1,$2) ON CONFLICT DO NOTHING",
            [lesson.id, prerequisite],
          );
        }
      }
      for (const question of lesson.questions) {
        await client.query(
          `INSERT INTO questions (id, lesson_id, concept_id, type, prompt, options, correct, explanation, difficulty, position)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
           ON CONFLICT (id) DO UPDATE SET lesson_id = EXCLUDED.lesson_id, concept_id = EXCLUDED.concept_id, type = EXCLUDED.type,
             prompt = EXCLUDED.prompt, options = EXCLUDED.options, correct = EXCLUDED.correct, explanation = EXCLUDED.explanation,
             difficulty = EXCLUDED.difficulty, position = EXCLUDED.position`,
          [
            question.id,
            lesson.id,
            question.conceptId,
            question.type,
            question.prompt,
            question.options ? JSON.stringify(question.options) : null,
            question.correct ? JSON.stringify(question.correct) : null,
            JSON.stringify(question.explanation),
            question.difficulty,
            question.position,
          ],
        );
      }
    }

    for (const scenario of INTERVIEW_SCENARIOS) {
      await client.query(
        `INSERT INTO interview_scenarios (id, title, category, difficulty, duration_minutes, prompt, content)
         VALUES ($1,$2,$3,$4,$5,$6,$7)
         ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, category = EXCLUDED.category, difficulty = EXCLUDED.difficulty,
           duration_minutes = EXCLUDED.duration_minutes, prompt = EXCLUDED.prompt, content = EXCLUDED.content`,
        [scenario.id, scenario.title, scenario.category, scenario.difficulty, scenario.durationMinutes, scenario.prompt, JSON.stringify(scenario)],
      );
    }
    await client.query(
      `INSERT INTO interview_scenarios (id, title, category, difficulty, duration_minutes, prompt, content)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, category = EXCLUDED.category, difficulty = EXCLUDED.difficulty,
         duration_minutes = EXCLUDED.duration_minutes, prompt = EXCLUDED.prompt, content = EXCLUDED.content`,
      [
        FINAL_ASSESSMENT.id,
        FINAL_ASSESSMENT.title,
        "Final architecture assessment",
        "advanced",
        FINAL_ASSESSMENT.durationMinutes,
        FINAL_ASSESSMENT.prompt,
        JSON.stringify({ ...FINAL_ASSESSMENT, isFinal: true }),
      ],
    );

    // Seed reference pricing once. Re-running the seed does not overwrite user edits.
    for (const row of PRICING_SEED) {
      await client.query(
        `INSERT INTO model_pricing
           (provider, model_id, display_name, input_per_million, cached_input_per_million, output_per_million,
            cache_write_per_million, currency, effective_date, source_url, notes, is_verified)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,true)
         ON CONFLICT (provider, model_id, effective_date) DO NOTHING`,
        [
          row.provider,
          row.modelId,
          row.displayName,
          row.inputPerMillion,
          row.cachedInputPerMillion,
          row.outputPerMillion,
          row.cacheWritePerMillion,
          row.currency,
          row.effectiveDate,
          row.sourceUrl,
          row.notes,
        ],
      );
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }

  console.log(
    `Seed complete: ${MODULES.length} modules, ${LESSONS.length} lessons, ${LESSONS.reduce((n, l) => n + l.questions.length, 0)} questions, ${LESSONS.reduce((n, l) => n + l.concepts.length, 0)} concepts, ${INTERVIEW_SCENARIOS.length + 1} interview scenarios, ${PRICING_SEED.length} reference pricing rows.`,
  );
}

main().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
