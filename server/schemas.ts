import { z } from 'zod';
import { RECORD_KINDS } from '../shared/constants';

const s = (max = 2000) => z.string().max(max);
const id = z.string().min(1).max(80);
const visibility = z.enum(['public', 'private']);

const checkboxGroupSchema = z
  .object({
    id,
    label: s(120),
    options: z.array(s(120)).max(30),
    selected: z.array(s(120)).max(30),
  })
  .strict();

const mapBoxSchema = z
  .object({
    x: z.number().min(0).max(100),
    y: z.number().min(0).max(100),
    w: z.number().min(0).max(100),
    h: z.number().min(0).max(100),
  })
  .strict();

const roomPlanSchema = z
  .object({
    id,
    label: s(120),
    tag: s(60).optional(),
    summary: s(600).optional(),
    points: z.array(s(600)).max(20),
  })
  .strict();

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const timelineChecklistItemSchema = z
  .object({
    id,
    text: s(500),
    done: z.boolean(),
  })
  .strict();

const timelineLeadAlertSchema = z
  .object({
    id,
    tag: s(60).optional(),
    title: s(120),
    detail: s(500),
  })
  .strict();

const timelinePhaseSchema = z
  .object({
    id,
    order: z.number().int().min(1).max(30),
    title: s(120),
    anchor: z.enum(['pre-key', 'pre-holiday', 'post-start']),
    durationDays: z.number().int().min(1).max(365),
    durationLabel: s(80),
    goal: s(400),
    focus: s(500),
    deliverable: s(400),
    status: z.enum(['todo', 'doing', 'done', 'verify']),
    rainSensitive: z.boolean().optional(),
    checklist: z.array(timelineChecklistItemSchema).max(30),
    note: s(2000),
  })
  .strict();

const timelineSchema = z
  .object({
    keyHandoverDate: isoDate,
    keyHandoverNote: s(300),
    constructionStartDate: isoDate,
    constructionStartNote: s(300),
    holidayBreak: z
      .object({
        label: s(80),
        startDate: isoDate,
        endDate: isoDate,
        note: s(300),
      })
      .strict(),
    leadAlerts: z.array(timelineLeadAlertSchema).max(12),
    phases: z.array(timelinePhaseSchema).max(20),
  })
  .strict();

export const sectionSchemas = {
  house: z
    .object({
      name: s(120),
      community: s(300),
      unit: s(120),
      floor: s(200),
      area: s(80),
      layout: s(120),
      handover: s(300),
      parking: s(300),
      household: s(300),
      deliveryHighlights: z.array(s(400)).max(20).optional(),
    })
    .strict(),
  housePrivate: z.object({ price: s(500), contract: s(5000), propertyFee: s(500), notes: s(5000) }).strict(),
  basics: z
    .object({
      propertyTypes: checkboxGroupSchema,
      usageTypes: checkboxGroupSchema,
      renovationRules: z.array(s(400)).max(20),
      budgetPriorities: z.array(s(300)).max(12),
    })
    .strict(),
  people: z
    .array(
      z
        .object({
          id,
          name: s(60),
          role: s(120),
          note: s(1000),
          traits: z.array(z.object({ label: s(60), value: s(300) }).strict()).max(12).optional(),
        })
        .strict(),
    )
    .max(20),
  occupancy: z
    .array(z.object({ id, period: s(80), plan: s(500), beds: s(120) }).strict())
    .max(12),
  livingHabits: z
    .array(z.object({ id, category: s(80), items: z.array(s(400)).max(20) }).strict())
    .max(20),
  schedule: z
    .array(z.object({ id, label: s(200), when: s(80), status: z.enum(['done', 'doing', 'todo']), note: s(1000) }).strict())
    .max(60),
  timeline: timelineSchema,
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
    .array(
      z
        .object({
          id,
          name: s(80),
          where: s(160),
          summary: s(1000),
          points: z.array(s(600)).max(30),
          plans: z.array(roomPlanSchema).max(6).optional(),
          area: s(60).optional(),
          avoid: z.array(s(500)).max(30).optional(),
          mapBoxes: z.array(mapBoxSchema).max(6).optional(),
          pending: z.boolean().optional(),
          pendingNote: s(500).optional(),
        })
        .strict(),
    )
    .max(30),
  style: z
    .object({
      summary: s(2000),
      palette: z.array(z.object({ name: s(30), hex: z.string().regex(/^#[0-9a-fA-F]{6}$/) }).strict()).max(12),
      materials: z.array(s(300)).max(30),
      lighting: s(1000),
      housework: z.array(s(300)).max(30),
      catFriendly: z.array(s(300)).max(30),
      chipGroups: z.array(checkboxGroupSchema).max(12).optional(),
      references: z
        .array(
          z
            .object({
              id,
              title: s(200),
              source: s(120),
              url: s(1000),
              note: s(1000),
              tags: z.array(s(60)).max(12),
              fileId: z.string().max(80).nullable().optional(),
            })
            .strict(),
        )
        .max(30)
        .optional(),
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
