import { z } from 'zod';
import { Project, RoofSurface, SurfaceOverrides } from './types';

const overridesSchema: z.ZodType<SurfaceOverrides> = z.object({
  groundSnowLoad: z.boolean(),
  roofSnowLoad: z.boolean(),
  lineLoad: z.boolean(),
  holderSpacing: z.boolean(),
});

export const surfaceSchema: z.ZodType<RoofSurface> = z.object({
  id: z.string(),
  name: z.string().min(1, 'Name der Dachfläche fehlt.'),
  zone: z.union([z.literal('1'), z.literal('1a'), z.literal('2'), z.literal('2a'), z.literal('3'), z.literal('')]),
  altitude: z.number().nullable(),
  referenceAltitude: z.number().nullable().optional(),
  northGermanPlain: z.boolean().optional(),
  slope: z.number().min(0, 'Dachneigung muss ≥ 0 sein.'),
  guardDistance: z.number().nonnegative('Abstand muss ≥ 0 sein.'),
  surfaceWidth: z.number().positive('Breite muss > 0 sein.'),
  surfaceLength: z.number().positive('Länge muss > 0 sein.'),
  shapeCoefficient: z.number().positive(),
  exposureCoefficient: z.number().positive(),
  thermalCoefficient: z.number().positive(),
  additionalFactor: z.number().positive(),
  guardRows: z.number().int().positive(),
  holderCapacity: z.number().positive(),
  roofCapacity: z.number().nullable().optional(),
  notes: z.string().optional(),
  manual: z.object({
    groundSnowLoad: z.number().optional(),
    roofSnowLoad: z.number().optional(),
    lineLoad: z.number().optional(),
    holderSpacing: z.number().optional(),
  }),
  overrides: overridesSchema,
});

export const projectSchema: z.ZodType<Project> = z.object({
  id: z.string(),
  location: z.object({
    projectName: z.string().min(1, 'Projektname fehlt.'),
    address: z.string().optional(),
    postalCode: z.string().optional(),
    municipality: z.string().optional(),
    district: z.string().optional(),
    federalState: z.string().optional(),
    zoneSource: z.enum(['manual', 'lookup']).optional(),
  }),
  altitudeReference: z.string().optional(),
  altitude: z.number().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  surfaces: z.array(surfaceSchema).min(1, 'Mindestens eine Dachfläche anlegen.'),
  notes: z.string().optional(),
});

export function validateProject(project: Project): string[] {
  const issues: string[] = [];

  const result = projectSchema.safeParse(project);
  if (!result.success) {
    for (const issue of result.error.issues) {
      issues.push(issue.message);
    }
  }

  return issues;
}

