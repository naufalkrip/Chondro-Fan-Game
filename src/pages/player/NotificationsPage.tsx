import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, CheckCircle } from 'lucide-react';
import { GameMobileLayout } from '../../components/layout/GameMobileLayout';
import { SCREEN_ASSETS } from '../../utils/assets';
import { adventureService } from '../../services/adventureService';
import type { AppNotification } from '../../types/adventure';

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => {
    adventureService.init();
    setNotifications(adventureService.getNotifications());
  }, []);

  const handleMarkAsRead = (id: string) => {
    adventureService.markNotificationRead(id);
    setNotifications(adventureService.getNotifications());
  };

  return (
    <GameMobileLayout>
      <div className="relative w-full h-[100dvh] flex flex-col justify-between overflow-hidden">
        {/* Background Visual Asset */}
        <img
          src={SCREEN_ASSETS.notifications}
          alt="Notifikasi"
          className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
        />

        {/* Top Header */}
        <div className="relative z-10 p-4">
          <button
            onClick={() => navigate('/chapters')}
            className="w-10 h-10 rounded-full bg-amber-950/70 border-2 border-amber-400 flex items-center justify-center text-amber-200 hover:scale-110 active:scale-95 transition-transform shadow-md"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Lower interactive section over screen_27 parchment board */}
        <div className="relative z-10 px-5 pb-8 w-full flex flex-col items-center">
          <div className="w-full max-w-xs bg-amber-50/95 backdrop-blur-md p-3.5 rounded-2xl border-2 border-amber-500 shadow-2xl flex flex-col gap-2 max-h-[380px] overflow-hidden">
            <h3 className="font-display font-black text-amber-950 text-base uppercase text-center tracking-wide">
              Pemberitahuan
            </h3>

            {/* List */}
            <div className="flex flex-col gap-2 overflow-y-auto pr-1">
              {notifications.map(n => (
                <div
                  key={n.id}
                  onClick={() => handleMarkAsRead(n.id)}
                  className={`p-2.5 rounded-xl border flex items-start gap-2.5 cursor-pointer transition-all ${
                    !n.isRead
                      ? 'bg-amber-100 border-amber-500 shadow-sm'
                      : 'bg-white/80 border-amber-300/80 opacity-75'
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-amber-400 border border-amber-500 flex items-center justify-center shrink-0 text-amber-950 mt-0.5 shadow">
                    <Bell className="w-4 h-4 fill-amber-950" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black text-amber-950 truncate">
                        {n.title}
                      </h4>
                      <span className="text-[9px] font-bold text-amber-800">
                        {n.timeAgo}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-slate-700 leading-snug mt-0.5">
                      {n.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                notifications.forEach(n => adventureService.markNotificationRead(n.id));
                setNotifications(adventureService.getNotifications());
              }}
              className="text-center text-[10px] font-extrabold text-amber-900 hover:underline pt-1 flex items-center justify-center gap-1"
            >
              <CheckCircle className="w-3.5 h-3.5 text-green-600" /> Tandai Semua Dibaca
            </button>
          </div>
        </div>
      </div>
    </GameMobileLayout>
  );
};

