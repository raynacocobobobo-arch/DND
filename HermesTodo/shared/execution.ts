import { z } from 'zod';
export const daySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
  const parsed = new Date(value + 'T12:00:00Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0,10) === value;
}, '日期无效');
export const executionSchema = z.object({
  dependencyIds: z.array(z.string().min(1).max(100)).max(100).default([]),
  workLog: z.array(z.object({
    id: z.string().min(1).max(100), day: daySchema,
    minutes: z.number().int().min(1).max(1440)
  })).max(10000).default([])
});
export type Execution = z.infer<typeof executionSchema>;
export function readExecution(value: unknown): Execution {
  const parsed = executionSchema.safeParse(value);
  return parsed.success ? parsed.data : {dependencyIds:[], workLog:[]};
}
