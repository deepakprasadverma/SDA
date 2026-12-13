"use client";

import React from "react";
import { ExternalLink } from "lucide-react";
import { getYouTubeEmbedUrl } from "@/lib/domainVideos";

interface VideoPlayerProps {
  url: string;
  title?: string;
  poster?: string;
  onEnded?: () => void;
  className?: string;
}

export function VideoPlayer({
  url,
  title = "Course Video",
  poster,
  onEnded,
  className = "w-full aspect-video bg-black",
}: VideoPlayerProps) {
  const ytEmbed = getYouTubeEmbedUrl(url);

  if (ytEmbed) {
    return (
      <div className="space-y-2">
        <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
          <iframe
            key={ytEmbed}
            src={ytEmbed}
            title={title}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
        <div className="flex items-center justify-end px-1">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-brand-400 transition-colors"
          >
            Watch on YouTube <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <video
      key={url}
      controls
      playsInline
      preload="auto"
      poster={poster}
      onEnded={onEnded}
      className={className}
      src={url}
    />
  );
}
