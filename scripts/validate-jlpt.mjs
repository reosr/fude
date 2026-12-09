#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataPath = path.join(projectRoot, "data", "jlpt.json");
const migrationsPath = path.join(projectRoot, "data", "jlpt-option-index-migrations.json");

const errors = [];
const distributionReports = [];
const setsById = new Map();
let totalQuestions = 0;
let totalMigrations = 0;

function reportError(location, message) {
  errors.push("- " + location + ": " + message);
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function visibleOptionText(value) {
  return value
    .replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, "")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim()
    .toLocaleLowerCase();
}

async function readJson(filePath, label) {
  try {
    return JSON.parse(await fs.readFile(filePath, "utf8"));
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    reportError(label, "gagal membaca JSON (" + detail + ")");
    return null;
  }
}

const data = await readJson(dataPath, "data/jlpt.json");
const migrations = await readJson(
  migrationsPath,
  "data/jlpt-option-index-migrations.json"
);

if (!Array.isArray(data)) {
  reportError("data/jlpt.json", "format utama harus berupa array level JLPT");
} else {
  const seenLevels = new Set();

  for (const levelData of data) {
    if (!isRecord(levelData)) {
      reportError("level", "data level harus berupa object");
      continue;
    }

    const levelName = typeof levelData.level === "string" ? levelData.level : "(level tanpa nama)";
    if (!levelName || levelName === "(level tanpa nama)") {
      reportError("level", "nama level harus berupa string yang tidak kosong");
    } else if (seenLevels.has(levelName)) {
      reportError(levelName, "level tercatat lebih dari satu kali");
    } else {
      seenLevels.add(levelName);
    }

    if (!Array.isArray(levelData.sets)) {
      reportError(levelName, "properti sets harus berupa array");
      continue;
    }

    for (const setData of levelData.sets) {
      if (!isRecord(setData)) {
        reportError(levelName, "data set harus berupa object");
        continue;
      }

      const setId = typeof setData.id === "string" ? setData.id : "";
      const setTitle = typeof setData.title === "string" ? setData.title : setId || "set tanpa judul";
      const setLocation = levelName + " / " + (setId || setTitle);

      if (!setId) {
        reportError(setLocation, "id set harus berupa string yang tidak kosong");
      } else if (setsById.has(setId)) {
        reportError(setLocation, "id set duplikat secara global");
      } else {
        setsById.set(setId, setData);
      }

      if (!isRecord(setData.sections)) {
        reportError(setLocation, "sections harus berupa object");
        continue;
      }

      let setQuestionCount = 0;

      for (const [sectionId, questions] of Object.entries(setData.sections)) {
        const sectionLocation = setLocation + " / " + sectionId;

        if (!["vocab", "grammar", "reading", "listening"].includes(sectionId)) {
          reportError(sectionLocation, "nama section tidak dikenal");
        }

        if (!Array.isArray(questions)) {
          reportError(sectionLocation, "data section harus berupa array");
          continue;
        }

        const answerCountsByOptionLength = new Map();

        questions.forEach((question, questionIndex) => {
          totalQuestions += 1;
          setQuestionCount += 1;
          const questionLocation = sectionLocation + " / soal " + (questionIndex + 1);

          if (!isRecord(question)) {
            reportError(questionLocation, "data soal harus berupa object");
            return;
          }

          if (typeof question.question !== "string" || !question.question.trim()) {
            reportError(questionLocation, "teks pertanyaan kosong atau bukan string");
          }

          if (!Array.isArray(question.options) || question.options.length < 2) {
            reportError(questionLocation, "pilihan jawaban harus berupa array dengan minimal 2 opsi");
            return;
          }

          const options = question.options;
          const optionCount = options.length;

          if (!answerCountsByOptionLength.has(optionCount)) {
            answerCountsByOptionLength.set(optionCount, Array(optionCount).fill(0));
          }

          options.forEach((option, optionIndex) => {
            if (typeof option !== "string" || !visibleOptionText(option)) {
              reportError(questionLocation, "opsi " + (optionIndex + 1) + " kosong atau bukan string");
            }
          });

          const normalizedOptions = options.map((option) =>
            typeof option === "string" ? visibleOptionText(option) : ""
          );
          const seenOptions = new Map();

          normalizedOptions.forEach((option, optionIndex) => {
            if (!option) return;
            if (seenOptions.has(option)) {
              reportError(
                questionLocation,
                "opsi " + (seenOptions.get(option) + 1) + " dan " + (optionIndex + 1) + " duplikat"
              );
            } else {
              seenOptions.set(option, optionIndex);
            }
          });

          if (
            !Number.isInteger(question.answer) ||
            question.answer < 0 ||
            question.answer >= optionCount
          ) {
            reportError(
              questionLocation,
              "answer harus berupa indeks 0 sampai " + (optionCount - 1)
            );
          } else {
            answerCountsByOptionLength.get(optionCount)[question.answer] += 1;
          }

          const hasCompositionMetadata =
            question.type === "sentence-composition" ||
            question.correctOrder !== undefined ||
            question.starPosition !== undefined;

          if (hasCompositionMetadata) {
            const order = question.correctOrder;
            const starPosition = question.starPosition;
            const validOrder =
              Array.isArray(order) &&
              order.length === optionCount &&
              new Set(order).size === optionCount &&
              order.every(
                (value) =>
                  Number.isInteger(value) && value >= 1 && value <= optionCount
              );
            const validStarPosition =
              Number.isInteger(starPosition) &&
              starPosition >= 1 &&
              starPosition <= optionCount;

            if (question.type !== "sentence-composition") {
              reportError(questionLocation, "soal dengan correctOrder harus bertipe sentence-composition");
            }
            if (!validOrder) {
              reportError(
                questionLocation,
                "correctOrder harus berupa urutan unik angka 1 sampai " + optionCount
              );
            }
            if (!validStarPosition) {
              reportError(questionLocation, "starPosition harus berada dalam rentang posisi opsi");
            }
            if (
              validOrder &&
              validStarPosition &&
              Number.isInteger(question.answer) &&
              question.answer !== order[starPosition - 1] - 1
            ) {
              reportError(
                questionLocation,
                "answer tidak cocok dengan opsi pada posisi ★ berdasarkan correctOrder"
              );
            }
          }

          const allowedResponseModes = [
            "printed-options",
            "illustration-audio-options",
            "audio-only-options",
          ];

          if (
            question.responseMode !== undefined &&
            !allowedResponseModes.includes(question.responseMode)
          ) {
            reportError(questionLocation, "responseMode tidak dikenal: " + question.responseMode);
          }

          if (question.spokenOptions !== undefined) {
            if (
              !Array.isArray(question.spokenOptions) ||
              question.spokenOptions.length !== optionCount
            ) {
              reportError(
                questionLocation,
                "jumlah spokenOptions harus sama dengan jumlah options"
              );
            } else if (
              question.spokenOptions.some(
                (spokenOption) =>
                  typeof spokenOption !== "string" || !spokenOption.trim()
              )
            ) {
              reportError(questionLocation, "spokenOptions berisi teks kosong atau bukan string");
            }
          }

          if (
            ["audio-only-options", "illustration-audio-options"].includes(
              question.responseMode
            ) &&
            !Array.isArray(question.spokenOptions)
          ) {
            reportError(
              questionLocation,
              "responseMode audio membutuhkan spokenOptions yang sesuai"
            );
          }
        });

        for (const [optionCount, counts] of answerCountsByOptionLength) {
          const spread = Math.max(...counts) - Math.min(...counts);
          const distribution = counts
            .map((count, index) => String.fromCharCode(65 + index) + "=" + count)
            .join(", ");

          distributionReports.push({
            setId,
            levelName,
            sectionId,
            optionCount,
            distribution,
            spread,
          });

          if (spread > 1) {
            reportError(
              sectionLocation,
              "persebaran kunci jawaban tidak seimbang untuk " +
                optionCount +
                " opsi (" +
                distribution +
                ")"
            );
          }
        }
      }

      if (setQuestionCount === 0) {
        reportError(setLocation, "set belum memiliki soal");
      }
    }
  }
}

