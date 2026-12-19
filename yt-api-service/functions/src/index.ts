import * as logger from "firebase-functions/logger";
import * as functions from "firebase-functions/v1";
import {initializeApp} from "firebase-admin/app";
import {Firestore} from "firebase-admin/firestore";

initializeApp();
const db = new Firestore();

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
