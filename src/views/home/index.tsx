// Next, React
import { FC, useEffect, useState } from 'react';
import pkg from '../../../package.json';
import React from 'react';

// ❌ DO NOT EDIT ANYTHING ABOVE THIS LINE

export const HomeView: FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      {/* HEADER – fake Scrolly feed tabs */}
      <header className="flex items-center justify-center border-b border-white/10 py-3">
        <div className="flex items-center gap-2 rounded-full bg-white/5 px-2 py-1 text-[11px]">
          <button className="rounded-full bg-slate-900 px-3 py-1 font-semibold text-white">
            Feed
          </button>
          <button className="rounded-full px-3 py-1 text-slate-400">
            Casino
          </button>
          <button className="rounded-full px-3 py-1 text-slate-400">
            Kids
          </button>
        </div>
      </header>

      {/* MAIN – central game area (phone frame) */}
      <main className="flex flex-1 items-center justify-center px-4 py-3">
        <div className="relative aspect-[9/16] w-full max-w-sm overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 shadow-[0_0_40px_rgba(56,189,248,0.35)]">
          {/* Fake “feed card” top bar inside the phone */}
          <div className="flex items-center justify-between px-3 py-2 text-[10px] text-slate-400">
            <span className="rounded-full bg-white/5 px-2 py-1 text-[9px] uppercase tracking-wide">
              Scrolly Game
            </span>
            <span className="text-[9px] opacity-70">#NoCodeJam</span>
          </div>

          {/* The game lives INSIDE this phone frame */}
          <div className="flex h-[calc(100%-26px)] flex-col items-center justify-start px-3 pb-3 pt-1">
            <GameSandbox />
          </div>
        </div>
      </main>

      {/* FOOTER – tiny version text */}
      <footer className="flex h-5 items-center justify-center border-t border-white/10 px-2 text-[9px] text-slate-500">
        <span>Scrolly · v{pkg.version}</span>
      </footer>
    </div>
  );
};

// ✅ THIS IS THE ONLY PART YOU EDIT FOR THE JAM
// Replace this entire GameSandbox component with the one AI generates.
// Keep the name `GameSandbox` and the `FC` type.

interface FruitItem {
  id: number;
  x: number;
  y: number;
  type: "fruit" | "bomb" | "blade" | "special";
  emoji: string;
  size: string;
  color: string;
}

interface Recipe {
  id: number;
  name: string;
  emojis: string[];
  requirements: Record<string, number>;
  reward: number;
  color: string;
  borderColor: string;
}

interface ActiveRecipe extends Recipe {
  completed: boolean;
  progress: Record<string, number>;
}

interface ScoreEffect {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
}

