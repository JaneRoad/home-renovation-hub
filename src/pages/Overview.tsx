import { useHub } from '../hub';
import { PlanFigures, SiteGallery, VideoBlock } from '../components/Media';
import { Section } from '../components/ui';
import { Hero, HouseFacts, PeopleList } from '../sections/House';
import { RoomList } from '../sections/Rooms';
import { BudgetPanel, SystemList } from '../sections/Systems';
import { SiteNoteList, StyleBlock } from '../sections/Style';
import { PrivateBadge, TextField } from '../components/ui';

export function OverviewPage() {
  const { state, edit, setSection } = useHub();
  return (
    <>
      <Hero house={state.house} files={state.files} edit={edit} onChange={(v) => setSection('house', v)} />

      <Section id="house" eyebrow="房子" title="基本情况">
        <HouseFacts
          house={state.house}
          edit={edit}
          onChange={(v) => setSection('house', v)}
          privateData={state.housePrivate}
          onPrivateChange={(v) => setSection('housePrivate', v)}
        />
      </Section>

      <Section id="plan" eyebrow="户型与实拍" title="户型图、实拍视频和现场照片">
        <div className="space-y-10">
          <PlanFigures files={state.files} family />
          <VideoBlock files={state.files} family />
          <SiteGallery files={state.files} />
        </div>
      </Section>

      <Section id="people" eyebrow="住的人" title="家里的人和生活习惯">
        <PeopleList people={state.people} edit={edit} onChange={(v) => setSection('people', v)} />
      </Section>

      <Section id="rooms" eyebrow="房间" title="每个房间怎么用">
        <RoomList rooms={state.rooms} edit={edit} onChange={(v) => setSection('rooms', v)} />
      </Section>

      <Section id="systems" eyebrow="系统与预算" title="这一轮要装的东西">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <h3 className="mb-4 text-sm font-medium text-ink-mute">舒适系统与封窗</h3>
            <SystemList systems={state.systems} edit={edit} onChange={(v) => setSection('systems', v)} />
          </div>
          <div>
            <h3 className="mb-4 text-sm font-medium text-ink-mute">预算</h3>
            <BudgetPanel budget={state.budget} edit={edit} onChange={(v) => setSection('budget', v)} />
          </div>
        </div>
      </Section>

      <Section id="style" eyebrow="风格" title="想要的感觉">
        <StyleBlock style={state.style} edit={edit} onChange={(v) => setSection('style', v)} />
      </Section>

      <Section id="site" eyebrow="现场记录" title="实拍里看到的">
        <SiteNoteList notes={state.siteNotes} files={state.files} edit={edit} onChange={(v) => setSection('siteNotes', v)} />
      </Section>

      <Section id="memo" eyebrow="私密备忘" title="只有家里人看得到" aside={<PrivateBadge />}>
        {edit ? (
          <TextField multiline rows={6} value={state.privateMemo} onChange={(v) => setSection('privateMemo', v)} placeholder="比如：心理价位、对某家公司的印象、还没想好要不要跟设计师说的事……" />
        ) : state.privateMemo.trim() ? (
          <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">{state.privateMemo}</p>
        ) : (
          <p className="text-sm text-ink-mute">还没写。切到“编辑”就能记。</p>
        )}
      </Section>
    </>
  );
}
