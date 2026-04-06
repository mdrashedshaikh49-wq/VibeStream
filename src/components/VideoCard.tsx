import React from 'react';
import { Link } from 'react-router-dom';
import { Video } from '../types';
import { motion } from 'motion/react';

interface VideoCardProps {
  video: Video;
}

export const VideoCard: React.FC<VideoCardProps> = ({ video }) => {
  const authorId = video.authorUid || video.author?.id;
  const authorName = video.authorName || video.author?.name;
  const authorAvatar = video.authorAvatar || video.author?.avatar;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="group cursor-pointer"
    >
      <Link to={`/watch/${video.id}`}>
        <div className="relative aspect-video rounded-2xl overflow-hidden bg-muted mb-3">
          <img
            src={video.thumbnail}
            alt={video.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            referrerPolicy="no-referrer"
          />
          <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-medium px-1.5 py-0.5 rounded">
            {video.duration}
          </div>
        </div>
      </Link>
      
      <div className="flex gap-3">
        <Link to={`/profile/${authorId}`} className="flex-shrink-0">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-border">
            <img
              src={authorAvatar || `https://picsum.photos/seed/${authorId}/100/100`}
              alt={authorName}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </Link>
        <div className="flex-1 min-w-0">
          <Link to={`/watch/${video.id}`}>
            <h3 className="font-semibold text-base leading-tight line-clamp-2 group-hover:text-accent transition-colors">
              {video.title}
            </h3>
          </Link>
          <div className="mt-1 text-sm text-muted-foreground">
            <Link to={`/profile/${authorId}`} className="hover:text-foreground transition-colors">
              {authorName}
            </Link>
            <div className="flex items-center gap-1">
              <span>{video.views} views</span>
              <span className="w-1 h-1 bg-muted-foreground rounded-full"></span>
              <span>{video.createdAt?.toDate ? video.createdAt.toDate().toLocaleDateString() : video.createdAt}</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