const GameSandbox: FC = () => {
  // Game state
  const [started, setStarted] = React.useState(false);
  const [gameOver, setGameOver] = React.useState(false);
  const [score, setScore] = React.useState(0);
  const [highScore, setHighScore] = React.useState(0);
  const [bowlX, setBowlX] = React.useState(50);
  const [items, setItems] = React.useState<FruitItem[]>([]);
  const [collectedFruits, setCollectedFruits] = React.useState<Record<string, number>>({
    "🍉": 0,
    "🍊": 0,
    "🍍": 0,
    "🍌": 0,
  });
  const [activeRecipes, setActiveRecipes] = React.useState<ActiveRecipe[]>([]);
  const [showBonus, setShowBonus] = React.useState<{ message: string; points: number } | null>(null);
  const [screenShake, setScreenShake] = React.useState(false);
  const [glowEffect, setGlowEffect] = React.useState(false);
  const [scoreEffects, setScoreEffects] = React.useState<ScoreEffect[]>([]);
  const [combo, setCombo] = React.useState(0);
  const [comboMultiplier, setComboMultiplier] = React.useState(1);
  const [comboTimer, setComboTimer] = React.useState(0);
  const [gameTime, setGameTime] = React.useState(0);
  const [difficulty, setDifficulty] = React.useState(1);
  const [soundEnabled, setSoundEnabled] = React.useState(true);
  const [showTutorial, setShowTutorial] = React.useState(true);
  const [showSettings, setShowSettings] = React.useState(false);
  const [shieldActive, setShieldActive] = React.useState(false);
  const [shieldTimer, setShieldTimer] = React.useState(0);
  const [slowMotion, setSlowMotion] = React.useState(false);
  const [slowMotionTimer, setSlowMotionTimer] = React.useState(0);
  
  // Game settings
  const baseFruitSpeed = 0.04;
  const currentSpeed = baseFruitSpeed * (1 + (difficulty - 1) * 0.1);
  const spawnRate = 0.12 * (1 + (difficulty - 1) * 0.15);

  // Game assets
  const fruits = [
    { emoji: "🍉", name: "Watermelon", color: "text-red-500", size: "text-3xl", points: 10 },
    { emoji: "🍊", name: "Orange", color: "text-orange-500", size: "text-2xl", points: 8 },
    { emoji: "🍍", name: "Pineapple", color: "text-yellow-600", size: "text-3xl", points: 12 },
    { emoji: "🍌", name: "Banana", color: "text-yellow-400", size: "text-2xl", points: 6 },
  ];
  
  const obstacles = [
    { type: "bomb" as const, emoji: "💣", color: "text-gray-700", size: "text-2xl" },
    { type: "blade" as const, emoji: "🪚", color: "text-gray-600", size: "text-2xl" },
  ];

  const specialItems = [
    { type: "special" as const, emoji: "🛡️", color: "text-blue-500", size: "text-2xl", effect: "shield", duration: 5000 },
    { type: "special" as const, emoji: "⏱️", color: "text-purple-500", size: "text-2xl", effect: "slow", duration: 3000 },
    { type: "special" as const, emoji: "2️⃣", color: "text-green-500", size: "text-2xl", effect: "double", duration: 0 },
  ];

  // Recipes definition
  const recipes: Recipe[] = [
    {
      id: 1,
      name: "Tropical Smoothie",
      emojis: ["🍉", "🍌", "🍌"],
      requirements: { "🍉": 1, "🍌": 2 },
      reward: 50,
      color: "bg-gradient-to-r from-pink-50 to-purple-50",
      borderColor: "border-pink-200"
    },
    {
      id: 2,
      name: "Citrus Delight",
      emojis: ["🍊", "🍊", "🍍"],
      requirements: { "🍊": 2, "🍍": 1 },
      reward: 40,
      color: "bg-gradient-to-r from-orange-50 to-yellow-50",
      borderColor: "border-orange-200"
    },
    {
      id: 3,
      name: "Fruit Salad",
      emojis: ["🍉", "🍊", "🍍", "🍌"],
      requirements: { "🍉": 1, "🍊": 1, "🍍": 1, "🍌": 1 },
      reward: 100,
      color: "bg-gradient-to-r from-green-50 to-emerald-50",
      borderColor: "border-green-200"
    },
    {
      id: 4,
      name: "Banana Boat",
      emojis: ["🍌", "🍌", "🍌"],
      requirements: { "🍌": 3 },
      reward: 30,
      color: "bg-gradient-to-r from-yellow-50 to-amber-50",
      borderColor: "border-yellow-200"
    },
  ];

  // Refs for performance
  const touchStartXRef = React.useRef<number | null>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const animationFrameRef = React.useRef<number>(0);
  const lastTimeRef = React.useRef<number>(0);
  const itemsRef = React.useRef(items);
  const gameActiveRef = React.useRef({ started, gameOver });

  // Load high score from localStorage
  React.useEffect(() => {
    const savedHighScore = localStorage.getItem('fruitCatcherHighScore');
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore));
    }
    
    const savedSound = localStorage.getItem('fruitCatcherSound');
    if (savedSound !== null) {
      setSoundEnabled(savedSound === 'true');
    }
    
    const savedTutorial = localStorage.getItem('fruitCatcherTutorial');
    if (savedTutorial !== null) {
      setShowTutorial(savedTutorial === 'true');
    }
  }, []);

  // Update refs when state changes
  React.useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  React.useEffect(() => {
    gameActiveRef.current = { started, gameOver };
  }, [started, gameOver]);

  // Combo system
  React.useEffect(() => {
    if (comboTimer > 0) {
      const timer = setTimeout(() => {
        if (comboTimer <= 1) {
          setCombo(0);
          setComboMultiplier(1);
        } else {
          setComboTimer(prev => prev - 1);
        }
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [comboTimer]);

  // Power-up timers
  React.useEffect(() => {
    if (shieldTimer > 0) {
      const timer = setTimeout(() => {
        if (shieldTimer <= 1) {
          setShieldActive(false);
        }
        setShieldTimer(prev => Math.max(0, prev - 100));
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [shieldTimer]);

  React.useEffect(() => {
    if (slowMotionTimer > 0) {
      const timer = setTimeout(() => {
        if (slowMotionTimer <= 1) {
          setSlowMotion(false);
        }
        setSlowMotionTimer(prev => Math.max(0, prev - 100));
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [slowMotionTimer]);

  // Initialize game
  React.useEffect(() => {
    if (started && !gameOver) {
      const shuffled = [...recipes].sort(() => 0.5 - Math.random());
      const selectedRecipes: ActiveRecipe[] = shuffled.slice(0, 2).map(recipe => ({
        ...recipe,
        completed: false,
        progress: Object.fromEntries(Object.keys(recipe.requirements).map(key => [key, 0]))
      }));
      setActiveRecipes(selectedRecipes);
      setCollectedFruits({ "🍉": 0, "🍊": 0, "🍍": 0, "🍌": 0 });
      lastTimeRef.current = performance.now();
      setGameTime(0);
      setDifficulty(1);
      setCombo(0);
      setComboMultiplier(1);
    }
  }, [started, gameOver]);

  // Game timer and difficulty progression
  React.useEffect(() => {
    if (!started || gameOver) return;
    
    const timer = setInterval(() => {
      setGameTime(prev => {
        const newTime = prev + 1;
        // Increase difficulty every 30 seconds
        if (newTime % 30 === 0 && difficulty < 5) {
          setDifficulty(prev => prev + 1);
          // Show difficulty increase notification
          setShowBonus({
            message: `Level ${difficulty + 1}!`,
            points: 0
          });
          setTimeout(() => setShowBonus(null), 1500);
        }
        return newTime;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [started, gameOver, difficulty]);

  // Optimized game loop using requestAnimationFrame
  React.useEffect(() => {
    if (!started || gameOver) return;

    const updateGame = (currentTime: number) => {
      if (!gameActiveRef.current.started || gameActiveRef.current.gameOver) return;

      const deltaTime = currentTime - lastTimeRef.current;
      lastTimeRef.current = currentTime;
      
      const speedMultiplier = slowMotion ? 0.5 : 1;
      const effectiveSpeed = currentSpeed * speedMultiplier;
      
      // Update items with slower, smoother movement
      setItems(prev => {
        const moveDistance = effectiveSpeed * Math.min(deltaTime, 32);
        
        return prev
          .map(it => ({ 
            ...it, 
            y: it.y + moveDistance 
          }))
          .filter(it => it.y < 100);
      });

      // Update score effects
      setScoreEffects(prev => 
        prev
          .map(effect => ({ ...effect, y: effect.y - 0.5 }))
          .filter(effect => effect.y > 20)
      );

      // Spawn items with difficulty-based rates
      const currentSpawnRate = spawnRate * (Math.random() < 0.02 ? 2 : 1); // Occasional bursts
      if (Math.random() < currentSpawnRate) {
        const isObstacle = Math.random() < (0.2 + (difficulty - 1) * 0.05);
        const isSpecial = !isObstacle && Math.random() < 0.05; // 5% chance for special
        
        let item;
        if (isSpecial) {
          item = specialItems[Math.floor(Math.random() * specialItems.length)];
        } else if (isObstacle) {
          item = obstacles[Math.floor(Math.random() * obstacles.length)];
          // Spawn multiple knives at higher difficulty
          if (difficulty >= 3 && Math.random() < 0.3) {
            // Add second knife
            const secondItem = { ...item };
            setItems(prev => [...prev, {
              id: Date.now() + Math.random() + 1,
              x: Math.random() * 80 + 10,
              y: 0,
              type: secondItem.type,
              emoji: secondItem.emoji,
              size: secondItem.size,
              color: secondItem.color,
            }]);
          }
        } else {
          const fruit = fruits[Math.floor(Math.random() * fruits.length)];
          item = { type: "fruit" as const, emoji: fruit.emoji, size: fruit.size, color: fruit.color, points: fruit.points };
        }

        setItems(prev => [
          ...prev,
          {
            id: Date.now() + Math.random(),
            x: Math.random() * 80 + 10,
            y: 0,
            type: item.type,
            emoji: item.emoji,
            size: item.size,
            color: item.color,
          },
        ]);
      }

      animationFrameRef.current = requestAnimationFrame(updateGame);
    };

    animationFrameRef.current = requestAnimationFrame(updateGame);
    
    return () => {
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, [started, gameOver, difficulty, currentSpeed, spawnRate, slowMotion]);

  // Play sound effect
  const playSound = (soundName: string) => {
    if (!soundEnabled) return;
    
    // In a real implementation, you would use actual audio files
    // For now, we'll just log for demo purposes
    console.log(`Playing sound: ${soundName}`);
  };

  // Add score effect
  const addScoreEffect = (points: number | string, x: number, y: number, color: string = "text-emerald-500") => {
    const effect: ScoreEffect = {
      id: Date.now(),
      x,
      y,
      text: typeof points === 'number' ? `+${points}` : points,
      color
    };
    setScoreEffects(prev => [...prev, effect]);
    
    // Remove after animation
    setTimeout(() => {
      setScoreEffects(prev => prev.filter(e => e.id !== effect.id));
    }, 1000);
  };

  // Add juice splash effect
  const addJuiceEffect = (x: number, y: number, color: string) => {
    // For now, we'll create a visual effect using a div
    const effectId = Date.now();
    setTimeout(() => {
      // Effect would be removed automatically
    }, 500);
  };

  // Optimized collision detection
  React.useEffect(() => {
    if (!started || gameOver) return;

    const checkCollisions = () => {
      const bowlWidth = 8;
      const bowlHeight = 4;
      const bowlY = 92;
      
      itemsRef.current.forEach((it) => {
        const verticalDistance = Math.abs(it.y - bowlY);
        const horizontalDistance = Math.abs(it.x - bowlX);
        
        const hitBowl = verticalDistance < bowlHeight && horizontalDistance < bowlWidth;

        if (hitBowl) {
          if (it.type === "fruit") {
            const fruitData = fruits.find(f => f.emoji === it.emoji);
            const points = (fruitData?.points || 10) * comboMultiplier;
            
            // Add to score
            setScore(prev => prev + points);
            addScoreEffect(points, it.x, bowlY - 10, "text-emerald-500");
            addJuiceEffect(it.x, bowlY, fruitData?.color || "text-orange-500");
            
            // Update combo
            setCombo(prev => prev + 1);
            setComboMultiplier(prev => Math.min(4, Math.floor(prev + 0.2)));
            setComboTimer(3); // Reset combo timer to 3 seconds
            
            if (combo >= 3) {
              addScoreEffect(combo * 5, bowlX, 50, "text-yellow-500");
            }
            
            // Play sound
            playSound("collect");
            
            const newCollected = { ...collectedFruits };
            newCollected[it.emoji] = (newCollected[it.emoji] || 0) + 1;
            setCollectedFruits(newCollected);
            
            setItems(prev => prev.filter(item => item.id !== it.id));
            
            setActiveRecipes(prev => 
              prev.map(recipe => {
                if (recipe.completed) return recipe;
                
                const requirement = recipe.requirements[it.emoji];
                if (requirement) {
                  const newProgress = { ...recipe.progress };
                  newProgress[it.emoji] = Math.min(
                    requirement,
                    (newProgress[it.emoji] || 0) + 1
                  );
                  
                  const isComplete = Object.entries(recipe.requirements).every(
                    ([emoji, required]) => (newProgress[emoji] || 0) >= required
                  );
                  
                  if (isComplete) {
                    const bonusPoints = recipe.reward * comboMultiplier;
                    setScore(s => s + bonusPoints);
                    addScoreEffect(bonusPoints, bowlX, 30, "text-yellow-500");
                    
                    setShowBonus({
                      message: `${recipe.name} Complete!`,
                      points: bonusPoints
                    });
                    setTimeout(() => setShowBonus(null), 2000);
                    
                    playSound("combo");
                    
                    const updatedCollected = { ...newCollected };
                    Object.entries(recipe.requirements).forEach(([emoji, count]) => {
                      updatedCollected[emoji] = Math.max(0, (updatedCollected[emoji] || 0) - count);
                    });
                    setCollectedFruits(updatedCollected);
                    
                    return {
                      ...recipe,
                      completed: true,
                      progress: newProgress
                    };
                  }
                  
                  return {
                    ...recipe,
                    progress: newProgress
                  };
                }
                return recipe;
              })
            );
          } else if (it.type === "special") {
            // Handle special items
            const special = specialItems.find(s => s.emoji === it.emoji);
            if (special) {
              switch(special.effect) {
                case "shield":
                  setShieldActive(true);
                  setShieldTimer(special.duration);
                  addScoreEffect("SHIELD!", it.x, bowlY - 10, "text-blue-500");
                  playSound("powerup");
                  break;
                case "slow":
                  setSlowMotion(true);
                  setSlowMotionTimer(special.duration);
                  addScoreEffect("SLOW MO!", it.x, bowlY - 10, "text-purple-500");
                  playSound("powerup");
                  break;
                case "double":
                  setComboMultiplier(2);
                  setComboTimer(10);
                  addScoreEffect("DOUBLE!", it.x, bowlY - 10, "text-green-500");
                  playSound("powerup");
                  break;
              }
            }
            setItems(prev => prev.filter(item => item.id !== it.id));
          } else {
            // Hit obstacle
            if (shieldActive) {
              // Shield protects from one hit
              setShieldActive(false);
              setShieldTimer(0);
              addScoreEffect("SHIELD BLOCK!", it.x, bowlY - 10, "text-blue-500");
              playSound("shield");
              
              // Screen shake for near miss
              setScreenShake(true);
              setTimeout(() => setScreenShake(false), 300);
              
              setGlowEffect(true);
              setTimeout(() => setGlowEffect(false), 500);
            } else {
              // Game over
              setGameOver(true);
              setStarted(false);
              setItems([]);
              playSound("gameover");
              
              // Update high score
              if (score > highScore) {
                setHighScore(score);
                localStorage.setItem('fruitCatcherHighScore', score.toString());
              }
            }
            setItems(prev => prev.filter(item => item.id !== it.id));
          }
        } else if (verticalDistance < bowlHeight + 5 && horizontalDistance < bowlWidth + 2) {
          // Near miss - visual feedback
          if (it.type === "blade" || it.type === "bomb") {
            setGlowEffect(true);
            setTimeout(() => setGlowEffect(false), 200);
          }
        }
      });
    };

    checkCollisions();
  }, [items, bowlX, started, gameOver, collectedFruits]);

  // Keyboard controls
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!started || gameOver) return;
      
      const moveStep = 4;
      
      switch(e.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          setBowlX(prev => Math.max(10, prev - moveStep));
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          setBowlX(prev => Math.min(90, prev + moveStep));
          break;
        case 'Escape':
          if (started && !gameOver) {
            setStarted(false);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [started, gameOver]);

  // Touch handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!started || gameOver) return;
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!started || gameOver || !touchStartXRef.current || !containerRef.current) return;
    
    e.preventDefault();
    const touchX = e.touches[0].clientX;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((touchX - rect.left) / rect.width) * 100;
    setBowlX(Math.max(10, Math.min(90, x)));
  };

  const handleTouchEnd = () => {
    touchStartXRef.current = null;
  };

  // Game control functions
  const startGame = () => {
    setScore(0);
    setItems([]);
    setCollectedFruits({ "🍉": 0, "🍊": 0, "🍍": 0, "🍌": 0 });
    setActiveRecipes([]);
    setGameOver(false);
    setStarted(true);
    setShowTutorial(false);
    localStorage.setItem('fruitCatcherTutorial', 'false');
  };

  const moveBowl = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!started || gameOver) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    setBowlX(Math.max(10, Math.min(90, x)));
  };

  const toggleSound = () => {
    setSoundEnabled(prev => {
      const newValue = !prev;
      localStorage.setItem('fruitCatcherSound', newValue.toString());
      return newValue;
    });
  };

  const toggleTutorial = () => {
    setShowTutorial(prev => !prev);
  };

  // UI Components
  const Instructions = () => (
    <div className="text-xs text-slate-500 text-center py-2">
      <p className="mb-1">← → or A/D keys to move • Click/touch to move</p>
      <p>Avoid bombs 💣 and blades 🪚 • Complete recipes for bonuses!</p>
    </div>
  );

  const ScoreDisplay = () => (
    <div className="flex justify-between items-center mb-4">
      <div className="text-lg font-bold text-slate-800 bg-white/90 px-4 py-2 rounded-xl shadow-md border border-slate-200 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <span>Score:</span>
          <span className="text-emerald-600 animate-pulse">{score}</span>
          {combo > 2 && (
            <span className="text-xs bg-yellow-500 text-white px-2 py-1 rounded-full animate-bounce">
              Combo x{comboMultiplier}!
            </span>
          )}
        </div>
        <div className="text-xs text-slate-500 mt-1">
          High Score: <span className="text-amber-600">{highScore}</span>
        </div>
      </div>
      <div className="text-lg font-bold text-slate-800 bg-white/90 px-4 py-2 rounded-xl shadow-md border border-slate-200 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <span>🥣</span>
          <span>Level {difficulty}</span>
        </div>
        <div className="text-xs text-slate-500 mt-1">
          Time: {Math.floor(gameTime / 60)}:{String(gameTime % 60).padStart(2, '0')}
        </div>
      </div>
    </div>
  );

  const FruitCounter = () => (
    <div className="mb-3 p-3 bg-white/90 rounded-xl border border-slate-200 shadow-sm backdrop-blur-sm">
      <div className="text-sm font-semibold text-slate-600 mb-2 text-center">Collected Fruits</div>
      <div className="grid grid-cols-4 gap-2">
        {fruits.map(fruit => (
          <div key={fruit.emoji} className="flex flex-col items-center p-2 bg-gradient-to-b from-slate-50 to-white rounded-lg shadow-inner">
            <span className={`${fruit.size} ${fruit.color} mb-1 drop-shadow-lg`}>{fruit.emoji}</span>
            <span className="text-xs font-semibold text-slate-600">{fruit.name}</span>
            <span className="text-sm font-bold text-slate-800 mt-1 bg-white px-2 py-1 rounded-full min-w-[28px] shadow">
              {collectedFruits[fruit.emoji] || 0}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  interface RecipeCardProps {
    recipe: ActiveRecipe;
  }

  const RecipeCard = ({ recipe }: RecipeCardProps) => {
    const recipeData = recipes.find(r => r.id === recipe.id);
    const totalRequired = Object.values(recipe.requirements).reduce((a, b) => a + b, 0);
    const currentProgress = Object.values(recipe.progress).reduce((a, b) => a + b, 0);
    const progressPercent = Math.min(100, (currentProgress / totalRequired) * 100);
    
    return (
      <div className={`p-3 rounded-xl ${recipeData?.color} border ${recipeData?.borderColor} shadow-sm backdrop-blur-sm transition-all duration-300 ${recipe.completed ? 'opacity-90' : ''}`}>
        <div className="flex justify-between items-start mb-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className={`font-bold text-sm ${recipe.completed ? 'text-green-700' : 'text-slate-700'}`}>
                {recipe.name}
              </span>
              <div className="flex gap-1">
                {recipe.emojis.map((emoji, idx) => (
                  <span key={idx} className="text-base drop-shadow">
                    {emoji}
                  </span>
                ))}
              </div>
            </div>
            
            {!recipe.completed ? (
              <>
                <div className="text-xs text-slate-500 mb-1">
                  Need: {Object.entries(recipe.requirements).map(([emoji, count]) => (
                    <span key={emoji} className="mr-2">
                      {count}x {emoji}
                    </span>
                  ))}
                </div>
                
                <div className="w-full bg-slate-200 rounded-full h-1.5 mb-1 overflow-hidden shadow-inner">
                  <div 
                    className="bg-gradient-to-r from-emerald-400 to-teal-500 h-1.5 rounded-full transition-all duration-500 ease-out shadow-sm"
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
                <div className="text-xs text-slate-500 text-center">
                  {currentProgress}/{totalRequired}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2 text-green-600 font-semibold text-sm bg-green-50 px-2 py-1 rounded shadow-sm">
                <span className="text-base">✓</span>
                <span>Complete! +{recipe.reward} points</span>
              </div>
            )}
          </div>
          
          <div className={`font-bold text-lg ${recipe.completed ? 'text-green-600' : 'text-amber-600'} drop-shadow`}>
            +{recipe.reward}
          </div>
        </div>
      </div>
    );
  };

  const BonusPopup = () => {
    if (!showBonus) return null;
    
    return (
      <div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 z-50 animate-bounce">
        <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-6 py-3 rounded-full shadow-lg border-2 border-yellow-300 backdrop-blur-sm">
          <div className="font-bold text-lg drop-shadow">{showBonus.message}</div>
          {showBonus.points > 0 && (
            <div className="text-sm font-semibold drop-shadow">+{showBonus.points} bonus points!</div>
          )}
        </div>
      </div>
    );
  };

  const PowerUpIndicators = () => (
    <div className="flex gap-2 mb-3">
      {shieldActive && (
        <div className="flex items-center gap-1 bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold shadow">
          <span>🛡️</span>
          <span>Shield: {Math.ceil(shieldTimer / 1000)}s</span>
        </div>
      )}
      {slowMotion && (
        <div className="flex items-center gap-1 bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-semibold shadow">
          <span>⏱️</span>
          <span>Slow: {Math.ceil(slowMotionTimer / 1000)}s</span>
        </div>
      )}
      {comboMultiplier > 1 && (
        <div className="flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold shadow">
          <span>2️⃣</span>
          <span>x{comboMultiplier}: {comboTimer}s</span>
        </div>
      )}
    </div>
  );

  const MainMenu = () => (
    <div className="flex flex-col items-center justify-center h-full gap-6 text-center">
      <div className="space-y-2 animate-fade-in">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 via-teal-500 to-cyan-500 bg-clip-text text-transparent drop-shadow">
          Fruit Catcher
        </h1>
        <p className="text-slate-600 max-w-xs text-sm">
          Catch delicious fruits, complete recipes, and avoid obstacles!
        </p>
      </div>
      
      <div className="bg-gradient-to-br from-white to-slate-50 p-6 rounded-2xl border border-slate-300 shadow-xl w-full max-w-xs backdrop-blur-sm">
        <div className="space-y-4">
          <button
            onClick={startGame}
            className="w-full px-6 py-3 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-lg shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 active:scale-95"
          >
            🎮 Play Game
          </button>
          
          <div className="text-center text-slate-600 text-sm">
            High Score: <span className="font-bold text-amber-600">{highScore}</span>
          </div>
          
          <div className="space-y-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="w-full px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-medium hover:bg-slate-200 transition-colors"
            >
              ⚙️ Settings
            </button>
            
            {showSettings && (
              <div className="space-y-2 p-3 bg-slate-50 rounded-lg border border-slate-200 animate-slide-down">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-700">Sound Effects</span>
                  <button
                    onClick={toggleSound}
                    className={`w-12 h-6 rounded-full transition-colors ${soundEnabled ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white transform transition-transform ${soundEnabled ? 'translate-x-7' : 'translate-x-1'}`}></div>
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-700">Show Tutorial</span>
                  <button
                    onClick={toggleTutorial}
                    className={`w-12 h-6 rounded-full transition-colors ${showTutorial ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white transform transition-transform ${showTutorial ? 'translate-x-7' : 'translate-x-1'}`}></div>
                  </button>
                </div>
              </div>
            )}
            
            <button
              onClick={() => setShowTutorial(true)}
              className="w-full px-4 py-2 rounded-lg bg-blue-100 text-blue-700 font-medium hover:bg-blue-200 transition-colors"
            >
              ❓ How to Play
            </button>
          </div>
        </div>
      </div>
      
      <div className="text-xs text-slate-500">
        <p>Made with 🍉🍊🍍🍌 • Have fun!</p>
      </div>
    </div>
  );

  const TutorialOverlay = () => (
    <div className="absolute inset-0 bg-black/70 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-gradient-to-br from-white to-slate-50 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-800">How to Play</h2>
          
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="text-2xl">🎮</div>
              <div>
                <div className="font-semibold text-slate-700">Controls</div>
                <div className="text-sm text-slate-600">Use arrow keys (← →) or click/touch to move the bowl</div>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="text-2xl">🍉</div>
              <div>
                <div className="font-semibold text-slate-700">Collect Fruits</div>
                <div className="text-sm text-slate-600">Catch falling fruits to earn points and complete recipes</div>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="text-2xl">⚠️</div>
              <div>
                <div className="font-semibold text-slate-700">Avoid Obstacles</div>
                <div className="text-sm text-slate-600">Dodge bombs 💣 and blades 🪚 or you'll lose!</div>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="text-2xl">📋</div>
              <div>
                <div className="font-semibold text-slate-700">Complete Recipes</div>
                <div className="text-sm text-slate-600">Gather specific fruit combos for bonus points!</div>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="text-2xl">⚡</div>
              <div>
                <div className="font-semibold text-slate-700">Power-ups</div>
                <div className="text-sm text-slate-600">Collect special items for shields, slow motion, and multipliers</div>
              </div>
            </div>
          </div>
          
          <button
            onClick={() => setShowTutorial(false)}
            className="w-full px-6 py-3 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold hover:scale-105 transition-transform"
          >
            Got it! Let's Play
          </button>
        </div>
      </div>
    </div>
  );

  const GameScreen = () => (
    <>
      <div className={`relative h-full overflow-hidden rounded-2xl bg-gradient-to-b from-sky-50 to-blue-100 border-2 ${glowEffect ? 'border-red-300 animate-pulse' : 'border-slate-300'} shadow-inner transition-all duration-300 ${screenShake ? 'animate-shake' : ''}`}>
        {/* Score effects */}
        {scoreEffects.map(effect => (
          <div
            key={effect.id}
            className="absolute font-bold text-lg animate-float-up"
            style={{
              left: `${effect.x}%`,
              top: `${effect.y}%`,
              transform: 'translate(-50%, -50%)'
            }}
          >
            <span className={effect.color + " drop-shadow-lg"}>{effect.text}</span>
          </div>
        ))}
        
        {/* Juice splashes (simulated) */}
        {items.filter(it => it.type === "fruit" && it.y > 85).map(it => (
          <div
            key={`splash-${it.id}`}
            className="absolute w-2 h-2 bg-current opacity-20 rounded-full animate-ping"
            style={{
              left: `${it.x}%`,
              top: `${92}%`,
              transform: 'translate(-50%, -50%)'
            }}
          ></div>
        ))}

        {/* Falling items with shadows */}
        {items.map((it) => {
          const itemAsset = fruits.find(f => f.emoji === it.emoji) || 
                           obstacles.find(o => o.emoji === it.emoji) || 
                           specialItems.find(s => s.emoji === it.emoji);
          return (
            <div
              key={it.id}
              className="absolute will-change-transform transition-transform duration-100 ease-linear"
              style={{ 
                left: `${it.x}%`, 
                top: `${it.y}%`,
                transform: 'translate(-50%, -50%)'
              }}
            >
              {/* Shadow */}
              <div className="absolute w-full h-full bg-black/20 blur-sm rounded-full translate-y-1"></div>
              {/* Item */}
              <div className={`${itemAsset?.size || 'text-2xl'} ${itemAsset?.color || 'text-gray-600'} relative drop-shadow-lg ${it.y > 85 ? 'animate-bounce' : ''}`}>
                {it.emoji}
              </div>
            </div>
          );
        })}

        {/* Bowl with effects */}
        <div className="absolute bottom-4 transition-all duration-150 ease-out" style={{ 
          left: `${bowlX}%`,
          transform: "translateX(-50%)"
        }}>
          {/* Shield effect */}
          {shieldActive && (
            <div className="absolute -top-2 -left-2 -right-2 -bottom-2 bg-blue-400/30 rounded-full animate-ping"></div>
          )}
          {/* Bowl */}
          <div className="text-4xl relative z-10 drop-shadow-xl">
            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-r from-emerald-400/20 to-teal-400/20 rounded-full blur-lg"></div>
              <div className="relative">🥣</div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Active Recipes Display */}
      <div className="mt-3">
        <div className="flex items-center justify-between mb-2">
          <div className="text-sm font-semibold text-slate-600">Active Recipes</div>
          <div className="text-xs text-slate-500">
            {activeRecipes.filter(r => r.completed).length}/{activeRecipes.length} completed
          </div>
        </div>
        <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
          {activeRecipes.length === 0 ? (
            <div className="text-center text-slate-400 text-sm py-4">
              Loading recipes...
            </div>
          ) : (
            activeRecipes.map(recipe => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))
          )}
        </div>
      </div>
      
      <PowerUpIndicators />
      <Instructions />
    </>
  );

  const GameOverScreen = () => (
    <div className="flex flex-col items-center justify-center h-full gap-6 text-center animate-fade-in">
      <div className="space-y-2">
        <h2 className="text-4xl font-bold text-red-600 drop-shadow">Game Over!</h2>
        <div className="text-6xl animate-bounce">💥</div>
      </div>
      
      <div className="bg-gradient-to-br from-white to-slate-50 p-6 rounded-2xl border border-slate-300 shadow-xl w-full max-w-xs">
        <div className="space-y-4">
          <div className="text-2xl font-bold text-slate-700">
            Score: <span className="text-emerald-600">{score}</span>
          </div>
          
          <div className="text-lg font-semibold text-slate-600">
            High Score: <span className="text-amber-600">{Math.max(score, highScore)}</span>
          </div>
          
          {score > highScore && (
            <div className="text-lg font-bold text-yellow-600 animate-pulse">
              🎉 New High Score! 🎉
            </div>
          )}
          
          <div className="text-sm text-slate-500">
            Time survived: {Math.floor(gameTime / 60)}:{String(gameTime % 60).padStart(2, '0')}
          </div>
          
          {activeRecipes.filter(r => r.completed).length > 0 && (
            <div className="pt-4 border-t border-slate-200">
              <div className="font-bold text-amber-700 mb-3 text-sm">🍹 Completed Recipes</div>
              <div className="space-y-2">
                {activeRecipes
                  .filter(r => r.completed)
                  .map(recipe => (
                    <div key={recipe.id} className="flex justify-between items-center bg-slate-50 p-2 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                          {recipe.emojis.map((emoji, idx) => (
                            <span key={idx} className="text-sm">{emoji}</span>
                          ))}
                        </div>
                        <span className="text-xs font-medium text-slate-700">{recipe.name}</span>
                      </div>
                      <span className="font-bold text-green-600 text-sm">+{recipe.reward}</span>
                    </div>
                  ))
                }
              </div>
            </div>
          )}
        </div>
      </div>
      
      <div className="flex gap-3">
        <button
          onClick={startGame}
          className="px-6 py-3 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
        >
          Play Again
        </button>
        <button
          onClick={() => setStarted(false)}
          className="px-6 py-3 rounded-full bg-slate-200 text-slate-700 font-bold hover:bg-slate-300 transition-colors"
        >
          Menu
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-100 via-emerald-100 to-cyan-100 flex items-center justify-center p-4">
      <div
        ref={containerRef}
        onClick={moveBowl}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="aspect-[9/16] w-full max-w-sm bg-gradient-to-b from-white/95 to-slate-50/95 rounded-3xl p-5 flex flex-col relative shadow-2xl border border-slate-300/50 touch-none backdrop-blur-sm"
        style={{ touchAction: 'none' }}
      >
        <BonusPopup />
        
        {showTutorial && <TutorialOverlay />}
        
        {!started && !gameOver ? (
          <MainMenu />
        ) : started && !gameOver ? (
          <>
            <ScoreDisplay />
            <FruitCounter />
            <GameScreen />
          </>
        ) : (
          <GameOverScreen />
        )}
      </div>
    </div>
  );
};

// Add custom animations to global styles (or use a CSS file)
const styles = `
@keyframes float-up {
  0% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -150%) scale(1.2); }
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
  20%, 40%, 60%, 80% { transform: translateX(5px); }
}

@keyframes fade-in {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes slide-down {
  from { opacity: 0; transform: translateY(-20px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-float-up {
  animation: float-up 1s ease-out forwards;
}

.animate-shake {
  animation: shake 0.5s ease-in-out;
}

.animate-fade-in {
  animation: fade-in 0.3s ease-out;
}

.animate-slide-down {
  animation: slide-down 0.3s ease-out;
}

.animate-pulse-slow {
  animation: pulse 2s ease-in-out infinite;
}
`;