// "use client";

// import { useState, useRef } from "react";
// import { useRouter } from "next/navigation";
// import { createUploadUrl, getAssetIdFromUpload } from "../app/actions";
// import { Loader2, StopCircle, Monitor, Video } from "lucide-react";

// export default function ScreenRecorder() {
//   const [isRecording, setIsRecording] = useState(false);
//   const [isUploading, setIsUploading] = useState(false);
//   const [mediaBlob, setMediaBlob] = useState<Blob | null>(null);

//   const mediaRecorderRef = useRef<MediaRecorder | null>(null);
//   const chunksRef = useRef<Blob[]>([]);
//   const screenStreamRef = useRef<MediaStream | null>(null);
//   const micStreamRef = useRef<MediaStream | null>(null);
//   const liveVideoRef = useRef<HTMLVideoElement | null>(null);

//   const router = useRouter();

//   const startRecording = async () => {
//     try {
//       //Step 1: Capture the screen
//       const screenStream = await navigator.mediaDevices.getDisplayMedia({
//         video: true,
//         audio: false,
//       });

//       // Step 2: Capture the microphone audio (with fallback if no microphone available)
//       let micStream: MediaStream | null = null;
//       try {
//         micStream = await navigator.mediaDevices.getUserMedia({
//           audio: {
//             echoCancellation: { ideal: true },
//             noiseSuppression: { ideal: true },
//           },
//           video: false,
//         });
//       } catch (micError) {
//         console.warn("Microphone not available, recording screen audio only", micError);
//         // Continue without microphone - screen share may have audio
//       }

//       // Step 3: Store references for cleanup
//       screenStreamRef.current = screenStream;
//       micStreamRef.current = micStream;

//       // Step 4: Merge the streams
//       const combinedStream = new MediaStream([
//         ...screenStream.getVideoTracks(),
//         ...(micStream?.getAudioTracks() || screenStream.getAudioTracks()),
//       ]);

//       // Step 5: Show Live review
//       if (liveVideoRef.current) {
//         liveVideoRef.current.srcObject = combinedStream;
//       }

//       // Step 6: Set up teh recorder
//       const mediaRecorder = new MediaRecorder(combinedStream, {
//         mimeType: "video/webm; codecs=vp8",
//       });

//       mediaRecorderRef.current = mediaRecorder;
//       chunksRef.current = [];

//       // Step 7: Collect chunks as they're recorded
//       mediaRecorder.ondataavailable = (event) => {
//         if (event.data.size > 0) chunksRef.current.push(event.data);
//       };

//       //Step 8: Handle recording completion
//       mediaRecorder.onstop = () => {
//         const completeBlob = new Blob(chunksRef.current, {
//           type: "video/webm",
//         });
//         setMediaBlob(completeBlob);

//         if (liveVideoRef.current) {
//           liveVideoRef.current.srcObject = null;
//         }

//         // Critical: Stop all tracks
//         screenStreamRef.current
//           ?.getTracks()
//           .forEach((t: MediaStreamTrack) => t.stop());
//         micStreamRef.current
//           ?.getTracks()
//           .forEach((t: MediaStreamTrack) => t.stop());
//       };

//       // Step 9: Start recording
//       mediaRecorder.start();
//       setIsRecording(true);

//       // Step 10: Handle native "Stop sharing" button
//       screenStream.getVideoTracks()[0].onended = stopRecording;
//     } catch (e) {
//       console.error("Error starting recording:", e);
//     }
//   };

//   const stopRecording = () => {
//     if (mediaRecorderRef.current && isRecording) {
//       mediaRecorderRef.current.stop();
//       setIsRecording(false);
//     }
//   };

//   const handleUpload = async () => {
//     if (!mediaBlob) return;

//     setIsUploading(true);

//     try {
//       // Step 1: Get a signed upload URL from our server
//       const uploadConfig = await createUploadUrl();

//       // Step 2: Upload directly to Mux (not through our server!)
//       await fetch(uploadConfig.url, {
//         method: "PUT",
//         body: mediaBlob,
//       });

//       // Step 3; Poll until processing completes
//       while (true) {
//         const result = await getAssetIdFromUpload(uploadConfig.id);
//         if (result.playbackId) {
//           router.push(`/video/${result.playbackId}`);
//           break;
//         }
//         await new Promise((r) => setTimeout(r, 1000));
//       }
//     } catch (e) {
//       console.error("Upload failed", e);
//       setIsUploading(false);
//     }
//   };

//   return (
//     <div className="flex flex-col items-center gap-6 p-8 bg-slate-900 rounded-xl border border-slate-700 w-full max-w-md shadow-2xl">
//       <h2 className="text-2xl font-bold text-white">
//         {isRecording ? "Recording..." : "New Recording"}
//       </h2>

