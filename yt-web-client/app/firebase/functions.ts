import {getFunctions, httpsCallable} from "firebase/functions";
import {Timestamp} from "firebase/firestore";
import {functions} from "./firebase";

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

const getVideosFunction = httpsCallable(functions, "getVideos");

export interface VideoMetadata {
    id?: string,
    title?: string,
    uid?: string,
    description?: string,
    filename?: string,
    status?: 'processing' | 'processed',
    thumbnailUrl?: string,
    createdAt: Timestamp
}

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

export async function getVideos() {
    const response = await getVideosFunction() 
    return response.data as VideoMetadata[];
}


