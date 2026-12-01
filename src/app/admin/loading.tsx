import { Bone } from '@/components/ui/Skeletons';

/** Shown inside the admin shell (sidebar stays put) while a section loads. */
export default function AdminLoading() {
  return (
    <div aria-busy="true">
      <span role="status" className="sr-only">جارٍ التحميل</span>
      <div className="mb-6 flex items-end justify-between gap-4 border-b border-a-rule pb-5">
        <div className="space-y-2.5">
          <Bone w={200} h={28} />
          <Bone w={300} h={13} />
        </div>
        <Bone w={110} h={40} r={6} />
      </div>
      <section className="rounded-[10px] border border-a-rule bg-a-sheet">
        <div className="flex gap-2 border-b border-a-rule px-4 py-3">
          <Bone w={240} h={36} r={6} />
          <Bone w={140} h={36} r={6} />
        </div>
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="flex items-center gap-4 border-b border-a-rule px-4 py-3 last:border-0">
            <Bone w={44} h={44} r={6} />
            <div className="flex-1 space-y-2">
              <Bone w={`${55 - (i % 3) * 10}%`} h={13} />
              <Bone w="22%" h={10} />
            </div>
            <Bone w={70} h={13} className="hidden sm:block" />
            <Bone w={64} h={22} r={999} />
          </div>
        ))}
      </section>
    </div>
  );
}
