"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setVideo = setVideo;
exports.isVideoNew = isVideoNew;
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
(0, app_1.initializeApp)({ credential: (0, app_1.applicationDefault)() });
const firestore = (0, firestore_1.getFirestore)();
const videoCollectionId = 'videos';
function getVideo(videoId) {
    return __awaiter(this, void 0, void 0, function* () {
        const snapshot = yield firestore.collection(videoCollectionId).doc(videoId).get();
        return snapshot.data();
    });
}
function setVideo(videoId, videoMetadata) {
    return __awaiter(this, void 0, void 0, function* () {
        return firestore.collection(videoCollectionId).doc(videoId).set(videoMetadata, { merge: true });
    });
}
function isVideoNew(videoId) {
    return __awaiter(this, void 0, void 0, function* () {
        const video = yield getVideo(videoId);
        return (video === null || video === void 0 ? void 0 : video.status) === undefined || (video === null || video === void 0 ? void 0 : video.status) === 'processing';
    });
}
