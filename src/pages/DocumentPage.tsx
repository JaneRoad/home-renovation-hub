import type { BriefView } from '../../shared/types';
import type { FamilyState } from '../hub';
import { Chapter, SubSection } from '../components/ui';
import { FloorPlan3D } from '../components/FloorPlan3D';
import { DocHeader, HousePlanComparison, OccupancyTable, PeopleList, SiteMediaSection } from '../sections/House';
import { BasicsGrid } from '../sections/Systems';
import { LivingHabitsTable, RoomList, RoomPositioningSummary } from '../sections/Rooms';
import { ConceptRendersGallery, ReferenceCasesSection, StyleBlock } from '../sections/Style';
import { TimelineSection } from '../sections/Timeline';
import { AppendixFilesSection, AppendixTodosSection, PrivateMemoCard } from '../sections/Appendix';

export interface DocumentPageProps {
  mode: 'family' | 'designer';
  edit?: boolean;
  familyState?: FamilyState;
  briefView?: BriefView;
  onPatchSection?: <K extends keyof FamilyState>(key: K, value: FamilyState[K]) => void;
}

export function DocumentPage({ mode, edit = false, familyState, briefView, onPatchSection }: DocumentPageProps) {
  const isFamily = mode === 'family' && !!familyState;
  const doc = isFamily ? familyState : briefView;
  if (!doc) return null;

  const set = <K extends keyof FamilyState>(key: K) => (val: FamilyState[K]) => {
    if (isFamily && onPatchSection) onPatchSection(key, val);
  };

  return (
    <div className="print-full mx-auto w-full max-w-[980px] px-4 py-6 sm:px-8 sm:py-8">
      <DocHeader
        house={doc.house}
        updatedAt={doc.updatedAt}
        edit={isFamily && edit}
        onChange={isFamily ? set('house') : undefined}
        subtitle={isFamily ? '家庭装修需求与总控' : '装修设计需求文档 · 只读'}
      />

      {/* 一、房屋介绍 */}
      <Chapter id="sec-house" num="一、" title="房屋介绍">
        <HousePlanComparison
          house={doc.house}
          files={doc.files}
          family={isFamily}
          edit={isFamily && edit}
          onChangeHouse={isFamily ? set('house') : undefined}
        />
        <SiteMediaSection
          files={doc.files}
          siteNotes={doc.siteNotes}
          family={isFamily}
          edit={isFamily && edit}
          onChangeNotes={isFamily ? set('siteNotes') : undefined}
        />
      </Chapter>

      {/* 二、装修基本情况 */}
      <Chapter id="sec-basics" num="二、" title="装修基本情况">
        <BasicsGrid
          basics={doc.basics}
          schedule={doc.schedule}
          budget={isFamily ? familyState.budget : undefined}
          publicBudget={!isFamily ? briefView?.budget : undefined}
          systems={doc.systems}
          family={isFamily}
          edit={isFamily && edit}
          onChangeBasics={isFamily ? set('basics') : undefined}
          onChangeSchedule={isFamily ? set('schedule') : undefined}
          onChangeBudget={isFamily ? set('budget') : undefined}
          onChangeSystems={isFamily ? set('systems') : undefined}
        />
      </Chapter>

      {/* 三、居住人口与生活画像 */}
      <Chapter id="sec-people" num="三、" title="居住人口与生活画像">
        <SubSection id="sec-members" num="7" title="常驻成员">
          <PeopleList people={doc.people} edit={isFamily && edit} onChange={isFamily ? set('people') : undefined} />
        </SubSection>
        <SubSection id="sec-occupancy" num="8" title="未来用房动态考虑">
          <OccupancyTable stages={doc.occupancy} edit={isFamily && edit} onChange={isFamily ? set('occupancy') : undefined} />
        </SubSection>
      </Chapter>

      {/* 四、全屋功能布局 */}
      <Chapter id="sec-layout" num="四、" title="全屋功能布局">
        <SubSection
          id="sec-model-3d"
          num="9"
          title="3D 看房"
          aside={
            <a
              href="./showroom/"
              className="inline-flex items-center gap-1 rounded-lg border border-walnut/35 bg-walnut-wash px-3 py-1 text-[12.5px] font-medium text-walnut-deep transition hover:border-walnut hover:bg-walnut hover:text-paper"
            >
              <span>720° 全景展厅 ↗</span>
            </a>
          }
        >
          <FloorPlan3D />
        </SubSection>
        <SubSection id="sec-habits" num="10" title="高频生活诉求">
          <LivingHabitsTable habits={doc.livingHabits} edit={isFamily && edit} onChange={isFamily ? set('livingHabits') : undefined} />
        </SubSection>
        <SubSection id="sec-zones" num="11" title="各空间功能定位">
          <RoomPositioningSummary rooms={doc.rooms} />
        </SubSection>
        <SubSection
          id="sec-rooms"
          num="12"
          title="各空间功能与避坑对照表"
          aside={<span className="text-xs text-ink-mute">左栏红框定位基于原朝向图纸，点击可放大</span>}
        >
          <RoomList rooms={doc.rooms} files={doc.files} edit={isFamily && edit} onChange={isFamily ? set('rooms') : undefined} />
        </SubSection>
      </Chapter>

      {/* 五、风格、材质与软装诉求 */}
      <Chapter id="sec-style" num="五、" title="风格、材质与软装诉求">
        <SubSection id="sec-preferences" num="13" title="偏好勾选卡">
          <StyleBlock style={doc.style} edit={isFamily && edit} onChange={isFamily ? set('style') : undefined} />
        </SubSection>
        <SubSection
          id="sec-renders"
          num="14"
          title="空间意向效果图"
          aside={<span className="text-xs text-ink-mute">意式极简暖白细线风 · 6 个同源 📷 室内机位，支持跳转 3D 定位与高清放大</span>}
        >
          <ConceptRendersGallery />
        </SubSection>
        <SubSection id="sec-references" num="15" title="落地实景参考">
          <ReferenceCasesSection style={doc.style} files={doc.files} edit={isFamily && edit} onChange={isFamily ? set('style') : undefined} />
        </SubSection>
      </Chapter>

      {/* 六、装修时间计划表 */}
      <Chapter
        id="sec-timeline"
        num="六、"
        title="装修时间计划表"
        aside={<span className="text-xs text-ink-mute">8 阶段全周期 · 基准日联动与梅雨控湿预警</span>}
      >
        <TimelineSection timeline={doc.timeline} edit={isFamily && edit} onChange={isFamily ? set('timeline') : undefined} />
      </Chapter>

      {/* 七、附录：进展待办与资料归档 */}
      <Chapter id="sec-appendix" num="七、" title="附录：进展待办与资料归档">
        <AppendixTodosSection todos={doc.todos} records={doc.records} family={isFamily} edit={isFamily && edit} />
        <AppendixFilesSection files={doc.files} family={isFamily} edit={isFamily && edit} />
        {isFamily && <PrivateMemoCard value={familyState.privateMemo} edit={edit} onChange={set('privateMemo')} />}
      </Chapter>

      <footer className="mt-12 border-t border-sand pt-5 pb-safe text-[12px] text-stone-500">
        <span>{doc.house.name || '家庭装修协同站'}</span>
        {doc.updatedAt && (
          <span className="ml-3 tabular-nums">
            内容更新于 {new Date(doc.updatedAt).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false })}
          </span>
        )}
      </footer>
    </div>
  );
}
