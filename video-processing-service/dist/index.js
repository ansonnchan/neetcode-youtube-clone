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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const firestore_1 = require("firebase-admin/firestore");
const storage_1 = require("./storage");
const firestore_2 = require("./firestore");
(0, storage_1.setupDirectories)();
const app = (0, express_1.default)();
app.use(express_1.default.json()); // middleware to handle parsing incoming JSON payloads into req.body
app.post("/process-video", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    // get the bucket name and file name from the Cloud Pub/Sub message
    let data;
    try {
        const message = Buffer.from(req.body.message.data, 'base64').toString('utf8');
        data = JSON.parse(message);
        if (!data.name) {
            throw new Error("Invalid message paylod received");
        }
    }
    catch (error) {
        console.error(error);
        return res.status(400).send("Bad Request: missing filename.");
    }
    const inputFileName = data.name; // <UID>-<DATE>.<EXTENSION>
    const outputFileName = `processed-${inputFileName}`;
    const extensionSeparator = inputFileName.lastIndexOf(".");
    const videoId = inputFileName.slice(0, extensionSeparator);
    const uidSeparator = videoId.lastIndexOf("-");
    const uid = videoId.slice(0, uidSeparator);
    if (!(yield (0, firestore_2.isVideoNew)(videoId))) {
        return res.status(200).send("Video is already processed or being processed.");
    }
    yield (0, firestore_2.setVideo)(videoId, {
        id: videoId,
        uid,
        filename: inputFileName,
        status: 'processing',
        createdAt: firestore_1.Timestamp.now()
    });
    // download the raw video from cloud storage
    yield (0, storage_1.downloadRawVideo)(inputFileName);
    // convert the video to 360p
    try {
        yield (0, storage_1.convertVideo)(inputFileName, outputFileName);
    }
    catch (error) {
        yield Promise.all([
            (0, storage_1.deleteRawVideo)(inputFileName), // delete the raw video from local storage if conversion fails
            (0, storage_1.deleteProcessedVideo)(outputFileName) // delete the processed video from local storage if conversion fails
        ]);
        console.error(error);
        return res.status(500).send("Internal Server Error: video conversion failed.");
    }
    // upload the processed video to cloud storage
    yield (0, storage_1.uploadProcessedVideo)(outputFileName);
    yield (0, firestore_2.setVideo)(videoId, {
        status: 'processed',
        filename: outputFileName
    });
    yield Promise.all([
        (0, storage_1.deleteRawVideo)(inputFileName), // delete the raw video from local storage after processing
        (0, storage_1.deleteProcessedVideo)(outputFileName) // delete the processed video from local storage after processing
    ]);
    res.status(200).send("Video processed successfully.");
}));
const port = process.env.PORT || 3000; // if no declared port, we can just use 3000 which is default I believe for most frameworks
app.listen(port, () => {
    console.log(`Video processing service listening at http://localhost:${port}`);
});
