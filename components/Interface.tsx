import React, { useState } from 'react';
import { ToppingType, DeliveryQuest, Quest } from '../types';
import { RotateCcw, Loader2, Bike, MapPin, Star, DollarSign, Phone, CheckCircle2, XCircle, ClipboardList, User, AlertCircle, Volume2, VolumeX, Lightbulb, ChevronRight, Maximize2, X } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface InterfaceProps {
  onAddTopping: (type: ToppingType) => void;
  onClear: () => void;
  onDeliver: () => void;
  onGetQuest: () => void;
  onCloseResult: () => void;
  isDelivering: boolean;
  isQuestLoading: boolean;
  questResult: DeliveryQuest | null;
  activeQuest: Quest | null;
  incomingQuest: Quest | null;
  onAcceptQuest: () => void;
  onRejectQuest: () => void;
  toppingCounts: Record<ToppingType, number>;
}

const toppingsList = [
  { type: ToppingType.PEPPERONI, color: 'bg-red-600', label: 'Pepperoni', icon: '🥩' },
  { type: ToppingType.MUSHROOM, color: 'bg-gray-400', label: 'Mushroom', icon: '🍄' },
  { type: ToppingType.OLIVE, color: 'bg-black', label: 'Olive', icon: '🫒' },
  { type: ToppingType.BASIL, color: 'bg-green-500', label: 'Basil', icon: '🌿' },
  { type: ToppingType.PINEAPPLE, color: 'bg-yellow-400', label: 'Pineapple', icon: '🍍' },
  { type: ToppingType.BACON, color: 'bg-red-800', label: 'Bacon', icon: '🥓' },
  { type: ToppingType.SHRIMP, color: 'bg-pink-400', label: 'Shrimp', icon: '🍤' },
  { type: ToppingType.EGG, color: 'bg-white', label: 'Fried Egg', icon: '🍳' },
  { type: ToppingType.CHILI, color: 'bg-red-500', label: 'Chili', icon: '🌶️' },
];

