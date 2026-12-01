export type Role = 'family' | 'designer';

/** public：设计师也能看到；private：只有家里人能看到 */
export type Visibility = 'public' | 'private';

export type CategoryId =
  | '01-合同与费用'
  | '02-户型与复尺'
  | '03-现场与验房实拍'
  | '04-灵感参考图'
  | '05-预算与报价'
  | '06-设计方案与纪要';

export interface HouseProfile {
  name: string;
  community: string;
  unit: string;
  floor: string;
  area: string;
  layout: string;
  handover: string;
  parking: string;
  household: string;
}

export interface HousePrivate {
  price: string;
  contract: string;
  propertyFee: string;
  notes: string;
}

export interface Person {
  id: string;
  name: string;
  role: string;
  note: string;
}

export type MilestoneStatus = 'done' | 'doing' | 'todo';

export interface Milestone {
  id: string;
  label: string;
  when: string;
  status: MilestoneStatus;
  note: string;
}

export interface BudgetLine {
  id: string;
  label: string;
  amount: number | null;
  note: string;
}

export interface Budget {
  target: string;
  ceiling: string;
  shareWithDesigner: boolean;
  publicNote: string;
  privateNote: string;
  lines: BudgetLine[];
}

export interface ComfortSystem {
  id: string;
  label: string;
  included: boolean;
  note: string;
}

export interface Room {
  id: string;
  name: string;
  where: string;
  summary: string;
  points: string[];
}

export interface Swatch {
  name: string;
  hex: string;
}

export interface StyleBrief {
  summary: string;
  palette: Swatch[];
  materials: string[];
  lighting: string;
  housework: string[];
  catFriendly: string[];
}

export interface SiteNote {
  id: string;
  time: string;
  title: string;
  body: string;
  fileId: string | null;
  attention: boolean;
}

export interface Todo {
  id: string;
  title: string;
  note: string;
  done: boolean;
  visibility: Visibility;
  createdAt: string;
  updatedAt: string;
}

export type RecordKind = '验房' | '沟通' | '复尺' | '报价' | '其他';

export interface LogRecord {
  id: string;
  date: string;
  kind: RecordKind;
  title: string;
  body: string;
  visibility: Visibility;
  createdAt: string;
  updatedAt: string;
}

export interface FileEntry {
  id: string;
  category: CategoryId;
  name: string;
  note: string;
  mime: string;
  size: number;
  visibility: Visibility;
  storage: 'local' | 'gdrive';
  key: string;
  source: 'seed' | 'upload';
  createdAt: string;
  updatedAt: string;
}

/** 返回给前端时附带的可用性 */
export interface FileView extends Omit<FileEntry, 'key' | 'storage'> {
  storage: 'local' | 'gdrive';
  available: boolean;
  url: string;
}

/** 设计师看到的文件信息：不带存储位置和权限字段 */
export type PublicFileView = Omit<FileView, 'visibility' | 'storage' | 'source'>;

export interface ShareLink {
  id: string;
  token: string;
  note: string;
  active: boolean;
  createdAt: string;
  lastUsedAt: string | null;
}

export interface DriveState {
  contextFileId: string | null;
  lastSyncAt: string | null;
  lastError: string | null;
}

export interface HubState {
  schema: 1;
  updatedAt: string;
  house: HouseProfile;
  housePrivate: HousePrivate;
  people: Person[];
  schedule: Milestone[];
  budget: Budget;
  systems: ComfortSystem[];
  rooms: Room[];
  style: StyleBrief;
  siteNotes: SiteNote[];
  privateMemo: string;
  todos: Todo[];
  records: LogRecord[];
  files: FileEntry[];
  shares: ShareLink[];
  drive: DriveState;
}

/** 可以整段保存的部分 */
export const SECTION_KEYS = [
  'house',
  'housePrivate',
  'people',
  'schedule',
  'budget',
  'systems',
  'rooms',
  'style',
  'siteNotes',
  'privateMemo',
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

export interface BriefView {
  updatedAt: string;
  house: HouseProfile;
  people: Person[];
  schedule: Milestone[];
  budget: { target: string; ceiling: string; note: string } | null;
  systems: ComfortSystem[];
  rooms: Room[];
  style: StyleBrief;
  siteNotes: SiteNote[];
  todos: Pick<Todo, 'id' | 'title' | 'note' | 'done'>[];
  records: Pick<LogRecord, 'id' | 'date' | 'kind' | 'title' | 'body'>[];
  files: PublicFileView[];
}

export interface StorageInfo {
  mode: 'local' | 'gdrive';
  driveConfigured: boolean;
  maxUploadMb: number;
}

export interface DriveStatus {
  configured: boolean;
  mode: 'local' | 'gdrive';
  lastSyncAt: string | null;
  lastError: string | null;
  contextFileId: string | null;
  syncing: boolean;
}

export interface FamilyStateResponse {
  role: 'family';
  state: Omit<HubState, 'files'> & { files: FileView[] };
  storage: StorageInfo;
  publicBaseUrl: string;
}

export interface BriefResponse {
  brief: BriefView;
  text: string;
}

export interface SessionResponse {
  role: Role | null;
  viaShare: boolean;
}
