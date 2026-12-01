/**
 * 从资料库登记的文件里挑出概览页 / 需求包要展示的户型图、实拍图和视频。
 * 纯函数，前端和测试共用；代码里不写死任何具体文件 id 或图片路径。
 */
export const PLAN_CATEGORY = '02-户型与复尺';
export const SITE_CATEGORY = '03-现场与验房实拍';

export interface MediaFile {
  id: string;
  category: string;
  name: string;
  note: string;
  mime: string;
  available: boolean;
}

const isImg = (f: MediaFile) => f.available && f.mime.startsWith('image/');
const isVid = (f: MediaFile) => f.mime.startsWith('video/');

export const stripExt = (name: string) => name.replace(/\.[a-z0-9]{2,5}$/i, '');

/** 户型图：资料库“户型与复尺”里所有可以打开的图片，按登记顺序 */
export function planImages<T extends MediaFile>(files: T[]): T[] {
  return files.filter((f) => f.category === PLAN_CATEGORY && isImg(f));
}

/** 现场实拍图片（截帧、验房照片、车位照片等） */
export function siteImages<T extends MediaFile>(files: T[]): T[] {
  return files.filter((f) => f.category === SITE_CATEGORY && isImg(f));
}

/** 实拍视频：优先“现场与验房实拍”里的第一个视频，没有就用资料库里的任意视频 */
export function pickVideo<T extends MediaFile>(files: T[]): T | undefined {
  return files.find((f) => isVid(f) && f.category === SITE_CATEGORY) ?? files.find(isVid);
}

function pickByKeywords<T extends MediaFile>(list: T[], re: RegExp): T | undefined {
  return list.find((f) => re.test(f.name) || re.test(f.note));
}

/** 首页大图：名字或备注里带“视野 / 全景 / 封面”的实拍图优先，否则第一张实拍图，再否则第一张户型图 */
export function pickHero<T extends MediaFile>(files: T[]): T | undefined {
  const site = siteImages(files);
  return pickByKeywords(site, /视野|全景|远景|封面|cover|hero/i) ?? site[0] ?? planImages(files)[0];
}

/** 视频封面：带“客厅 / 横厅 / 全景 / 封面”的实拍图优先，否则第一张实拍图 */
export function pickPoster<T extends MediaFile>(files: T[]): T | undefined {
  const site = siteImages(files);
  return pickByKeywords(site, /客厅|横厅|全景|封面|poster/i) ?? site[0];
}
