import Link from "next/link";
import {Suspense} from "react";
import {getVideos} from "./firebase/functions";
import VideoThumbnail from "./video-thumbnail";
import styles from "./page.module.css";

async function VideoList() {
  const videos = await getVideos();

  if (videos.length === 0) {
    return <p>No videos have been uploaded yet.</p>;
  }

  return (
    <div className={styles.grid}>
      {videos.map((video, index) => {
        const title = video.title || video.filename || "Untitled video";
        const card = (
          <VideoThumbnail
            src={video.thumbnailUrl}
            alt={`${title} thumbnail`}
          />
        );

        return video.filename ? (
          <Link
            key={video.id ?? video.filename ?? index}
            href={`/watch?v=${encodeURIComponent(video.filename)}`}
            className={styles.card}
          >
            {card}
          </Link>
        ) : (
          <article key={video.id ?? index} className={styles.card}>
            {card}
          </article>
        );
      })}
    </div>
  );
}

export default function Home() {
  return (
    <main className={styles.main}>
      <Suspense fallback={<p>Loading videos...</p>}>
        <VideoList />
      </Suspense>
    </main>
  );
}

export const revalidate = 30; // Revalidate this page every 30 seconds to get new videos; reduces load on our get endpoint