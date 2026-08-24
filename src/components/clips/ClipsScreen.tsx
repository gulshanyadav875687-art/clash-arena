import React, { useState } from 'react';
import { Film, Heart, MessageSquare, Share2, Play, Upload, Sparkles, Flame, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GameClip } from '../../types';
import { BackButton } from '../common/BackButton';

export const ClipsScreen: React.FC = () => {
  const { clips, likeClip, addClip, currentUser, showToast } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [playingClipId, setPlayingClipId] = useState<string | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Upload form state
  const [clipTitle, setClipTitle] = useState('');
  const [clipCategory, setClipCategory] = useState('HEADSHOTS');
  const [clipThumbnail, setClipThumbnail] = useState('https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800');

  const categories = ['ALL', '1V1 HIGHLIGHTS', 'HEADSHOTS', 'SQUAD CLUTCHES', 'DESERT EAGLE'];

  const filteredClips = clips.filter((c) => {
    if (selectedCategory === 'ALL') return true;
    if (selectedCategory === '1V1 HIGHLIGHTS') return c.tags.includes('1v1');
    if (selectedCategory === 'HEADSHOTS') return c.tags.includes('headshot') || c.tags.includes('onetap');
    if (selectedCategory === 'SQUAD CLUTCHES') return c.tags.includes('clutch') || c.tags.includes('4v4');
    if (selectedCategory === 'DESERT EAGLE') return c.tags.includes('deserteagle');
    return true;
  });

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clipTitle.trim()) {
      showToast('Please enter a clip title', 'error');
      return;
    }

    addClip({
      title: clipTitle,
      uploaderId: currentUser.id,
      uploaderName: currentUser.username,
      uploaderAvatar: currentUser.avatarUrl,
      thumbnailUrl: clipThumbnail,
      videoUrl: 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4',
      viewsCount: 1,
      likesCount: 0,
      tags: [clipCategory.toLowerCase(), 'custom'],
    });

    setShowUploadModal(false);
    setClipTitle('');
    showToast('Gameplay clip uploaded to arena community!', 'success');
  };

  const handleShareClip = (clip: GameClip) => {
    navigator.clipboard.writeText(`Watch Free Fire clip: ${clip.title} on Clash Arena!`);
    showToast('Clip link copied to clipboard!', 'success');
  };

  return (
    <div className="space-y-4 pb-24 pt-1">
      {/* Top Navigation Bar with Back Button */}
      <div className="flex items-center justify-between">
        <BackButton label="Back" />
        <div className="text-[11px] font-black uppercase tracking-widest text-neutral-400">
          Community Highlights
        </div>
      </div>

      {/* Header (Matching Screen #7 in Reference) */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-teko text-3xl sm:text-4xl font-bold uppercase tracking-wider text-white leading-none">
            COMMUNITY <span className="text-red-500">CLIPS</span>
          </h1>
          <p className="text-xs text-neutral-400 font-sans mt-0.5">
            Verified Free Fire custom room clutches, one-taps & headshots
          </p>
        </div>

        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-teko text-base font-bold uppercase tracking-wider shadow-[0_0_12px_rgba(239,68,68,0.4)] transition cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Clip</span>
        </button>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto py-1 no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl font-teko text-base font-bold uppercase tracking-wider transition whitespace-nowrap cursor-pointer border ${
              selectedCategory === cat
                ? 'bg-red-600 text-white border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.4)]'
                : 'bg-neutral-950 text-neutral-400 border-neutral-800 hover:border-neutral-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Clips Grid List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filteredClips.map((clip) => {
          const isPlaying = playingClipId === clip.id;

          return (
            <div
              key={clip.id}
              className="rounded-3xl bg-neutral-950 border border-neutral-800/90 overflow-hidden shadow-xl hover:border-neutral-700 transition flex flex-col"
            >
              {/* Thumbnail / Video Container */}
              <div className="relative aspect-video bg-black overflow-hidden group">
                <img
                  src={clip.thumbnailUrl}
                  alt={clip.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500 opacity-85"
                />

                {/* Play Button Overlay */}
                <button
                  onClick={() => setPlayingClipId(isPlaying ? null : clip.id)}
                  className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-[0_0_20px_rgba(239,68,68,0.8)] group-hover:scale-110 active:scale-95 transition cursor-pointer"
                >
                  <Play className="w-6 h-6 fill-white ml-0.5" />
                </button>

                {/* Duration Badge */}
                {clip.duration && (
                  <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/80 text-[10px] font-mono text-white">
                    {clip.duration}
                  </span>
                )}

                {/* Tags */}
                <div className="absolute top-2 left-2 flex gap-1">
                  {clip.tags.slice(0, 2).map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded bg-black/70 border border-neutral-700 text-[10px] font-mono text-amber-400 uppercase"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Clip Info Card (Matching Screen #7: 1V1 HEADSHOT ONLY) */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-teko text-2xl font-bold uppercase tracking-wide text-white leading-tight">
                    {clip.title}
                  </h3>

                  <div className="flex items-center gap-2 mt-2">
                    <img
                      src={clip.uploaderAvatar}
                      alt={clip.uploaderName}
                      className="w-5 h-5 rounded-full object-cover"
                    />
                    <span className="text-xs text-neutral-300 font-bold">{clip.uploaderName}</span>
                    <span className="text-[10px] text-neutral-400 font-mono">• {clip.viewsCount} views</span>
                  </div>
                </div>

                {/* Action Buttons: Like, Comment, Share (Matching Screen #7) */}
                <div className="flex items-center justify-between pt-3 mt-3 border-t border-neutral-900">
                  <button
                    onClick={() => likeClip(clip.id)}
                    className="flex items-center gap-1.5 text-xs text-neutral-300 hover:text-red-500 transition cursor-pointer"
                  >
                    <Heart className="w-4 h-4 text-red-500 fill-red-500/20" />
                    <span className="font-mono font-bold">{clip.likesCount}</span>
                  </button>

                  <button
                    onClick={() => showToast('Comments section opened', 'info')}
                    className="flex items-center gap-1.5 text-xs text-neutral-300 hover:text-white transition cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4 text-neutral-400" />
                    <span className="font-mono">{clip.commentsCount || 12}</span>
                  </button>

                  <button
                    onClick={() => handleShareClip(clip)}
                    className="flex items-center gap-1.5 text-xs text-neutral-300 hover:text-white transition cursor-pointer"
                  >
                    <Share2 className="w-4 h-4 text-neutral-400" />
                    <span>Share</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-neutral-950 border border-neutral-800 rounded-3xl p-6 shadow-2xl">
            <h3 className="font-teko text-2xl font-bold uppercase tracking-wider text-white mb-3">
              UPLOAD GAMEPLAY HIGHLIGHT
            </h3>

            <form onSubmit={handleUpload} className="space-y-3.5 text-left">
              <div>
                <label className="text-xs font-bold text-neutral-300 uppercase font-mono block mb-1">
                  Clip Title
                </label>
                <input
                  type="text"
                  value={clipTitle}
                  onChange={(e) => setClipTitle(e.target.value)}
                  placeholder="e.g. 1v1 M1887 One Tap vs Rahul"
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-400 focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-300 uppercase font-mono block mb-1">
                  Category Tag
                </label>
                <select
                  value={clipCategory}
                  onChange={(e) => setClipCategory(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                >
                  <option value="HEADSHOTS">Headshots / One Tap</option>
                  <option value="1V1">1v1 Custom Duel</option>
                  <option value="CLUTCHES">1v4 Squad Clutch</option>
                  <option value="DESERTEAGLE">Desert Eagle Only</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-300 uppercase font-mono block mb-1">
                  Gameplay Thumbnail Link
                </label>
                <input
                  type="text"
                  value={clipThumbnail}
                  onChange={(e) => setClipThumbnail(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>

              <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 text-[11px] text-neutral-400">
                ⭐ Highlight videos from verified Clash Arena custom matches are featured on the community homepage.
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-neutral-900 text-neutral-300 font-teko text-lg font-bold uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-teko text-lg font-bold uppercase"
                >
                  Publish Clip
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
