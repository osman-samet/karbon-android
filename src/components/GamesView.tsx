import React, { useEffect, useState } from 'react';
import {
  Clock,
  Gamepad2,
  Pause,
  Pencil,
  Play,
  Plus,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import type { GameStatus, KarbonGame } from '../types/karbon';
import { formatPlaytime, generateId } from '../utils/formatters';

interface GamesViewProps {
  games: KarbonGame[];
  openCreateSignal?: number;
  onSaveGame: (game: KarbonGame) => void;
  onDeleteGame: (gameId: string) => void;
}

const DEFAULT_CATEGORIES = ['RPG', 'Aksiyon', 'Strateji', 'Bağımsız', 'Spor', 'Yarış', 'Bulmaca'];

export const GamesView: React.FC<GamesViewProps> = ({
  games,
  openCreateSignal,
  onSaveGame,
  onDeleteGame,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | GameStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<KarbonGame | null>(null);

  // Live session timer
  const [activeTimerGameId, setActiveTimerGameId] = useState<string | null>(null);
  const [timerStartedAt, setTimerStartedAt] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Form fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('RPG');
  const [customCategory, setCustomCategory] = useState('');
  const [status, setStatus] = useState<GameStatus>('playing');
  const [hours, setHours] = useState('0');
  const [minutes, setMinutes] = useState('0');
  const [platform, setPlatform] = useState('PC');

  useEffect(() => {
    if (!activeTimerGameId || !timerStartedAt) return;
    const interval = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - timerStartedAt) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [activeTimerGameId, timerStartedAt]);

  const openNewModal = () => {
    setEditingGame(null);
    setTitle('');
    setCategory('RPG');
    setCustomCategory('');
    setStatus('playing');
    setHours('0');
    setMinutes('0');
    setPlatform('PC');
    setModalOpen(true);
  };

  useEffect(() => {
    if (openCreateSignal && openCreateSignal > 0) {
      openNewModal();
    }
  }, [openCreateSignal]);

  const openEditModal = (game: KarbonGame) => {
    setEditingGame(game);
    setTitle(game.title);
    if (DEFAULT_CATEGORIES.includes(game.category)) {
      setCategory(game.category);
      setCustomCategory('');
    } else {
      setCategory('__custom');
      setCustomCategory(game.category);
    }
    setStatus(game.status);
    setHours(String(Math.floor(game.playtimeMinutes / 60)));
    setMinutes(String(game.playtimeMinutes % 60));
    setPlatform(game.platform || 'PC');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const finalCategory =
      category === '__custom' ? customCategory.trim() || 'Diğer' : category;
    const totalMins = Math.max(0, (Number(hours) || 0) * 60 + (Number(minutes) || 0));
    const now = Date.now();

    onSaveGame({
      id: editingGame ? editingGame.id : generateId('game'),
      title: title.trim(),
      category: finalCategory,
      status,
      playtimeMinutes: totalMins,
      platform: platform.trim() || undefined,
      createdAt: editingGame ? editingGame.createdAt : now,
      updatedAt: now,
      lastPlayedAt: editingGame?.lastPlayedAt,
    });
    setModalOpen(false);
  };

  const handleAddMinutes = (game: KarbonGame, addMins: number) => {
    onSaveGame({
      ...game,
      playtimeMinutes: Math.max(0, game.playtimeMinutes + addMins),
      lastPlayedAt: Date.now(),
      updatedAt: Date.now(),
    });
  };

  const startLiveTimer = (gameId: string) => {
    if (activeTimerGameId && activeTimerGameId !== gameId) {
      stopLiveTimer();
    }
    setActiveTimerGameId(gameId);
    setTimerStartedAt(Date.now());
    setElapsedSeconds(0);
  };

  const stopLiveTimer = () => {
    if (!activeTimerGameId) return;
    const target = games.find((g) => g.id === activeTimerGameId);
    const addedMins = Math.max(1, Math.round(elapsedSeconds / 60));
    if (target && elapsedSeconds >= 5) {
      onSaveGame({
        ...target,
        playtimeMinutes: target.playtimeMinutes + addedMins,
        lastPlayedAt: Date.now(),
        updatedAt: Date.now(),
      });
    }
    setActiveTimerGameId(null);
    setTimerStartedAt(null);
    setElapsedSeconds(0);
  };

  const categoriesInLibrary = Array.from(new Set(games.map((g) => g.category)));
  const filteredGames = games.filter((g) => {
    if (statusFilter !== 'all' && g.status !== statusFilter) return false;
    if (categoryFilter !== 'all' && g.category !== categoryFilter) return false;
    return true;
  });

  const totalPlaytime = games.reduce((sum, g) => sum + g.playtimeMinutes, 0);
  const playingCount = games.filter((g) => g.status === 'playing').length;
  const completedCount = games.filter((g) => g.status === 'completed').length;

  const statusLabels: Record<GameStatus, string> = {
    playing: 'Oynanıyor',
    backlog: 'Oynanacak',
    completed: 'Bitirildi',
  };

  const formatTimerClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Oyun Kütüphanesi
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono-num">{games.length}</span> oyun ·{' '}
            <span className="font-mono-num">{playingCount}</span> oynanıyor ·{' '}
            <span className="font-mono-num">{completedCount}</span> bitirildi · Toplam{' '}
            <span className="font-mono-num">{formatPlaytime(totalPlaytime)}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={openNewModal}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/30 transition hover:bg-blue-500 active:scale-[0.98] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          Oyun Ekle
        </button>
      </div>

      {/* Active Live Timer Banner */}
      {activeTimerGameId && (
        <div className="karbon-glass karbon-neon-ring flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Pause className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-medium text-blue-600 dark:text-sky-300">
                Canlı Oturum Sayacı
              </p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {games.find((g) => g.id === activeTimerGameId)?.title}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono-num text-xl font-bold text-slate-900 dark:text-white">
              {formatTimerClock(elapsedSeconds)}
            </span>
            <button
              type="button"
              onClick={stopLiveTimer}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-500"
            >
              <Square className="h-3.5 w-3.5" />
              Bitir ve Kaydet
            </button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto rounded-2xl bg-slate-200/70 p-1.5 dark:bg-slate-900/80">
          {(
            [
              { id: 'all', label: 'Tümü' },
              { id: 'playing', label: 'Oynanıyor' },
              { id: 'backlog', label: 'Oynanacak' },
              { id: 'completed', label: 'Bitirildi' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                statusFilter === tab.id
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-blue-600 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Kategoriye göre filtrele"
          className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="all">Tüm Kategoriler</option>
          {categoriesInLibrary.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Games Grid */}
      {filteredGames.length === 0 ? (
        <div className="karbon-glass rounded-3xl py-12 text-center">
          <Gamepad2 className="mx-auto h-9 w-9 text-slate-400" />
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            Bu filtrede henüz oyun yok.
          </p>
          <button
            type="button"
            onClick={openNewModal}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <Plus className="h-4 w-4" />
            İlk Oyunu Ekle
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredGames.map((game) => {
            const isRunning = activeTimerGameId === game.id;
            return (
              <div
                key={game.id}
                className="karbon-glass flex flex-col justify-between rounded-3xl p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-base font-bold text-slate-900 dark:text-white">
                        {game.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {game.category}
                        {game.platform ? ` · ${game.platform}` : ''} ·{' '}
                        <span
                          className={
                            game.status === 'playing'
                              ? 'font-semibold text-blue-600 dark:text-sky-400'
                              : game.status === 'completed'
                                ? 'font-semibold text-emerald-600 dark:text-emerald-400'
                                : 'font-semibold text-slate-600 dark:text-slate-300'
                          }
                        >
                          {statusLabels[game.status]}
                        </span>
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(game)}
                        aria-label="Oyunu düzenle"
                        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-slate-800"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteGame(game.id)}
                        aria-label="Oyunu sil"
                        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-500 hover:bg-rose-500/10 hover:text-rose-500 dark:text-slate-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Quick status switcher */}
                  <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-900/80">
                    {(['playing', 'backlog', 'completed'] as GameStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() =>
                          onSaveGame({ ...game, status: st, updatedAt: Date.now() })
                        }
                        className={`min-h-[36px] rounded-lg px-2 text-[11px] font-semibold transition whitespace-nowrap ${
                          game.status === st
                            ? 'bg-white text-slate-900 shadow-sm dark:bg-blue-600 dark:text-white'
                            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        {statusLabels[st]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Playtime & Timer Controls */}
                <div className="mt-4 border-t border-slate-200/70 pt-3.5 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <Clock className="h-3.5 w-3.5 text-blue-500 dark:text-sky-400" />
                      Oynama Süresi
                    </span>
                    <span className="font-mono-num text-sm font-bold text-slate-900 dark:text-white">
                      {formatPlaytime(game.playtimeMinutes)}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleAddMinutes(game, 30)}
                      className="min-h-[40px] flex-1 rounded-xl border border-slate-200 bg-white/70 text-xs font-semibold text-slate-700 hover:border-blue-500/40 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200"
                    >
                      +30 dk
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddMinutes(game, 60)}
                      className="min-h-[40px] flex-1 rounded-xl border border-slate-200 bg-white/70 text-xs font-semibold text-slate-700 hover:border-blue-500/40 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200"
                    >
                      +1 sa
                    </button>
                    <button
                      type="button"
                      onClick={() => (isRunning ? stopLiveTimer() : startLiveTimer(game.id))}
                      className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-xl text-xs font-semibold text-white transition ${
                        isRunning
                          ? 'bg-rose-600 hover:bg-rose-500'
                          : 'bg-blue-600 hover:bg-blue-500'
                      }`}
                    >
                      {isRunning ? (
                        <>
                          <Square className="h-3.5 w-3.5" />
                          Durdur
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" />
                          Başlat
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Game Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="karbon-glass max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl p-5 sm:rounded-3xl sm:p-6">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300 dark:bg-slate-700 sm:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {editingGame ? 'Oyunu Düzenle' : 'Kütüphaneye Oyun Ekle'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Oyun Adı
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Örn: Elden Ring"
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Kategori
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    {DEFAULT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                    <option value="__custom">Özel Kategori...</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Platform
                  </label>
                  <input
                    type="text"
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    placeholder="PC, PS5, Mobil..."
                    className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {category === '__custom' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Özel Kategori Adı
                  </label>
                  <input
                    type="text"
                    required
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="Örn: Simülasyon"
                    className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Durum
                </label>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {(['playing', 'backlog', 'completed'] as GameStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatus(st)}
                      className={`min-h-[44px] rounded-xl border text-xs font-semibold transition ${
                        status === st
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                      }`}
                    >
                      {statusLabels[st]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Oynama Süresi (Saat)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                    className="font-mono-num mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Dakika
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="59"
                    value={minutes}
                    onChange={(e) => setMinutes(e.target.value)}
                    className="font-mono-num mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] flex-1 rounded-xl bg-blue-600 text-sm font-semibold text-white hover:bg-blue-500"
                >
                  Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
