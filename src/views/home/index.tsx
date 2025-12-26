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
  type: "fruit" | "bomb" | "blade";
  emoji: string;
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

const GameSandbox: FC = () => {
  // Game state
  const [started, setStarted] = React.useState(false);
  const [gameOver, setGameOver] = React.useState(false);
  const [score, setScore] = React.useState(0);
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
  
  // Game settings
  const fruitSpeed = 0.04; // Slower speed (was 0.15)
  const spawnRate = 0.12; // Slightly lower spawn rate for smoother gameplay

  // Game assets
  const fruits = [
    { emoji: "🍉", name: "Watermelon", color: "text-red-500", size: "text-3xl" },
    { emoji: "🍊", name: "Orange", color: "text-orange-500", size: "text-2xl" },
    { emoji: "🍍", name: "Pineapple", color: "text-yellow-600", size: "text-3xl" },
    { emoji: "🍌", name: "Banana", color: "text-yellow-400", size: "text-2xl" },
  ];
  
  const obstacles = [
    { type: "bomb" as const, emoji: "💣", color: "text-gray-700", size: "text-2xl" },
    { type: "blade" as const, emoji: "🪚", color: "text-gray-600", size: "text-2xl" },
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

  // Update refs when state changes
  React.useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  React.useEffect(() => {
    gameActiveRef.current = { started, gameOver };
  }, [started, gameOver]);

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
    }
  }, [started, gameOver]);

  // Optimized game loop using requestAnimationFrame
  React.useEffect(() => {
    if (!started || gameOver) return;

    const updateGame = (currentTime: number) => {
      if (!gameActiveRef.current.started || gameActiveRef.current.gameOver) return;

      const deltaTime = currentTime - lastTimeRef.current;
      lastTimeRef.current = currentTime;
      
      // Update items with slower, smoother movement
      setItems(prev => {
        const moveDistance = fruitSpeed * Math.min(deltaTime, 32); // Cap deltaTime for consistency
        
        return prev
          .map(it => ({ 
            ...it, 
            y: it.y + moveDistance 
          }))
          .filter(it => it.y < 100);
      });

      // Spawn new items at controlled rate
      if (Math.random() < spawnRate) {
        const isObstacle = Math.random() < 0.25;
        const fruit = fruits[Math.floor(Math.random() * fruits.length)];
        const item = isObstacle
          ? obstacles[Math.floor(Math.random() * obstacles.length)]
          : { type: "fruit" as const, emoji: fruit.emoji, size: fruit.size };

        setItems(prev => [
          ...prev,
          {
            id: Date.now() + Math.random(),
            x: Math.random() * 80 + 10,
            y: 0,
            type: item.type,
            emoji: item.emoji,
          },
        ]);
      }

      animationFrameRef.current = requestAnimationFrame(updateGame);
    };

    animationFrameRef.current = requestAnimationFrame(updateGame);
    
    return () => {
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, [started, gameOver]);

  // Optimized collision detection with smaller catchment area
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
                    setScore(s => s + recipe.reward);
                    setShowBonus({
                      message: `${recipe.name} Complete!`,
                      points: recipe.reward
                    });
                    setTimeout(() => setShowBonus(null), 2000);
                    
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
          } else {
            setGameOver(true);
            setStarted(false);
            setItems([]);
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
  };

  const moveBowl = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!started || gameOver) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    setBowlX(Math.max(10, Math.min(90, x)));
  };

  // UI Components
  const Instructions = () => (
    <div className="text-xs text-slate-500 text-center py-2">
      <p className="mb-1">← → or A/D keys to move</p>
      <p>Click/touch to move directly</p>
    </div>
  );

  const ScoreDisplay = () => (
    <div className="flex justify-between items-center mb-4">
      <div className="text-lg font-bold text-slate-800 bg-white/90 px-4 py-2 rounded-xl shadow-md border border-slate-200">
        Score: <span className="text-emerald-600">{score}</span>
      </div>
      <div className="text-lg font-bold text-slate-800 bg-white/90 px-4 py-2 rounded-xl shadow-md border border-slate-200">
        🥣 Fruit Bowl
      </div>
    </div>
  );

  const FruitCounter = () => (
    <div className="mb-3 p-3 bg-white/90 rounded-xl border border-slate-200 shadow-sm">
      <div className="text-sm font-semibold text-slate-600 mb-2 text-center">Collected Fruits</div>
      <div className="grid grid-cols-4 gap-2">
        {fruits.map(fruit => (
          <div key={fruit.emoji} className="flex flex-col items-center p-2 bg-slate-50 rounded-lg">
            <span className={`${fruit.size} ${fruit.color} mb-1`}>{fruit.emoji}</span>
            <span className="text-xs font-semibold text-slate-600">{fruit.name}</span>
            <span className="text-sm font-bold text-slate-800 mt-1 bg-white px-2 py-1 rounded-full min-w-[28px]">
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
      <div className={`p-3 rounded-xl ${recipeData?.color} border ${recipeData?.borderColor} shadow-sm transition-all duration-300 ${recipe.completed ? 'opacity-90' : ''}`}>
        <div className="flex justify-between items-start mb-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className={`font-bold text-sm ${recipe.completed ? 'text-green-700' : 'text-slate-700'}`}>
                {recipe.name}
              </span>
              <div className="flex gap-1">
                {recipe.emojis.map((emoji, idx) => (
                  <span key={idx} className="text-base">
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
                
                <div className="w-full bg-slate-200 rounded-full h-1.5 mb-1 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-emerald-400 to-teal-500 h-1.5 rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
                <div className="text-xs text-slate-500 text-center">
                  {currentProgress}/{totalRequired}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2 text-green-600 font-semibold text-sm bg-green-50 px-2 py-1 rounded">
                <span className="text-base">✓</span>
                <span>Complete! +{recipe.reward} points</span>
              </div>
            )}
          </div>
          
          <div className={`font-bold text-lg ${recipe.completed ? 'text-green-600' : 'text-amber-600'}`}>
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
        <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-6 py-3 rounded-full shadow-lg border-2 border-yellow-300">
          <div className="font-bold text-lg">🎉 {showBonus.message}</div>
          <div className="text-sm font-semibold">+{showBonus.points} bonus points!</div>
        </div>
      </div>
    );
  };

  const StartScreen = () => (
    <div className="flex flex-col items-center justify-center h-full gap-6 text-center">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-800 bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
          Fruit Catcher
        </h1>
        <p className="text-slate-600 max-w-xs text-sm">
          Catch fruits, complete recipes for bonuses, and avoid dangerous obstacles!
        </p>
      </div>
      
      <div className="bg-gradient-to-r from-emerald-50 to-cyan-50 p-4 rounded-xl border border-emerald-200 w-full">
        <div className="font-bold text-emerald-700 mb-3 text-center text-sm">🎯 Recipe Bonuses</div>
        <div className="space-y-2">
          {recipes.slice(0, 2).map(recipe => (
            <div key={recipe.id} className="flex justify-between items-center bg-white/80 p-2 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  {recipe.emojis.map((emoji, idx) => (
                    <span key={idx} className="text-base">{emoji}</span>
                  ))}
                </div>
                <span className="text-xs font-medium text-slate-700">{recipe.name}</span>
              </div>
              <span className="font-bold text-emerald-600 text-sm bg-emerald-100 px-2 py-1 rounded">
                +{recipe.reward}
              </span>
            </div>
          ))}
        </div>
      </div>
      
      <button
        onClick={startGame}
        className="px-8 py-3 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-lg shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
      >
        Start Game
      </button>
      <Instructions />
    </div>
  );

  const GameScreen = () => (
    <>
      <div className="relative h-full overflow-hidden rounded-2xl bg-gradient-to-b from-sky-50 to-blue-100 border border-slate-300 shadow-inner">
        {items.map((it) => {
          const itemAsset = fruits.find(f => f.emoji === it.emoji) || obstacles.find(o => o.emoji === it.emoji);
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
              <div className={`${itemAsset?.size || 'text-2xl'} ${itemAsset?.color || 'text-gray-600'}`}>
                {it.emoji}
              </div>
            </div>
          );
        })}

        {/* Bowl */}
        <div className="absolute bottom-4 transition-all duration-150 ease-out" style={{ 
          left: `${bowlX}%`,
          transform: "translateX(-50%)"
        }}>
          <div className="text-4xl animate-pulse-slow">
            🥣
          </div>
        </div>
      </div>
      
      {/* Active Recipes Display */}
      <div className="mt-3">
        <div className="flex items-center justify-between mb-2">
          <div className="text-sm font-semibold text-slate-600">Active Recipes</div>
          <div className="text-xs text-slate-500">
            {activeRecipes.filter(r => r.completed).length}/{activeRecipes.length} done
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
      
      <Instructions />
    </>
  );

  const GameOverScreen = () => (
    <div className="flex flex-col items-center justify-center h-full gap-6 text-center">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-red-600">Game Over!</h2>
        <div className="text-6xl animate-bounce">💥</div>
      </div>
      
      <div className="text-xl font-bold text-slate-700 bg-white/90 px-6 py-3 rounded-xl border border-slate-200">
        Final Score: <span className="text-emerald-600">{score}</span>
      </div>
      
      {activeRecipes.filter(r => r.completed).length > 0 && (
        <div className="bg-gradient-to-r from-amber-50 to-yellow-50 p-4 rounded-xl border border-amber-200 w-full">
          <div className="font-bold text-amber-700 mb-3 text-sm">🍹 Completed Recipes</div>
          <div className="space-y-2">
            {activeRecipes
              .filter(r => r.completed)
              .map(recipe => (
                <div key={recipe.id} className="flex justify-between items-center bg-white/80 p-2 rounded-lg">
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
      
      <button
        onClick={startGame}
        className="px-8 py-3 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-lg shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
      >
        Play Again
      </button>
      <Instructions />
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-emerald-50 flex items-center justify-center p-4">
      <div
        ref={containerRef}
        onClick={moveBowl}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="aspect-[9/16] w-full max-w-sm bg-gradient-to-b from-white to-slate-50 rounded-3xl p-5 flex flex-col relative shadow-xl border border-slate-300 touch-none"
        style={{ touchAction: 'none' }}
      >
        <BonusPopup />
        
        <ScoreDisplay />
        
        {!started && !gameOver ? (
          <StartScreen />
        ) : started && !gameOver ? (
          <>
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