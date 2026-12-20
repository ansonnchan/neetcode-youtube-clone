import {Suspense} from "react";
import Link from "next/link";
import styles from "./watch.module.css";

type WatchPageProps = {
  searchParams: Promise<{v?: string | string[]}>;
};

const videoPrefix = "https://storage.googleapis.com/chanman-processed-videos";

async function WatchContent({searchParams}: WatchPageProps) {
  const {v} = await searchParams;

  if (typeof v !== "string" || !v) {
    return (
      <main className={styles.page}>
        <h1 className={styles.heading}>No video selected</h1>
        <Link className={styles.backLink} href="/">Browse videos</Link>
      </main>
    );
  }

  const videoSrc = `${videoPrefix}/${encodeURIComponent(v)}`;

  return (
    <main className={styles.page}>
      <Link className={styles.backLink} href="/">Back to videos</Link>
      <h1 className={styles.heading}>Watch video</h1>
      <video
        className={styles.player}
        controls
        playsInline
        preload="metadata"
        src={videoSrc}
      />
    </main>
  );
}

export default function Watch(props: WatchPageProps) {
  return (
    <Suspense
      fallback={
        <main className={styles.page}>
          <p>Loading video...</p>
        </main>
      }
    >
      <WatchContent searchParams={props.searchParams} />
    </Suspense>
  );
}
