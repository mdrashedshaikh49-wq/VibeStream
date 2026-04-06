import React, { useState } from 'react';
import { User, Lock, Eye, Bell, Moon, Sun, ChevronRight, Camera, Shield, Globe, MessageSquare, Mail } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

const SettingSection = ({ title, children, icon: Icon }: { title: string, children: React.ReactNode, icon: any }) => (
  <div className="bg-muted/30 border border-border rounded-3xl overflow-hidden">
    <div className="px-6 py-4 border-b border-border bg-muted/50 flex items-center gap-3">
      <Icon size={18} className="text-accent" />
      <h2 className="font-bold text-sm uppercase tracking-widest">{title}</h2>
    </div>
    <div className="p-6 space-y-6">
      {children}
    </div>
  </div>
);

const SettingItem = ({ label, description, children }: { label: string, description?: string, children: React.ReactNode }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div className="space-y-1">
      <p className="font-bold">{label}</p>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
    </div>
    <div className="flex-shrink-0">
      {children}
    </div>
  </div>
);

const Toggle = ({ enabled, onChange }: { enabled: boolean, onChange: () => void }) => (
  <button
    onClick={onChange}
    className={cn(
      "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background",
      enabled ? "bg-accent" : "bg-muted-foreground/30"
    )}
  >
    <span
      className={cn(
        "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
        enabled ? "translate-x-6" : "translate-x-1"
      )}
    />
  </button>
);

export const Settings = () => {
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    mentions: true,
    newVideos: false
  });

  const [privacy, setPrivacy] = useState({
    publicProfile: true,
    showLikes: false,
    allowComments: true
  });

  const [theme, setTheme] = useState('dark');

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground text-sm font-medium mt-1">
          Manage your account vibes and preferences
        </p>
      </div>

      {/* Profile Info */}
      <SettingSection title="Profile Information" icon={User}>
        <div className="flex flex-col sm:flex-row items-center gap-8">
          <div className="relative group">
            <img 
              src="https://picsum.photos/seed/user/200/200" 
              alt="Profile" 
              className="w-24 h-24 rounded-full border-4 border-muted object-cover"
              referrerPolicy="no-referrer"
            />
            <button className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera size={24} className="text-white" />
            </button>
          </div>
          <div className="flex-1 space-y-4 w-full">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-muted-foreground uppercase">Display Name</label>
                <input 
                  type="text" 
                  defaultValue="Alex Design"
                  className="w-full bg-muted border border-border rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-accent/50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-muted-foreground uppercase">Email Address</label>
                <div className="relative">
                  <input 
                    type="email" 
                    defaultValue="alex@vibestream.com"
                    className="w-full bg-muted border border-border rounded-xl px-4 py-2.5 pl-10 focus:outline-none focus:ring-2 focus:ring-accent/50"
                  />
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                </div>
              </div>
            </div>
            <button className="bg-accent text-white px-6 py-2.5 rounded-xl font-bold hover:bg-accent/90 transition-colors">
              Save Changes
            </button>
          </div>
        </div>
      </SettingSection>

      {/* Security */}
      <SettingSection title="Security" icon={Lock}>
        <SettingItem 
          label="Change Password" 
          description="Update your password to keep your account secure"
        >
          <button className="flex items-center gap-2 px-4 py-2 bg-muted hover:bg-border rounded-xl text-sm font-bold transition-all border border-border">
            Update Password
            <ChevronRight size={16} />
          </button>
        </SettingItem>
        <SettingItem 
          label="Two-Factor Authentication" 
          description="Add an extra layer of security to your account"
        >
          <button className="text-accent font-bold text-sm hover:underline">Enable 2FA</button>
        </SettingItem>
      </SettingSection>

      {/* Privacy */}
      <SettingSection title="Privacy" icon={Shield}>
        <SettingItem 
          label="Public Profile" 
          description="Allow anyone to see your profile and uploads"
        >
          <Toggle 
            enabled={privacy.publicProfile} 
            onChange={() => setPrivacy(prev => ({ ...prev, publicProfile: !prev.publicProfile }))} 
          />
        </SettingItem>
        <SettingItem 
          label="Show Liked Videos" 
          description="Make your liked videos visible to others"
        >
          <Toggle 
            enabled={privacy.showLikes} 
            onChange={() => setPrivacy(prev => ({ ...prev, showLikes: !prev.showLikes }))} 
          />
        </SettingItem>
        <SettingItem 
          label="Allow Comments" 
          description="Let others comment on your vibes"
        >
          <Toggle 
            enabled={privacy.allowComments} 
            onChange={() => setPrivacy(prev => ({ ...prev, allowComments: !prev.allowComments }))} 
          />
        </SettingItem>
      </SettingSection>

      {/* Notifications */}
      <SettingSection title="Notifications" icon={Bell}>
        <div className="space-y-6">
          <SettingItem label="Email Notifications">
            <Toggle 
              enabled={notifications.email} 
              onChange={() => setNotifications(prev => ({ ...prev, email: !prev.email }))} 
            />
          </SettingItem>
          <SettingItem label="Push Notifications">
            <Toggle 
              enabled={notifications.push} 
              onChange={() => setNotifications(prev => ({ ...prev, push: !prev.push }))} 
            />
          </SettingItem>
          <SettingItem label="New Mentions">
            <Toggle 
              enabled={notifications.mentions} 
              onChange={() => setNotifications(prev => ({ ...prev, mentions: !prev.mentions }))} 
            />
          </SettingItem>
        </div>
      </SettingSection>

      {/* Appearance */}
      <SettingSection title="Appearance" icon={Moon}>
        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => setTheme('light')}
            className={cn(
              "flex flex-col items-center gap-3 p-6 rounded-3xl border transition-all",
              theme === 'light' ? "bg-accent/10 border-accent text-accent" : "bg-muted border-border text-muted-foreground hover:border-muted-foreground"
            )}
          >
            <Sun size={32} />
            <span className="font-bold">Light Mode</span>
          </button>
          <button 
            onClick={() => setTheme('dark')}
            className={cn(
              "flex flex-col items-center gap-3 p-6 rounded-3xl border transition-all",
              theme === 'dark' ? "bg-accent/10 border-accent text-accent" : "bg-muted border-border text-muted-foreground hover:border-muted-foreground"
            )}
          >
            <Moon size={32} />
            <span className="font-bold">Dark Mode</span>
          </button>
        </div>
      </SettingSection>

      <div className="pt-8 border-t border-border flex justify-between items-center">
        <button className="text-red-500 font-bold hover:underline">Delete Account</button>
        <div className="flex gap-4">
          <button className="px-6 py-2.5 rounded-xl font-bold hover:bg-muted transition-colors">Cancel</button>
          <button className="bg-accent text-white px-8 py-2.5 rounded-xl font-bold hover:bg-accent/90 transition-colors shadow-lg shadow-accent/20">
            Save All Settings
          </button>
        </div>
      </div>
    </div>
  );
};
