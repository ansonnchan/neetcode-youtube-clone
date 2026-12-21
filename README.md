# NeetCode YouTube Clone

A lightweight YouTube-style app built as part of the NeetCode Full Stack Development course. Browse and watch processed videos, or sign in to upload your own.

Check it out [live here](https://yt-web-client-503678005687.us-central1.run.app)! 
> Servers and resources may occasionally (or permanently 😔) be offline depending on available API credits and my Google Cloud free trial duration. Sorry, I'm running on a student budget over here 😭😭

 
> My Google Cloud free trial ends on March 27, 2027 so the app can be used until then. After that, to my understanding, all resources are wiped including the domain. 💔

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149eca?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)](https://www.typescriptlang.org/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth%20%7C%20Functions%20%7C%20Firestore-ffca28?logo=firebase)](https://firebase.google.com/)
[![Google Cloud](https://img.shields.io/badge/Google%20Cloud-Storage%20%7C%20Pub%2FSub%20%7C%20Run-4285f4?logo=googlecloud)](https://cloud.google.com/)

## Preview

https://github.com/user-attachments/assets/5846c322-e9a3-4984-9cf7-228fb6c7d986

## Features

- Browse a feed of uploaded videos and open a video player.
- Sign in with Google using Firebase Authentication.
- Upload videos directly to Cloud Storage using short-lived signed URLs.
- Process uploads asynchronously with Pub/Sub, Cloud Run, and FFmpeg.
- Store video metadata and processing status in Firestore.

## Tech Stack

| Area | Technologies |
| --- | --- |
| Web client | Next.js 16, React 19, TypeScript |
| Authentication and API | Firebase Authentication, Firebase Cloud Functions |
| Metadata | Cloud Firestore |
| Video storage | Google Cloud Storage |
| Processing pipeline | Pub/Sub, Cloud Run, Node.js, Express, FFmpeg |
| Containers | Docker |

## Architecture

![Application architecture](assets/architecture.png)

1. A signed-in user requests an upload URL from a Firebase callable function.
2. The browser uploads the video directly to the raw Cloud Storage bucket.
3. Pub/Sub notifies the Cloud Run processing service, which converts the video to 360p with FFmpeg.
4. The processed file is stored in Cloud Storage and its status and metadata are updated in Firestore.
5. The web client loads the video list from Firestore and streams selected files from Cloud Storage.

## Limitations

- The feed is capped at 10 videos and has no pagination.
- Processing currently creates a single 360p output; there are no adaptive streams or CDN.
- No comments, subscriptions, custom thumbnails, or content moderation yet.

## What I’d Build Next

- Add pagination, video titles/descriptions, custom thumbnails, and uploader profiles.
- Add channel subscriptions and other social features.
- Improve processing reliability with explicit retry recovery and dead-letter handling.
- Add adaptive HLS/DASH streaming, CDN delivery, and upload moderation.
- Add unit and integration tests.

## Repository Layout

- `yt-web-client/` — Next.js application.
- `yt-api-service/functions/` — Firebase callable and authentication functions.
- `video-processing-service/` — Cloud Run video processing service.
- `assets/` — Architecture diagram and demo video.
- `utils/` — Cloud Storage CORS configuration.

## Acknowledgements

Built while following the [NeetCode Full Stack Development Course](https://neetcode.io/).

## Related Repositories

- **[Course Notes](https://github.com/ansonnchan/neetcode-full-stack-development):** Lesson notes, technical explanations, and learning progress.