const Interface: React.FC<InterfaceProps> = ({
  onAddTopping,
  onClear,
  onDeliver,
  onGetQuest,
  onCloseResult,
  isDelivering,
  isQuestLoading,
  questResult,
  activeQuest,
  incomingQuest,
  onAcceptQuest,
  onRejectQuest,
  toppingCounts
}) => {
  const [isMuted, setIsMuted] = useState(false);
  const [showOrderDetails, setShowOrderDetails] = useState(false);

  const toggleMute = () => {
    const muted = soundManager.toggleMute();
    setIsMuted(muted);
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col md:flex-row">

      {/* --- Mobile Header --- */}
      <div className="md:hidden absolute top-0 left-0 w-full p-3 bg-gradient-to-b from-black/90 via-black/60 to-transparent pointer-events-auto z-20 flex justify-between items-start">
        <div>
          <h1 className="font-display text-2xl text-yellow-500 drop-shadow-glow leading-none">Pizza Dash</h1>
          {!activeQuest && <p className="text-gray-300 text-[10px]">Build & Deliver</p>}
          {activeQuest && !questResult && (
            <button
              onClick={() => setShowOrderDetails(true)}
              className="mt-2 bg-yellow-500/10 border-l-2 border-yellow-500 pl-2 py-1 pr-2 backdrop-blur-sm rounded-r-md max-w-[200px] text-left group active:bg-yellow-500/20 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 text-yellow-500 text-[10px] font-bold uppercase tracking-wider">
                  <ClipboardList size={10} /> Order
                </div>
                <Maximize2 size={10} className="text-yellow-500/70 group-active:scale-110" />
              </div>
              <p className="text-white text-xs truncate font-medium">{activeQuest.customerName}</p>
            </button>
          )}
        </div>
        <button
          onClick={toggleMute}
          className="bg-black/40 text-white p-2 rounded-full backdrop-blur-sm border border-white/10"
        >
          {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      </div>

      {/* --- Desktop Mute (Top Right) --- */}
      <div className="hidden md:block absolute top-4 right-4 pointer-events-auto z-50">
        <button
          onClick={toggleMute}
          className="bg-black/50 hover:bg-black/70 text-white p-2 rounded-full backdrop-blur-sm transition-all"
        >
          {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
      </div>

      {/* --- Main Control Panel (Sidebar on Desktop / Bottom Sheet on Mobile) --- */}
      <div className="w-full md:w-80 p-4 md:p-6 bg-black/90 md:bg-black/80 backdrop-blur-md pointer-events-auto border-t md:border-t-0 md:border-r border-white/10 flex flex-col z-10 absolute bottom-0 md:relative max-h-[50vh] md:max-h-full md:h-full overflow-y-auto custom-scrollbar">

        {/* Desktop Header */}
        <div className="hidden md:block mb-6">
          <h1 className="font-display text-4xl text-yellow-500 mb-2 drop-shadow-glow">Pizza Dash</h1>
          <p className="text-gray-400 text-sm">Build. Bake. Deliver.</p>
        </div>

        {/* Desktop Active Quest Card */}
        <div className="hidden md:block">
          {activeQuest && !questResult && (
            <div className="mb-6 bg-yellow-50/90 border-l-4 border-yellow-500 p-4 rounded shadow-lg transform -rotate-1 animate-pulse-slow backdrop-blur-sm">
              <div className="flex justify-between items-start mb-2 border-b border-yellow-200 pb-2">
                <h3 className="text-yellow-900 font-bold uppercase text-xs tracking-wider flex items-center gap-1">
                  <ClipboardList size={14} /> Active Order
                </h3>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${activeQuest.difficulty === 'Hard' ? 'bg-red-100 text-red-700' : activeQuest.difficulty === 'Medium' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                  {activeQuest.difficulty}
                </span>
              </div>
              <div className="mb-2">
                <p className="text-gray-900 font-bold text-sm leading-tight">{activeQuest.customerName}</p>
                <div className="flex items-center gap-1 text-gray-600 text-xs mt-0.5">
                  <MapPin size={10} /> {activeQuest.location}
                </div>
              </div>
              <p className="text-gray-700 text-xs italic bg-white/50 p-2 rounded border border-yellow-200">"{activeQuest.request}"</p>

              {/* Hint for Desktop */}
              <div className="mt-2 flex items-center gap-1.5 bg-yellow-100/50 p-1.5 rounded text-yellow-800 text-[10px] font-medium border border-yellow-200/50">
                <Lightbulb size={10} className="flex-shrink-0" />
                <span className="italic">{activeQuest.hint}</span>
              </div>
            </div>
          )}
        </div>

        {/* Phone / Get Quest Button */}
        {!activeQuest && !questResult && (
          <div className="mb-4 md:mb-6 flex-shrink-0">
            <button
              onClick={onGetQuest}
              disabled={isQuestLoading}
              className="w-full py-3 px-4 bg-green-600 hover:bg-green-500 text-white rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isQuestLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Phone className="w-5 h-5 animate-bounce-subtle" />
              )}
              {isQuestLoading ? "Connecting..." : "Take New Order"}
            </button>
            <p className="hidden md:block text-center text-xs text-gray-500 mt-2">Accept a challenge for better tips!</p>
          </div>
        )}

        {/* Topping Station */}
        <div className="space-y-2 md:space-y-4 mb-4 md:mb-8 flex-1 md:flex-none overflow-hidden flex flex-col">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Topping Station</h2>
            <span className="md:hidden text-[10px] text-gray-600 flex items-center gap-1">Scroll <ChevronRight size={10} /></span>
          </div>

          {/* Mobile: Horizontal Scroll | Desktop: Grid */}
          <div className="flex md:grid md:grid-cols-2 gap-3 overflow-x-auto md:overflow-visible pb-2 md:pb-0 px-1 custom-scrollbar snap-x">
            {toppingsList.map((t) => (
              <button
                key={t.type}
                onClick={() => onAddTopping(t.type)}
                className="flex-shrink-0 snap-start flex flex-col items-center justify-center w-20 h-24 md:w-auto md:h-auto p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all hover:scale-105 active:scale-95 group relative"
              >
                <div className={`w-8 h-8 rounded-full ${t.color} mb-2 shadow-lg group-hover:shadow-xl ring-2 ring-white/5`} />
                <span className="text-xs font-medium text-gray-300 whitespace-nowrap flex items-center gap-1">
                  <span className="text-sm filter drop-shadow-md" role="img" aria-label={t.label}>{t.icon}</span>
                  {t.label}
                </span>
                <span className="text-[10px] text-gray-500 mt-1">x{toppingCounts[t.type] || 0}</span>
                {/* Mobile Touch Target helper */}
                <div className="md:hidden absolute inset-0 rounded-xl ring-1 ring-white/10"></div>
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-auto flex gap-3 md:block md:space-y-3 flex-shrink-0">
          <button
            onClick={onDeliver}
            disabled={isDelivering}
            className={`flex-1 md:w-full py-3 md:py-4 rounded-xl font-bold shadow-lg transition-all hover:-translate-y-1 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${activeQuest ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-indigo-500/20' : 'bg-gradient-to-r from-yellow-500 to-orange-600 text-white shadow-orange-500/20'}`}
          >
            {isDelivering ? (
              <Loader2 className="w-5 h-5 md:w-6 md:h-6 animate-spin" />
            ) : (
              <Bike className="w-5 h-5 md:w-6 md:h-6" />
            )}
            <span className="text-sm md:text-base">{isDelivering ? "Driving..." : (activeQuest ? `Deliver` : "Deliver")}</span>
          </button>

          <button
            onClick={onClear}
            className="px-4 md:w-full py-3 rounded-xl bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-400 font-medium transition-all flex items-center justify-center gap-2"
            aria-label="Clear Pizza"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden md:inline">Scrap</span>
          </button>
        </div>
      </div>

      {/* --- Active Order Details Modal (Mobile Only) --- */}
      {showOrderDetails && activeQuest && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center pointer-events-auto p-4 animate-fade-in md:hidden">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="bg-yellow-500 p-4 flex justify-between items-center border-b border-yellow-600 flex-shrink-0">
              <h2 className="text-yellow-900 font-bold text-lg flex items-center gap-2 uppercase tracking-wider">
                <ClipboardList size={20} /> Current Order
              </h2>
              <button
                onClick={() => setShowOrderDetails(false)}
                className="bg-yellow-600 hover:bg-yellow-700 text-white p-1 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 bg-gray-50 overflow-y-auto flex-1 custom-scrollbar">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-14 h-14 bg-gradient-to-br from-yellow-100 to-yellow-200 rounded-full flex items-center justify-center text-2xl shadow-inner border-2 border-white flex-shrink-0">
                  👤
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-xl text-gray-900 leading-tight">{activeQuest.customerName}</h3>
                  <div className="flex items-center gap-1 text-gray-600 text-sm mt-1">
                    <MapPin size={14} /> {activeQuest.location}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${activeQuest.difficulty === 'Hard' ? 'bg-red-100 text-red-700' : activeQuest.difficulty === 'Medium' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                      {activeQuest.difficulty}
                    </span>
                    <span className="flex items-center gap-1 text-indigo-600 text-[10px] font-medium bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                      <User size={10} /> {activeQuest.personality}
                    </span>
                  </div>
                </div>
              </div>

              <div className="relative">
                <div className="absolute -top-3 left-4 bg-white px-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                  Request
                </div>
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm mb-4">
                  <p className="text-gray-800 font-medium italic text-lg leading-relaxed">"{activeQuest.request}"</p>
                </div>

                <div className="flex items-center gap-2 mb-2 bg-yellow-50 p-3 rounded-lg border border-yellow-100 text-yellow-800 text-sm">
                  <Lightbulb size={16} className="flex-shrink-0" />
                  <span className="font-medium italic">{activeQuest.hint}</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-gray-100 border-t border-gray-200 flex-shrink-0">
              <button
                onClick={() => setShowOrderDetails(false)}
                className="w-full py-3 rounded-xl bg-gray-900 text-white font-bold shadow-lg hover:bg-black transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- Incoming Quest Pop-up (Modal) --- */}
      {incomingQuest && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center pointer-events-auto p-4 animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden transform transition-all scale-100 flex flex-col max-h-[85vh]">
            <div className="bg-gray-900 p-4 flex justify-between items-center border-b border-gray-800 flex-shrink-0">
              <h2 className="text-white font-bold text-lg flex items-center gap-2">
                <Phone className="text-green-400 animate-pulse" size={20} />
                <span>Incoming Call...</span>
              </h2>
              <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${incomingQuest.difficulty === 'Hard' ? 'bg-red-900 text-red-200' : incomingQuest.difficulty === 'Medium' ? 'bg-orange-900 text-orange-200' : 'bg-green-900 text-green-200'}`}>
                {incomingQuest.difficulty} Order
              </span>
            </div>

            <div className="p-6 bg-gray-50 overflow-y-auto flex-1 custom-scrollbar">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center text-3xl shadow-inner border-2 border-white flex-shrink-0">
                  👤
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-xl text-gray-900 leading-tight">{incomingQuest.customerName}</h3>
                  <div className="flex items-center gap-1 text-gray-600 text-sm mt-1">
                    <MapPin size={14} /> {incomingQuest.location}
                  </div>
                  <div className="flex items-center gap-1 text-indigo-600 text-xs font-medium mt-2 bg-indigo-50 inline-block px-2 py-1 rounded-lg border border-indigo-100">
                    <User size={12} /> {incomingQuest.personality}
                  </div>
                </div>
              </div>

              <div className="relative">
                <div className="absolute -top-3 left-4 bg-white px-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                  Message
                </div>
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm mb-4">
                  <p className="text-gray-800 font-medium italic text-lg leading-relaxed">"{incomingQuest.request}"</p>
                </div>

                <div className="flex items-center gap-2 mb-2 bg-yellow-50 p-3 rounded-lg border border-yellow-100 text-yellow-800 text-sm">
                  <Lightbulb size={16} className="flex-shrink-0" />
                  <span className="font-medium italic">{incomingQuest.hint}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3 p-6 bg-white border-t border-gray-100 flex-shrink-0">
              <button
                onClick={onRejectQuest}
                className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-gray-500 font-bold hover:bg-gray-100 hover:text-gray-700 transition-colors"
              >
                Decline
              </button>
              <button
                onClick={onAcceptQuest}
                className="flex-1 py-3 rounded-xl bg-gray-900 text-white font-bold shadow-lg hover:bg-black transition-colors flex justify-center items-center gap-2"
              >
                Accept Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- Delivery Result Overlay --- */}
      {questResult && (
        <div className="absolute bottom-0 left-0 md:top-8 md:right-8 md:left-auto md:bottom-auto w-full md:w-96 pointer-events-auto animate-slide-in p-4 z-20 flex justify-center md:block items-end md:items-start h-full md:h-auto pointer-events-none">
          <div className="bg-white text-gray-900 p-6 rounded-2xl shadow-2xl border-4 relative overflow-hidden pointer-events-auto flex flex-col max-h-[80vh] md:max-h-[85vh] w-full border-gray-200">

            <div className={`absolute top-0 left-0 right-0 h-2 ${questResult.success ? 'bg-green-500' : 'bg-red-500'}`} />

            {/* Stamp Effect */}
            <div className={`absolute top-6 right-6 border-2 font-bold text-xs px-2 py-1 rotate-12 rounded opacity-90 uppercase tracking-widest ${questResult.success ? 'border-green-600 text-green-600 bg-green-50' : 'border-red-600 text-red-600 bg-red-50'} z-20 shadow-sm`}>
              {questResult.success ? 'Success' : 'Failed'}
            </div>

            {/* Scrollable Content */}
            <div className="overflow-y-auto flex-1 -mr-2 pr-2 mb-4 custom-scrollbar pt-4">
              <div className="flex items-center gap-3 mb-4 border-b border-dashed border-gray-300 pb-4">
                <div className={`p-2 rounded-full ${questResult.success ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'} flex-shrink-0`}>
                  {questResult.success ? <CheckCircle2 size={24} /> : <XCircle size={24} />}
                </div>
                <div className="pr-16">
                  <h3 className="font-bold text-lg leading-tight">{questResult.customerName}</h3>
                  <p className="text-xs text-gray-500 uppercase tracking-wide flex items-center gap-1">
                    <MapPin size={10} /> {questResult.location}
                  </p>
                </div>
              </div>

              <div className="space-y-4 mb-6">
                <p className="text-sm text-gray-700 leading-relaxed italic border-l-4 border-blue-400 pl-3 bg-gray-50 p-2 rounded-r">
                  "{questResult.scenario}"
                </p>

                <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-100">
                  <p className="text-xs font-bold text-yellow-700 uppercase mb-1 flex items-center gap-1">
                    <AlertCircle size={10} /> Customer Reaction
                  </p>
                  <p className="text-sm font-medium text-gray-800">"{questResult.reaction}"</p>
                </div>
              </div>

              <div className="flex items-center justify-between bg-gray-900 text-white p-4 rounded-xl shadow-inner">
                <div className="flex flex-col">
                  <span className="text-xs text-gray-400 uppercase font-bold">Total Tip</span>
                  <div className={`flex items-center font-mono font-bold text-xl ${questResult.success ? 'text-green-400' : 'text-red-400'}`}>
                    <DollarSign size={16} />
                    {questResult.tip.toFixed(2)}
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-xs text-gray-400 uppercase font-bold mb-1">Rating</span>
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={16}
                        className={`${i < questResult.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-700'}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Fixed Buttons */}
            <div className="flex gap-3 mt-auto pt-2 border-t border-gray-100 flex-shrink-0 z-20 bg-white">
              <button
                onClick={onCloseResult}
                className="flex-1 py-3 text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
              >
                {questResult.success ? 'Leave' : 'Try Again'}
              </button>

              {questResult.success && (
                <button
                  onClick={() => {
                    onCloseResult();
                    onGetQuest();
                  }}
                  className="flex-1 py-3 text-sm font-bold text-white bg-green-600 hover:bg-green-500 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <Phone size={16} />
                  Next Order
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Interface;