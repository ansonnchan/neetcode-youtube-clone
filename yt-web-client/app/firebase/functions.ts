import {getFunctions, httpsCallable} from "firebase/functions";

const functions = getFunctions();

type GenerateUploadUrlResponse = {
    url: string;
    filename: string;
};

type VideoUploadResult = {
    filename: string;
    status: number;
    statusText: string;
};

const generateUploadUrl = httpsCallable<
    {fileExtension: string},
    GenerateUploadUrlResponse
>(functions, "generateUploadUrl");

export async function uploadVideo(file: File): Promise<VideoUploadResult> {
    const fileExtension = file.name.split(".").pop();
    if (!fileExtension || fileExtension === file.name) {
        throw new Error("The selected file must have an extension.");
    }

    const response = await generateUploadUrl({
        fileExtension
    });

    // upload file via signed url
    const uploadResponse = await fetch(response.data.url, {
        method: "PUT",
        body: file,
        headers: {
            "Content-Type": file.type
        }
    });

    if (!uploadResponse.ok) {
        throw new Error(
            `Storage upload failed: ${uploadResponse.status} ${uploadResponse.statusText}`
        );
    }

    return {
        filename: response.data.filename,
        status: uploadResponse.status,
        statusText: uploadResponse.statusText,
    };
}