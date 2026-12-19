import { connection } from "next/server";
import { Suspense } from "react";
import { signedEmbedUrl } from "@/lib/bunny";
import { defaultIntroBenefits, defaultIntroTitle, type IntroVideo, parseIntroVideo } from "@/lib/intro";
import { getSettings } from "@/lib/settings";
import { Icon } from "./Icon";

const frame = "relative aspect-video w-full overflow-hidden rounded border border-outline-variant bg-inverse-surface shadow-sm";
const iframeProps = {
  className: "absolute inset-0 h-full w-full",
  allow: "accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture",
  allowFullScreen: true,
};

/** Home page course intro: a video on the left and a "what you get" list beside it. Both are edited in /admin/settings. */
export async function CourseIntro() {
  const s = await getSettings();
  const video = parseIntroVideo(s.introVideo);
  const title = s.introTitle || defaultIntroTitle;
  const benefits = s.introBenefits ? s.introBenefits.split("\n").filter(Boolean) : defaultIntroBenefits;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg mb-gutter-xl">
      <div className="lg:col-span-2">
        {video ? (
          <Suspense fallback={<VideoPlaceholder loading />}>
            <IntroPlayer video={video} />
          </Suspense>
        ) : (
          <VideoPlaceholder />
        )}
      </div>
      <aside className="hover-card flex flex-col rounded border border-outline-variant bg-surface-container-lowest p-gutter-lg">
        <h3 className="font-headline text-title-lg text-on-surface mb-gutter-md">{title}</h3>
        <ul className="flex flex-col gap-gutter-sm">
          {benefits.map((b, i) => (
            <li key={i} className="flex items-start gap-gutter-sm font-body text-body-md text-on-surface">
              <Icon name="check_circle" className="hover-card-icon text-title-md text-secondary shrink-0 mt-0.5" filled />
              <span>{b}</span>
            </li>
          ))}
        </ul>
        <a
          href="#course-list"
          className="mt-auto pt-gutter-lg inline-flex items-center gap-1 font-label text-label-lg text-primary hover:underline"
        >
          ดูคอร์สและราคา <Icon name="arrow_downward" className="text-title-md" />
        </a>
      </aside>
    </div>
  );
}

async function IntroPlayer({ video }: { video: NonNullable<IntroVideo> }) {
  let src: string | null;
  if (video.kind === "youtube") {
    src = `https://www.youtube-nocookie.com/embed/${video.id}?rel=0`;
  } else {
    // Bunny links are signed and expire, so build them per request, not at build time.
    await connection();
    src = signedEmbedUrl(video.id);
  }
  if (!src) return <VideoPlaceholder />;
  return (
    <div className={frame}>
      <iframe src={src} title="วิดีโอแนะนำหลักสูตร" loading="lazy" {...iframeProps} />
    </div>
  );
}

function VideoPlaceholder({ loading = false }: { loading?: boolean }) {
  return (
    <div className={`${frame} flex items-center justify-center bg-gradient-to-br from-primary to-[#3d1000]`}>
      <div className="flex flex-col items-center gap-gutter-sm text-on-primary">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30">
          <Icon name="play_arrow" className="text-[40px]" filled />
        </span>
        <span className="font-label text-label-lg">{loading ? "กำลังโหลดวิดีโอ..." : "วิดีโอแนะนำหลักสูตร เร็ว ๆ นี้"}</span>
      </div>
    </div>
  );
}
