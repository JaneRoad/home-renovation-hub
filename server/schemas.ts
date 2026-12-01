import { z } from 'zod';
import { RECORD_KINDS } from '../shared/constants';

const s = (max = 2000) => z.string().max(max);
const id = z.string().min(1).max(80);
const visibility = z.enum(['public', 'private']);

export const sectionSchemas = {
  house: z
    .object({
      name: s(120),
      community: s(300),
      unit: s(120),
      floor: s(200),
      area: s(60),
      layout: s(120),
      handover: s(300),
      parking: s(300),
      household: s(300),
    })
    .strict(),
  housePrivate: z.object({ price: s(500), contract: s(5000), propertyFee: s(500), notes: s(5000) }).strict(),
  people: z.array(z.object({ id, name: s(60), role: s(120), note: s(1000) }).strict()).max(20),
  schedule: z
    .array(z.object({ id, label: s(200), when: s(80), status: z.enum(['done', 'doing', 'todo']), note: s(1000) }).strict())
    .max(60),
  budget: z
    .object({
      target: s(120),
      ceiling: s(200),
      shareWithDesigner: z.boolean(),
      publicNote: s(2000),
      privateNote: s(5000),
      lines: z
        .array(z.object({ id, label: s(200), amount: z.number().min(0).max(10000).nullable(), note: s(500) }).strict())
        .max(60),
    })
    .strict(),
  systems: z.array(z.object({ id, label: s(80), included: z.boolean(), note: s(1000) }).strict()).max(30),
  rooms: z
    .array(z.object({ id, name: s(80), where: s(120), summary: s(1000), points: z.array(s(500)).max(30) }).strict())
    .max(30),
  style: z
    .object({
      summary: s(2000),
      palette: z.array(z.object({ name: s(30), hex: z.string().regex(/^#[0-9a-fA-F]{6}$/) }).strict()).max(12),
      materials: z.array(s(300)).max(30),
      lighting: s(1000),
      housework: z.array(s(300)).max(30),
      catFriendly: z.array(s(300)).max(30),
    })
    .strict(),
  siteNotes: z
    .array(
      z
        .object({ id, time: s(40), title: s(200), body: s(2000), fileId: z.string().max(80).nullable(), attention: z.boolean() })
        .strict(),
    )
    .max(60),
  privateMemo: s(20000),
};

export const statePatchSchema = z.object(sectionSchemas).partial().strict();

export const todoCreateSchema = z
  .object({ title: s(300).min(1), note: s(2000).optional(), visibility: visibility.optional(), done: z.boolean().optional() })
  .strict();
export const todoPatchSchema = z
  .object({ title: s(300).min(1).optional(), note: s(2000).optional(), visibility: visibility.optional(), done: z.boolean().optional() })
  .strict();

export const recordCreateSchema = z
  .object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    kind: z.enum(RECORD_KINDS),
    title: s(300).min(1),
    body: s(5000).optional(),
    visibility: visibility.optional(),
  })
  .strict();
export const recordPatchSchema = recordCreateSchema.partial().strict();

export const filePatchSchema = z
  .object({ name: s(200).min(1).optional(), note: s(1000).optional(), visibility: visibility.optional() })
  .strict();

export const shareCreateSchema = z.object({ note: s(200).optional() }).strict();
export const sharePatchSchema = z.object({ note: s(200).optional(), active: z.boolean().optional() }).strict();

export const loginSchema = z.object({ passcode: z.string().min(1).max(200) });