//       {/* Preview Area */}
//       <div className="w-full aspect-video bg-black rounded-lg border border-slate-800 flex items-center justify-center relative overflow-hidden">
//         {/* Live Preview (while recording) */}
//         <video
//           ref={liveVideoRef}
//           autoPlay
//           playsInline
//           muted
//           className={`w-full h-full object-cover ${isRecording ? "block" : "hidden"}`}
//         />

//         {/* Recording Ready State */}
//         {!isRecording && mediaBlob && (
//           <div className="text-emerald-400 flex flex-col items-center">
//             <Video className="w-12 h-12 mb-2" />
//             <span>Recording Ready</span>
//           </div>
//         )}

//         {/* Idle State */}
//         {!isRecording && !mediaBlob && (
//           <div className="text-slate-600 flex flex-col items-center">
//             <Monitor className="w-12 h-12 mb-2 opacity-50" />
//             <span>Preview Area</span>
//           </div>
//         )}

//         {/* Recording Indicator */}
//         {isRecording && (
//           <div className="absolute top-4 right-4 animate-pulse">
//             <div className="w-3 h-3 bg-red-500 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.6)]" />
//           </div>
//         )}
//       </div>

//       {/* Controls */}
//       <div className="flex w-full gap-4">
//         {!isRecording && !mediaBlob && (
//           <button
//             onClick={startRecording}
//             className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
//           >
//             Start Recording
//           </button>
//         )}

//         {isRecording && (
//           <button
//             onClick={stopRecording}
//             className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium flex justify-center items-center gap-2"
//           >
//             <StopCircle className="w-5 h-5" /> Stop Recording
//           </button>
//         )}

//         {mediaBlob && (
//           <button
//             onClick={handleUpload}
//             disabled={isUploading}
//             className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium flex justify-center items-center gap-2 disabled:opacity-50"
//           >
//             {isUploading ? (
//               <Loader2 className="animate-spin w-5 h-5" />
//             ) : (
//               "Upload & Share"
//             )}
//           </button>
//         )}
//       </div>
//     </div>
//   );
// }



"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { createUploadUrl, getAssetIdFromUpload } from "../app/actions";
import { Loader2, StopCircle, Monitor, Video } from "lucide-react";

/**
 * Transcript lifecycle states
 * - idle: nothing happening
 * - processing: upload done, waiting for transcript
 * - empty: no speech detected
 * - ready: transcript available
 */
type TranscriptState = "idle" | "processing" | "empty" | "ready";

