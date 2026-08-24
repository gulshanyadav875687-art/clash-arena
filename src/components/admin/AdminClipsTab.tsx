import React from 'react';
import { Film, CheckCircle2, XCircle, Star, Trash2, Play, Eye, Heart, MessageSquare } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const AdminClipsTab: React.FC = () => {
  const { clips, adminModerateClip, showToast } = useApp();

  return (
    <div className="space-y-4 text-left">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black uppercase text-white flex items-center gap-2">
            <Film className="w-5 h-5 text-[#FF0000]" />
            <span>Community Clips Moderation</span>
          </h2>
          <p className="text-xs text-gray-400">
            Review uploaded gameplay highlights, verify clips, feature top headshots, or remove toxic content.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono font-bold text-gray-300">
          {clips.length} Total Clips
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {clips.map((clip) => (
          <div
            key={clip.id}
            className="rounded-3xl bg-[#121212] border border-white/5 overflow-hidden flex flex-col justify-between shadow-xl"
          >
            {/* Thumbnail Header */}
            <div className="relative aspect-video bg-black overflow-hidden group">
              <img
                src={clip.thumbnailUrl}
                alt={clip.caption}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                <Play className="w-10 h-10 text-white fill-white" />
              </div>
              <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-[9px] font-black uppercase text-[#F27D26] border border-white/10">
                {clip.mode}
              </div>
              {clip.isFeatured && (
                <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#FF0000] text-black text-[9px] font-black uppercase flex items-center gap-1">
                  <Star className="w-3 h-3 fill-black" />
                  <span>Featured</span>
                </div>
              )}
            </div>

            {/* Content info */}
            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <p className="text-xs font-bold text-white line-clamp-2">{clip.caption}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[10px] font-mono text-gray-400">By: {clip.username}</span>
                  <span className="text-[10px] text-gray-500">•</span>
                  <div className="flex items-center gap-1 text-[10px] text-gray-400">
                    <Heart className="w-3 h-3 text-red-500 fill-red-500" />
                    <span>{clip.likesCount}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-gray-400">
                    <MessageSquare className="w-3 h-3 text-blue-400" />
                    <span>{clip.commentsCount}</span>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-2 border-t border-white/5 flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => adminModerateClip(clip.id, clip.isFeatured ? 'APPROVE' : 'FEATURE')}
                  className={`flex-1 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1 transition cursor-pointer ${
                    clip.isFeatured
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'bg-white/5 hover:bg-white/10 text-gray-300'
                  }`}
                >
                  <Star className="w-3 h-3" />
                  <span>{clip.isFeatured ? 'Unfeature' : 'Feature'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => adminModerateClip(clip.id, 'DELETE')}
                  className="p-1.5 rounded-full bg-red-950/40 hover:bg-red-900 text-red-400 hover:text-white transition cursor-pointer border border-red-900/40"
                  title="Delete toxic / rule-breaking clip"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
