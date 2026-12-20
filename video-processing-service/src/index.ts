import express from "express";
import {Timestamp} from "firebase-admin/firestore";
import {convertVideo, deleteProcessedVideo, deleteRawVideo, downloadRawVideo, setupDirectories, uploadProcessedVideo} from "./storage"
import { isVideoNew, setVideo } from "./firestore";

setupDirectories()

const app = express();
app.use(express.json()) // middleware to handle parsing incoming JSON payloads into req.body



app.post("/process-video", async (req, res) => {
   // get the bucket name and file name from the Cloud Pub/Sub message
   let data
   try {
    const message = Buffer.from(req.body.message.data, 'base64').toString('utf8')
    data = JSON.parse(message)
    if (!data.name) {
        throw new Error("Invalid message paylod received")
    }
   } catch (error) {
    console.error(error)
    return res.status(400).send("Bad Request: missing filename.")
   }

   const inputFileName = data.name // <UID>-<DATE>.<EXTENSION>
   const outputFileName = `processed-${inputFileName}`
   const extensionSeparator = inputFileName.lastIndexOf(".")
   const videoId = inputFileName.slice(0, extensionSeparator)
   const uidSeparator = videoId.lastIndexOf("-")
   const uid = videoId.slice(0, uidSeparator)

   if (!(await isVideoNew(videoId))) {
    return res.status(200).send("Video is already processed or being processed.")
   }

   await setVideo(videoId, {
    id: videoId,
    uid,
    filename: inputFileName,
    status: 'processing',
    createdAt: Timestamp.now()
   })

   // download the raw video from cloud storage
   await downloadRawVideo(inputFileName)

   // convert the video to 360p
   try {
    await convertVideo(inputFileName, outputFileName)
   } catch (error) {
    await Promise.all([
        deleteRawVideo(inputFileName), // delete the raw video from local storage if conversion fails
        deleteProcessedVideo(outputFileName) // delete the processed video from local storage if conversion fails
    ])
    console.error(error)
    return res.status(500).send("Internal Server Error: video conversion failed.")
   }

   // upload the processed video to cloud storage
   await uploadProcessedVideo(outputFileName)
   await setVideo(videoId, {
    status: 'processed',
    filename: outputFileName
   })

   await Promise.all([
    deleteRawVideo(inputFileName), // delete the raw video from local storage after processing
    deleteProcessedVideo(outputFileName) // delete the processed video from local storage after processing
   ])
   
   res.status(200).send("Video processed successfully.")
})

const port = process.env.PORT || 3000 // if no declared port, we can just use 3000 which is default I believe for most frameworks
app.listen(port, () => {
    console.log(
        `Video processing service listening at http://localhost:${port}`);
});