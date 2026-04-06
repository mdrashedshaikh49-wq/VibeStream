import React, { useState } from 'react';
import { MOCK_NOTIFICATIONS, Notification } from '../types';
import { ThumbsUp, MessageSquare, UserPlus, Upload, CheckCircle2, MoreVertical, BellOff } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export const Notifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
  const [activeFilter, setActiveFilter] = useState('All');

  const filters = ['All', 'Comments', 'Likes', 'New Uploads'];

  const getIcon = (type: string) => {
    switch (type) {
      case 'like': return <ThumbsUp size={16} className="text-pink-500" />;
      case 'comment': return <MessageSquare size={16} className="text-blue-500" />;
      case 'subscription': return <UserPlus size={16} className="text-green-500" />;
      case 'upload': return <Upload size={16} className="text-accent" />;
      default: return null;
    }
  };

  const filteredNotifications = notifications.filter(n => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Comments') return n.type === 'comment';
    if (activeFilter === 'Likes') return n.type === 'like';
    if (activeFilter === 'New Uploads') return n.type === 'upload';
    return true;
  });

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground text-sm font-medium mt-1">
            Stay updated with your community vibes
          </p>
        </div>
        
        <button 
          onClick={markAllRead}
          className="flex items-center gap-2 px-4 py-2 bg-muted hover:bg-border rounded-full text-sm font-bold transition-all border border-border"
        >
          <CheckCircle2 size={16} />
          <span>Mark all as read</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setActiveFilter(f)}
            className={cn(
              "px-5 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap border",
              activeFilter === f 
                ? "bg-accent border-accent text-white" 
                : "bg-muted border-border text-muted-foreground hover:border-muted-foreground"
            )}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((notification) => (
              <motion.div
                key={notification.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={cn(
                  "group relative flex items-start gap-4 p-4 rounded-2xl border transition-all hover:bg-muted/50",
                  notification.isRead ? "bg-background border-border/50" : "bg-accent/5 border-accent/20"
                )}
              >
                {!notification.isRead && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-accent rounded-r-full" />
                )}
                
                <div className="relative flex-shrink-0">
                  <img 
                    src={notification.user.avatar} 
                    alt={notification.user.name}
                    className="w-12 h-12 rounded-full border border-border object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-muted border-2 border-background rounded-full flex items-center justify-center shadow-sm">
                    {getIcon(notification.type)}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium leading-relaxed">
                      <span className="font-bold text-foreground">{notification.user.name}</span>{' '}
                      <span className="text-muted-foreground">{notification.content}</span>
                    </p>
                    <button 
                      onClick={() => deleteNotification(notification.id)}
                      className="p-1.5 hover:bg-muted rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <MoreVertical size={16} className="text-muted-foreground" />
                    </button>
                  </div>
                  <p className="text-xs font-bold text-muted-foreground mt-1">{notification.time}</p>
                </div>

                {notification.videoThumbnail && (
                  <div className="flex-shrink-0 hidden sm:block">
                    <img 
                      src={notification.videoThumbnail} 
                      alt="Video thumbnail"
                      className="w-20 h-12 rounded-lg object-cover border border-border"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
              </motion.div>
            ))
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-6">
                <BellOff size={32} className="text-muted-foreground" />
              </div>
              <h2 className="text-2xl font-bold mb-2">No notifications yet</h2>
              <p className="text-muted-foreground">We'll let you know when something exciting happens!</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