if (!isRecord(migrations)) {
  reportError("data/jlpt-option-index-migrations.json", "format migrasi harus berupa object");
} else {
  for (const [setId, sectionMigrations] of Object.entries(migrations)) {
    const setData = setsById.get(setId);

    if (!setData) {
      reportError("migrasi / " + setId, "mengarah ke set yang tidak ada di data JLPT");
      continue;
    }

    if (!isRecord(sectionMigrations)) {
      reportError("migrasi / " + setId, "data migrasi set harus berupa object");
      continue;
    }

    for (const [sectionId, questionMigrations] of Object.entries(sectionMigrations)) {
      const questions = setData.sections?.[sectionId];

      if (!Array.isArray(questions) || !isRecord(questionMigrations)) {
        reportError(
          "migrasi / " + setId + " / " + sectionId,
          "section migrasi tidak ditemukan atau formatnya tidak valid"
        );
        continue;
      }

      for (const [questionIndexText, oldToNew] of Object.entries(questionMigrations)) {
        totalMigrations += 1;
        const questionIndex = Number(questionIndexText);
        const question = Number.isInteger(questionIndex)
          ? questions[questionIndex]
          : undefined;
        const optionCount = question?.options?.length;
        const validIndex =
          Number.isInteger(questionIndex) &&
          String(questionIndex) === questionIndexText &&
          questionIndex >= 0 &&
          questionIndex < questions.length;

        const validPermutation =
          Array.isArray(oldToNew) &&
          oldToNew.length === optionCount &&
          new Set(oldToNew).size === optionCount &&
          oldToNew.every(
            (value) =>
              Number.isInteger(value) && value >= 0 && value < optionCount
          );

        if (!validIndex || !validPermutation) {
          reportError(
            "migrasi / " + setId + " / " + sectionId + " / soal " + questionIndexText,
            "indeks soal atau pemetaan urutan opsi bukan permutasi yang valid"
          );
        }
      }
    }
  }
}

console.log("Pemeriksaan data JLPT");
console.log("=====================");

for (const [setId, setData] of setsById) {
  const levelName =
    data.find((levelData) => levelData.sets?.some((set) => set.id === setId))?.level ??
    "JLPT";
  const questionCount = Object.values(setData.sections || {}).reduce(
    (total, questions) => total + (Array.isArray(questions) ? questions.length : 0),
    0
  );
  console.log("✓ " + levelName + " / " + setId + ": " + questionCount + " soal");
}

console.log("");
console.log("Persebaran jawaban benar:");
for (const report of distributionReports) {
  console.log(
    "  " +
      report.setId +
      " / " +
      report.sectionId +
      " / " +
      report.optionCount +
      " opsi: " +
      report.distribution
  );
}

console.log("");
console.log(
  "Total: " +
    setsById.size +
    " set, " +
    totalQuestions +
    " soal, " +
    totalMigrations +
    " aturan migrasi."
);

if (errors.length > 0) {
  console.error("\nDitemukan " + errors.length + " masalah:");
  for (const error of errors) console.error(error);
  process.exitCode = 1;
} else {
  console.log("✓ Struktur soal, jawaban, opsi, listening, sentence composition, distribusi, dan migrasi valid.");
}
