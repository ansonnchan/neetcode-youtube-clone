import { Storage } from '@google-cloud/storage'
import fs from 'fs'
import ffmpeg from 'fluent-ffmpeg'

const storage = new Storage()

const rawVideoBucketName = 'chanman-raw-videos'; // where people upload videos to 
const processedVideoBucketName = 'chanman-processed-videos' // where we upload videos to after processing

const localRawVideoPath = "./raw-videos"
const localProcessedVideoPath = './processed-videos'

//creates local directories for raw and processed videos
export function setupDirectories() {
    ensureDirectoryExists(localRawVideoPath)
    ensureDirectoryExists(localProcessedVideoPath)
}

/**
 * @param rawVideoName - name of the file to convert from {@link localRawVideoPath}.
 * @param processedVideoName - name of the file to convert to {@link localProcessedVideoPath}
 * @returns a promise that resolves when the video has been converted
 */
export function convertVideo(rawVideoName: string, processedVideoName: string) {
    return new Promise<void>((resolve, reject) => {
    // I believe ffmpeg handles file types well e.g .mp4, .mov should work
        ffmpeg(`${localRawVideoPath}/${rawVideoName}`)
            .outputOptions("-vf", "scale=-1:360") // 360p
            .on("end", () => {
                console.log("Video Processing finished successfully.")
                resolve()
            })
            .on("error", (err) => {
                console.log(`An error occured: ${err.message}$`)
                reject(err)
            })
            .save(`${localProcessedVideoPath}/${processedVideoName}`)
    })

}

/**
 * @param fileName - The name of the file to download from the 
 * {@link rawVideoBucketName} bucket into the {@link localRawVideoPath} folder
 * @returns a promise that resolves when the file has been donwloaded
 */
export async function downloadRawVideo(fileName: string) {
    await storage.bucket(rawVideoBucketName)
        .file(fileName)
        .download({ destination: `${localRawVideoPath}/${fileName}`})

    console.log(`gs://${rawVideoBucketName}/${fileName} downloaded to ${localRawVideoPath}/${fileName}.`)
}

/**
 * @param fileName - the name of the file to upload from the 
 * {@link localProcessedVideoPath} folder into the the {@link processedVideoBucketName}.
 * @returns a promise that resolves when the file has been updated
 */
export async function uploadProcessedVideo(fileName: string) {
    const bucket = storage.bucket(processedVideoBucketName)
    
    await bucket.upload(`${localProcessedVideoPath}/${fileName}`, {
        destination: fileName
    })
    
    console.log(`gs://${processedVideoBucketName}/${fileName} uploaded from ${localProcessedVideoPath}/${fileName}.`)
    await bucket.file(fileName).makePublic() // make the file public so that it can be accessed by anyone
}

/**
 * @param fileName - the name of the file to delete from the {@link localRawVideoPath} folder
 * @returns a promise that resolves when the file has been deleted
 */
export function deleteRawVideo(fileName: string): Promise<void> {
    return deleteFile(`${localRawVideoPath}/${fileName}`)
}

/**
 * @param fileName - the name of the file to delete from the {@link localProcessedVideoPath} folder
 * @returns a promise that resolves when the file has been deleted
 */
export function deleteProcessedVideo(fileName: string): Promise<void> {
    return deleteFile(`${localProcessedVideoPath}/${fileName}`)
}

/**
 * @param filePath - the path of the file to delete
 * @returns a promise that resolves when the file has been deleted
 */
function deleteFile(filePath: string): Promise<void> {
    return new Promise<void>((resolve, reject) => {
    if (fs.existsSync(filePath)) {
        fs.unlink(filePath, (err) => {
            if (err) {
                console.error(`Failed to delete file at ${filePath}`, err)
                reject(err)
            } else {
                console.log(`File deleted successfully at ${filePath}.`)
                resolve()
            }
        })
    } else {
        console.log(`File not found at ${filePath}, skipping the delete.`)
        resolve()
    }
})
}


/**
 * Ensures a directory even exists, creating it if necessary.
 * @param dirPath - The path of the directory to ensure exists.
 */
function ensureDirectoryExists(dirPath: string): void {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true })
        console.log(`Directory created at ${dirPath}.`)
    } else {
        console.log(`Directory already exists at ${dirPath}.`)
    }
}