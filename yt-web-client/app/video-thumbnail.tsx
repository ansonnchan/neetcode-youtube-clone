"use client";

import Image from "next/image";
import {useState} from "react";
import styles from "./page.module.css";

const fallbackThumbnail = "/thumbnail-fallback.png";

export default function VideoThumbnail({
  src,
  alt,
}: {
  src?: string;
  alt: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <Image
      src={src && !failed ? src : fallbackThumbnail}
      alt={alt}
      width={120}
      height={80}
      onError={() => setFailed(true)}
      className={styles.thumbnail}
    />
  );
}
