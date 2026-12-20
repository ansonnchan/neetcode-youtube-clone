import {applicationDefault, initializeApp} from "firebase-admin/app";
import {getFirestore} from "firebase-admin/firestore";

initializeApp({credential: applicationDefault()});

const firestore = getFirestore();

const videoCollectionId = 'videos';

export interface VideoMetadata {
    id?: string,
    title?: string,
    uid?: string,
    description?: string,
    filename?: string,
    status?: 'processing' | 'processed',
    createdAt: FirebaseFirestore.Timestamp
}

async function getVideo(videoId: string) {
    const snapshot = await firestore.collection(videoCollectionId).doc(videoId).get();
    return snapshot.data() as VideoMetadata | undefined;
}

export async function setVideo(
    videoId: string,
    videoMetadata: Partial<VideoMetadata>
) {
    return firestore.collection(videoCollectionId).doc(videoId).set(videoMetadata, {merge: true});
}

export async function isVideoNew(videoId: string) {
    const video = await getVideo(videoId);
    return video?.status === undefined || video?.status === 'processing';
}