export default function ScreenRecorder() {
  /** UI state */
  const [isRecording, setIsRecording] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [mediaBlob, setMediaBlob] = useState<Blob | null>(null);
  const [transcriptState, setTranscriptState] =
    useState<TranscriptState>("idle");

  /** Refs used to persist objects across renders */
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const liveVideoRef = useRef<HTMLVideoElement | null>(null);

  const router = useRouter();

  /**
   * Detects the best supported MIME type for the current browser.
   * This prevents MediaRecorder initialization errors across Safari/Chrome/Firefox.
   */
  const getSupportedMimeType = () => {
    const types = [
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm",
      "video/mp4", // Safari fallback
    ];

    return types.find((type) => MediaRecorder.isTypeSupported(type));
  };

  /**
   * Starts screen + optional microphone recording.
   * Merges both streams into a single MediaStream.
   */
  const startRecording = async () => {
    try {
      // Step 1: Capture screen (video + optional system audio)
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true, // Allow system audio if supported
      });

      // Step 2: Attempt to capture microphone
      // If user denies mic permission, we continue with screen-only recording
      let micStream: MediaStream | null = null;

      try {
        micStream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: false,
        });
      } catch {
        console.warn("Microphone not available or permission denied.");
      }

      // Store streams for cleanup later
      screenStreamRef.current = screenStream;
      micStreamRef.current = micStream;

      /**
       * Step 3: Merge streams
       * Priority:
       * - Use mic audio if available
       * - Else fallback to screen audio
       */
      const combinedStream = new MediaStream([
        ...screenStream.getVideoTracks(),
        ...(micStream?.getAudioTracks() || screenStream.getAudioTracks()),
      ]);

      // Show live preview while recording
      if (liveVideoRef.current) {
        liveVideoRef.current.srcObject = combinedStream;
      }

      // Step 4: Initialize MediaRecorder safely
      const mimeType = getSupportedMimeType();
      const mediaRecorder = mimeType
        ? new MediaRecorder(combinedStream, { mimeType })
        : new MediaRecorder(combinedStream);

      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      // Collect video chunks as they stream in
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      /**
       * When recording stops:
       * - Create final Blob
       * - Cleanup streams
       * - Reset UI
       */
      mediaRecorder.onstop = () => {
        const finalBlob = new Blob(chunksRef.current, {
          type: mediaRecorder.mimeType,
        });

        setMediaBlob(finalBlob);

        // Remove live preview
        if (liveVideoRef.current) {
          liveVideoRef.current.srcObject = null;
        }

        // Important: Stop all active tracks to release system resources
        screenStreamRef.current?.getTracks().forEach((t) => t.stop());
        micStreamRef.current?.getTracks().forEach((t) => t.stop());

        setIsRecording(false);
      };

      mediaRecorder.start();
      setIsRecording(true);

      // Handle user clicking native "Stop sharing"
      screenStream.getVideoTracks()[0].onended = stopRecording;
    } catch (error) {
      console.error("Recording initialization failed:", error);
    }
  };

  /**
   * Stops recording manually.
   */
  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
  };

  /**
   * Upload flow:
   * 1. Request signed URL from backend
   * 2. Upload directly to Mux
   * 3. Poll until asset is ready
   * 4. Redirect to video page
   */
  const handleUpload = async () => {
    if (!mediaBlob) return;

    setIsUploading(true);
    setTranscriptState("processing");

    try {
      const uploadConfig = await createUploadUrl();

      // Direct upload to Mux
      await fetch(uploadConfig.url, {
        method: "PUT",
        body: mediaBlob,
      });

      /**
       * Polling for asset readiness.
       * We limit retries to avoid infinite loop.
       */
      let attempts = 0;
      const maxAttempts = 60;

      while (attempts < maxAttempts) {
        const result = await getAssetIdFromUpload(uploadConfig.id);

        if (result.playbackId) {
          /**
           * If no audio tracks were present,
           * transcript will logically be empty.
           */
          const hasAudio =
            screenStreamRef.current?.getAudioTracks().length ||
            micStreamRef.current?.getAudioTracks().length;

          if (!hasAudio) {
            setTranscriptState("empty");
          }

          router.push(`/video/${result.playbackId}`);
          return;
        }

        await new Promise((r) => setTimeout(r, 2000));
        attempts++;
      }

      throw new Error("Mux processing timeout.");
    } catch (error) {
      console.error("Upload failed:", error);
      setTranscriptState("idle");
      setIsUploading(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 p-8 bg-slate-900 rounded-xl border border-slate-700 w-full max-w-md shadow-2xl">
      <h2 className="text-2xl font-bold text-white">
        {isRecording ? "Recording..." : "New Recording"}
      </h2>

      {/* Preview Container */}
      <div className="w-full aspect-video bg-black rounded-lg border border-slate-800 flex items-center justify-center relative overflow-hidden">
        {/* Live Preview */}
        <video
          ref={liveVideoRef}
          autoPlay
          playsInline
          muted
          className={`w-full h-full object-cover ${
            isRecording ? "block" : "hidden"
          }`}
        />

        {/* Recording Ready State */}
        {!isRecording && mediaBlob && (
          <div className="text-emerald-400 flex flex-col items-center">
            <Video className="w-12 h-12 mb-2" />
            <span>Recording Ready</span>
          </div>
        )}

        {/* Idle State */}
        {!isRecording && !mediaBlob && (
          <div className="text-slate-600 flex flex-col items-center">
            <Monitor className="w-12 h-12 mb-2 opacity-50" />
            <span>Preview Area</span>
          </div>
        )}

        {/* Recording Indicator */}
        {isRecording && (
          <div className="absolute top-4 right-4 animate-pulse">
            <div className="w-3 h-3 bg-red-500 rounded-full" />
          </div>
        )}
      </div>

      {/* Empty transcript indicator */}
      {transcriptState === "empty" && (
        <p className="text-yellow-400 text-sm">
          Nothing captured so far
        </p>
      )}

      {/* Controls */}
      <div className="flex w-full gap-4">
        {!isRecording && !mediaBlob && (
          <button
            onClick={startRecording}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
          >
            Start Recording
          </button>
        )}

        {isRecording && (
          <button
            onClick={stopRecording}
            className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg flex justify-center items-center gap-2"
          >
            <StopCircle className="w-5 h-5" />
            Stop Recording
          </button>
        )}

        {mediaBlob && (
          <button
            onClick={handleUpload}
            disabled={isUploading}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg flex justify-center items-center gap-2 disabled:opacity-50"
          >
            {isUploading ? (
              <Loader2 className="animate-spin w-5 h-5" />
            ) : (
              "Upload & Share"
            )}
          </button>
        )}
      </div>
    </div>
  );
}