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
exports.setupDirectories = setupDirectories;
exports.convertVideo = convertVideo;
exports.downloadRawVideo = downloadRawVideo;
exports.uploadProcessedVideo = uploadProcessedVideo;
exports.deleteRawVideo = deleteRawVideo;
exports.deleteProcessedVideo = deleteProcessedVideo;
const storage_1 = require("@google-cloud/storage");
const fs_1 = __importDefault(require("fs"));
const fluent_ffmpeg_1 = __importDefault(require("fluent-ffmpeg"));
const storage = new storage_1.Storage();
const rawVideoBucketName = 'chanman-raw-videos'; // where people upload videos to 
const processedVideoBucketName = 'chanman-processed-videos'; // where we upload videos to after processing
const localRawVideoPath = "./raw-videos";
const localProcessedVideoPath = './processed-videos';
//creates local directories for raw and processed videos
function setupDirectories() {
    ensureDirectoryExists(localRawVideoPath);
    ensureDirectoryExists(localProcessedVideoPath);
}
/**
 * @param rawVideoName - name of the file to convert from {@link localRawVideoPath}.
 * @param processedVideoName - name of the file to convert to {@link localProcessedVideoPath}
 * @returns a promise that resolves when the video has been converted
 */
function convertVideo(rawVideoName, processedVideoName) {
    return new Promise((resolve, reject) => {
        // I believe ffmpeg handles file types well e.g .mp4, .mov should work
        (0, fluent_ffmpeg_1.default)(`${localRawVideoPath}/${rawVideoName}`)
            .outputOptions("-vf", "scale=-1:360") // 360p
            .on("end", () => {
            console.log("Video Processing finished successfully.");
            resolve();
        })
            .on("error", (err) => {
            console.log(`An error occured: ${err.message}$`);
            reject(err);
        })
            .save(`${localProcessedVideoPath}/${processedVideoName}`);
    });
}
/**
 * @param fileName - The name of the file to download from the
 * {@link rawVideoBucketName} bucket into the {@link localRawVideoPath} folder
 * @returns a promise that resolves when the file has been donwloaded
 */
function downloadRawVideo(fileName) {
    return __awaiter(this, void 0, void 0, function* () {
        yield storage.bucket(rawVideoBucketName)
            .file(fileName)
            .download({ destination: `${localRawVideoPath}/${fileName}` });
        console.log(`gs://${rawVideoBucketName}/${fileName} downloaded to ${localRawVideoPath}/${fileName}.`);
    });
}
/**
 * @param fileName - the name of the file to upload from the
 * {@link localProcessedVideoPath} folder into the the {@link processedVideoBucketName}.
 * @returns a promise that resolves when the file has been updated
 */
function uploadProcessedVideo(fileName) {
    return __awaiter(this, void 0, void 0, function* () {
        const bucket = storage.bucket(processedVideoBucketName);
        yield bucket.upload(`${localProcessedVideoPath}/${fileName}`, {
            destination: fileName
        });
        console.log(`gs://${processedVideoBucketName}/${fileName} uploaded from ${localProcessedVideoPath}/${fileName}.`);
        yield bucket.file(fileName).makePublic(); // make the file public so that it can be accessed by anyone
    });
}
/**
 * @param fileName - the name of the file to delete from the {@link localRawVideoPath} folder
 * @returns a promise that resolves when the file has been deleted
 */
function deleteRawVideo(fileName) {
    return deleteFile(`${localRawVideoPath}/${fileName}`);
}
/**
 * @param fileName - the name of the file to delete from the {@link localProcessedVideoPath} folder
 * @returns a promise that resolves when the file has been deleted
 */
function deleteProcessedVideo(fileName) {
    return deleteFile(`${localProcessedVideoPath}/${fileName}`);
}
/**
 * @param filePath - the path of the file to delete
 * @returns a promise that resolves when the file has been deleted
 */
function deleteFile(filePath) {
    return new Promise((resolve, reject) => {
        if (fs_1.default.existsSync(filePath)) {
            fs_1.default.unlink(filePath, (err) => {
                if (err) {
                    console.error(`Failed to delete file at ${filePath}`, err);
                    reject(err);
                }
                else {
                    console.log(`File deleted successfully at ${filePath}.`);
                    resolve();
                }
            });
        }
        else {
            console.log(`File not found at ${filePath}, skipping the delete.`);
            resolve();
        }
    });
}
/**
 * Ensures a directory even exists, creating it if necessary.
 * @param dirPath - The path of the directory to ensure exists.
 */
function ensureDirectoryExists(dirPath) {
    if (!fs_1.default.existsSync(dirPath)) {
        fs_1.default.mkdirSync(dirPath, { recursive: true });
        console.log(`Directory created at ${dirPath}.`);
    }
    else {
        console.log(`Directory already exists at ${dirPath}.`);
    }
}
