import express from "express";

const app = express();
const port = 3000; 

// get endpoint
app.get("/", (req,res) => {
    res.send("Hello World!")
});

// listen endpoint
app.listen(port, () => {
    console.log(
        `Video processing service listening at http://localhost:${port}`);
});