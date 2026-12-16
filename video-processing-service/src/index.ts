import express from "express";
import ffmpeg from "fluent-ffmpeg"

const app = express();
const port = 3000; 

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

    // Process video...
})

app.listen(port, () => {
    console.log(
        `Video processing service listening at http://localhost:${port}`);
});