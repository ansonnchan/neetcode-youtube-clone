import express from "express";
import ffmpeg from "fluent-ffmpeg"

const app = express();
app.use(express.json()) // middleware to handle parsing incoming JSON payloads into req.body


app.post("/process-video", (req, res) => {
    const inputFilePath = req.body.inputFilePath
    const outputFilePath = req.body.outputFilePath

    // Validate file paths
    if (!inputFilePath || !outputFilePath) {
        return res.status(400).send("Bad Request: Missing file paths.")
    }

    if (typeof inputFilePath !== "string" || typeof outputFilePath !== "string") {
        return res.status(400).send("Bad Request: Invalid file paths.")
    }

    // converting video

    // I believe ffmpeg handles file types well e.g .mp4, .mov should work
    ffmpeg(inputFilePath)
        .outputOptions("-vf", "scale=-1:360") // 360p
        .on("end", () => {
            return res.status(200).send("Video Processing finished successfully.")
        })
        .on("error", (err) => {
            console.log(`An error occured: ${err.message}$`)
            res.status(500).send(`Internal Server Error: ${err.message}`) // 500 as it's not necessarily a client error
        })
        .save(outputFilePath)

})

const port = process.env.PORT || 3000 // if no declared port, we can just use 3000 which is default I believe for most frameworks
app.listen(port, () => {
    console.log(
        `Video processing service listening at http://localhost:${port}`);
});