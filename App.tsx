import React, { useState, useCallback, useEffect } from 'react';
import PizzaScene from './components/PizzaRender';
import Interface from './components/Interface';
import { ToppingType, ToppingData, DeliveryQuest, Quest } from './types';
import { startDelivery, generateQuest } from './services/geminiService';
import { soundManager } from './utils/audio';

const SAVE_KEY = 'pizza-dash-save-v1';

const App: React.FC = () => {
  // Lazy initialization to load from LocalStorage
  const [toppings, setToppings] = useState<ToppingData[]>(() => {
    try {
      const saved = localStorage.getItem(SAVE_KEY);
      return saved ? JSON.parse(saved).toppings : [];
    } catch (e) {
      console.warn("Failed to load toppings from save:", e);
      return [];
    }
  });
  
  // Quest States
  const [isQuestLoading, setIsQuestLoading] = useState(false);
  const [incomingQuest, setIncomingQuest] = useState<Quest | null>(null); // The modal popup
  
  // Lazy initialization for active quest
  const [activeQuest, setActiveQuest] = useState<Quest | null>(() => {
    try {
      const saved = localStorage.getItem(SAVE_KEY);
      return saved ? JSON.parse(saved).activeQuest : null;
    } catch (e) {
      return null;
    }
  });     
  
  const [isDelivering, setIsDelivering] = useState(false);
  const [questResult, setQuestResult] = useState<DeliveryQuest | null>(null);

  // Auto-save effect
  useEffect(() => {
    try {
      const stateToSave = {
        toppings,
        activeQuest
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(stateToSave));
    } catch (e) {
      console.error("Failed to save game state:", e);
    }
  }, [toppings, activeQuest]);

  // Initialize Audio on first interaction logic (optional but good practice)
  useEffect(() => {
    const initAudio = () => {
      soundManager.init();
      window.removeEventListener('click', initAudio);
    };
    window.addEventListener('click', initAudio);
    return () => window.removeEventListener('click', initAudio);
  }, []);

  // Helper to get count of specific topping
  const getToppingCount = useCallback((type: ToppingType) => {
    return toppings.filter(t => t.type === type).length;
  }, [toppings]);

  const toppingCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    Object.values(ToppingType).forEach(t => {
      counts[t] = getToppingCount(t as ToppingType);
    });
    return counts as Record<ToppingType, number>;
  }, [toppings, getToppingCount]);

  const handleAddTopping = useCallback((type: ToppingType) => {
    // Don't allow adding toppings if the result card is open
    if (questResult) return;

    soundManager.playPop(); // SFX

    // Random position within radius 3 (pizza radius is roughly 3.5 useful area)
    const r = 3 * Math.sqrt(Math.random());
    const theta = Math.random() * 2 * Math.PI;
    
    const x = r * Math.cos(theta);
    const z = r * Math.sin(theta);
    
    const newTopping: ToppingData = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      x,
      z,
      rotation: Math.random() * Math.PI * 2,
      scale: 0.8 + Math.random() * 0.4
    };

    setToppings(prev => [...prev, newTopping]);
  }, [questResult]);

  const handleClear = useCallback(() => {
    soundManager.playTrash(); // SFX
    setToppings([]);
  }, []);

  // --- Quest Logic ---

  const handleGetQuest = useCallback(async () => {
    soundManager.playClick();
    setIsQuestLoading(true);
    try {
      const quest = await generateQuest();
      setIncomingQuest(quest);
      soundManager.playRing(); // SFX: Phone ring when quest arrives
    } catch (e) {
      alert("Radio silence... couldn't get an order.");
    } finally {
      setIsQuestLoading(false);
    }
  }, []);

  const handleAcceptQuest = useCallback(() => {
    soundManager.playClick();
    setActiveQuest(incomingQuest);
    setIncomingQuest(null);
    setQuestResult(null); // Clear any previous results
    setToppings([]); // Start fresh for the new order
  }, [incomingQuest]);

  const handleRejectQuest = useCallback(() => {
    soundManager.playClick();
    setIncomingQuest(null);
  }, []);

  // --- Delivery Logic ---

  const handleDeliver = useCallback(async () => {
    soundManager.playMotor(); // SFX: Scooter start
    setIsDelivering(true);
    try {
      const types = toppings.map(t => t.type);
      
      if (types.length === 0) {
         await new Promise(r => setTimeout(r, 1000));
         soundManager.playLose();
         setQuestResult({
             customerName: activeQuest ? activeQuest.customerName : "The Invisible Man",
             location: "Nowhere Lane",
             scenario: "You arrived at the destination with an empty box.",
             reaction: "Is this a joke? Where's the pizza?",
             tip: 0,
             rating: 1,
             success: false
         });
         setIsDelivering(false);
         return;
      }

      const result = await startDelivery(types, activeQuest);
      
      // Play appropriate result sound
      if (result.success) {
        soundManager.playWin();
      } else {
        soundManager.playLose();
      }
      
      setQuestResult(result);
    } catch (error) {
      console.error("Error delivering pizza:", error);
      alert("Dispatch Radio Broken (API Error). Try again.");
    } finally {
      setIsDelivering(false);
    }
  }, [toppings, activeQuest]);

  const handleCloseResult = useCallback(() => {
    soundManager.playClick();
    if (questResult?.success) {
      // If success, we clear the active quest (completed) and toppings
      setActiveQuest(null);
      setToppings([]);
    }
    setQuestResult(null);
  }, [questResult]);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gray-900">
      <PizzaScene 
        toppings={toppings} 
        isSuccess={questResult?.success ?? false} 
        isDelivering={isDelivering}
        hasResult={!!questResult}
      />
      <Interface 
        onAddTopping={handleAddTopping}
        onClear={handleClear}
        onDeliver={handleDeliver}
        onGetQuest={handleGetQuest}
        onCloseResult={handleCloseResult}
        onAcceptQuest={handleAcceptQuest}
        onRejectQuest={handleRejectQuest}
        isDelivering={isDelivering}
        isQuestLoading={isQuestLoading}
        questResult={questResult}
        activeQuest={activeQuest}
        incomingQuest={incomingQuest}
        toppingCounts={toppingCounts}
      />
    </div>
  );
};

export default App;