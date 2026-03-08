import Link from "next/link";
import { deleteVideo, listVideos } from "@/app/actions";
import { ArrowLeft, Trash2 } from "lucide-react";
import VideoThumbnail from "@/components/VideoThumbnail";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const videos = await listVideos();

  return (
    <main className="min-h-screen bg-slate-950 p-6 md:p-12 text-slate-200">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">My Recordings</h1>
          <Link
            href="/"
            className="flex items-center gap-2 text-blue-400 hover:text-white transition text-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Recorder
          </Link>
        </div>

        {videos.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            <p className="text-lg mb-4">No recordings yet.</p>
            <Link href="/" className="text-blue-400 hover:text-blue-300">
              Create your first recording →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((video) => (
              <div
                key={video.id}
                className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden hover:border-slate-700 transition group"
              >
                <Link
                  href={`/video/${video.playback_ids?.[0]?.id}`}
                  className="block relative aspect-video bg-black"
                >
                  {video.status === "ready" && video.playback_ids?.[0] ? (
                    <VideoThumbnail playbackId={video.playback_ids[0].id} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-500 text-xs">
                      Processing...
                    </div>
                  )}
                </Link>

                <div className="p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm text-slate-300">
                      {new Date(
                        Number(video.created_at) * 1000,
                      ).toLocaleDateString()}
                    </p>

                    <button
                      onClick={deleteVideo.bind(null, video.id)}
                      type="submit"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-red-500/10 text-red-300 border border-red-500/30 hover:bg-red-500/20 hover:text-red-200 transition text-xs"
                      aria-label="Delete video"
                      title="Delete video"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
