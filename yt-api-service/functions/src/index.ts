import * as logger from "firebase-functions/logger";
import * as functions from "firebase-functions/v1";
import {initializeApp} from "firebase-admin/app";
import {getFirestore, Timestamp} from "firebase-admin/firestore";
import {getStorage} from "firebase-admin/storage";
import {HttpsError, onCall} from "firebase-functions/v2/https";

initializeApp();

const db = getFirestore();
const storage = getStorage();
const rawVideoBucketName = "chanman-raw-videos";


const videoCollectionId = "videos";

export interface VideoMetadata {
    id?: string,
    title?: string,
    uid?: string,
    description?: string,
    filename?: string,
    status?: "processing" | "processed",
    thumbnailUrl?: string,
    createdAt: Timestamp
}


export const createUser = functions.auth.user().onCreate(async (user) => {
  const userInfo = {
    uid: user.uid,
    email: user.email,
    photoURL: user.photoURL,
  };

  await db.collection("users").doc(user.uid).set(userInfo);

  const userInfoJson = JSON.stringify(userInfo);
  logger.info(`User created: ${userInfoJson}`);
});

export const generateUploadUrl = onCall({maxInstances: 1}, async (request) => {
  // Check authentication before accessing the caller's UID.
  if (!request.auth) {
    throw new HttpsError(
      "unauthenticated",
      "The function must be called while authenticated.",
    );
  }

  const auth = request.auth;
  const data = request.data;
  const bucket = storage.bucket(rawVideoBucketName);

  // The client provides the file extension in the callable request data.
  // Timestamp-based names are unlikely to collide for a given user.
  const filename = `${auth.uid}-${Date.now()}.${data.fileExtension}`;

  // Generate a v4 signed URL for this specific file.
  const [url] = await bucket.file(filename).getSignedUrl({
    version: "v4",
    action: "write",
    expires: Date.now() + 15 * 60 * 1000, // 15 minutes
  });

  return {url, filename};
});

// This is a naive approach because it doesn't allow pagination or user
// preferences, but it's sufficient for this project.
export const getVideos = onCall({maxInstances: 1}, async () => {
  // Can you see a bug here?
  const snapshot = await db
    .collection(videoCollectionId)
    .limit(10)
    .get();
  return snapshot.docs.map((doc) => doc.data() as VideoMetadata);
});
