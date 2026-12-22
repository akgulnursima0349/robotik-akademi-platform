/* Fizikli müfredat testlerinde sumo ve çizgi izleyen simülasyonları Rapier'e bağlanır. */
import { beforeAll } from "vitest";
import { fizikMotorlariniKur } from "@sra/fizik/motorlar";
beforeAll(async () => { if (!(await fizikMotorlariniKur())) throw new Error("Fizik motoru açılamadı"); });
