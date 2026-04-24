'use client';

import { useState, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Camera, Search, Edit3, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function FoodLoggerPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<'search' | 'vision' | 'manual'>('search');
  
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const [manualData, setManualData] = useState({ name: '', calories: '', protein: '', carbs: '', fat: '' });
  const [visionMoodImpact, setVisionMoodImpact] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;
    setLoading(true);
    try {
      const res = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${query}&search_simple=1&action=process&json=1&page_size=10`);
      const data = await res.json();
      setSearchResults(data.products || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const saveLog = async (foodData: any) => {
    if (!user) return;
    setLoading(true);
    setMessage('');
    
    try {
      // Get AI comment
      let comment = '';
      try {
        const commentRes = await fetch('/api/ai/food', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ foodName: foodData.name, calories: foodData.calories })
        });
        const commentData = await commentRes.json();
        comment = commentData.comment;
      } catch (err) { }

      const today = new Date().toISOString().split('T')[0];
      await addDoc(collection(db, 'users', user.uid, 'logs', today, 'entries'), {
        ...foodData,
        timestamp: new Date(),
        aiComment: comment
      });

      setMessage(comment || "Saved successfully!");
      setQuery('');
      setSearchResults([]);
      setManualData({ name: '', calories: '', protein: '', carbs: '', fat: '' });
    } catch (e) {
      setMessage("Failed to save log.");
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 5000);
    }
  };

  const handleSelectSearch = (item: any) => {
    saveLog({
      name: item.product_name || 'Unknown Log',
      calories: item.nutriments?.['energy-kcal_100g'] || 0,
      protein: item.nutriments?.['proteins_100g'] || 0,
      carbs: item.nutriments?.['carbohydrates_100g'] || 0,
      fat: item.nutriments?.['fat_100g'] || 0,
      source: 'search'
    });
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveLog({
      name: manualData.name,
      calories: Number(manualData.calories || 0),
      protein: Number(manualData.protein || 0),
      carbs: Number(manualData.carbs || 0),
      fat: Number(manualData.fat || 0),
      source: 'manual'
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setVisionMoodImpact('');
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64Str = (event.target?.result as string).split(',')[1];
      
      try {
        const res = await fetch('/api/ai/vision', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageBase64: base64Str, mimeType: file.type })
        });
        const aiData = await res.json();
        
        const logData = {
          name: aiData.foodName || 'Unknown AI Image',
          calories: aiData.calories || 0,
          protein: aiData.protein || 0,
          carbs: aiData.carbs || 0,
          fat: aiData.fat || 0,
          source: 'vision'
        };

        setVisionMoodImpact(aiData.moodImpact);
        await saveLog(logData);

      } catch (err) {
        console.error(err);
        setMessage("Failed to analyze image.");
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 pb-10">
      <h1 className="text-3xl font-bold">Log Food</h1>

      {message && (
        <div className="bg-primary/20 text-primary-foreground border border-primary/50 p-4 rounded-xl text-sm font-medium">
          ✨ {message}
        </div>
      )}
      
      {visionMoodImpact && (
        <div className="glass flex flex-col p-4 rounded-xl text-sm border-primary/30">
          <span className="text-primary font-semibold mb-1">🔮 AI Mood Impact:</span>
          <span>{visionMoodImpact}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex bg-white/5 rounded-xl p-1 shrink-0">
        <button onClick={() => setTab('search')} className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 ${tab === 'search' ? 'bg-white/10 shadow' : 'text-gray-400'}`}>
          <Search className="w-4 h-4" /> Search
        </button>
        <button onClick={() => setTab('vision')} className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 ${tab === 'vision' ? 'bg-white/10 shadow' : 'text-gray-400'}`}>
          <Camera className="w-4 h-4" /> Snap
        </button>
        <button onClick={() => setTab('manual')} className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 ${tab === 'manual' ? 'bg-white/10 shadow' : 'text-gray-400'}`}>
          <Edit3 className="w-4 h-4" /> Manual
        </button>
      </div>

      <div className="glass-card p-6 min-h-[300px]">
        {tab === 'search' && (
          <div className="flex flex-col gap-4">
            <form onSubmit={handleSearch} className="flex gap-2">
              <input 
                type="text" 
                className="flex-1 bg-background border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-colors text-foreground"
                placeholder="Search Open Food Facts..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
              <Button type="submit" isLoading={loading} className="px-4">Go</Button>
            </form>
            
            <div className="flex flex-col gap-2 mt-4">
              {searchResults.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectSearch(item)}
                  className="p-3 bg-white/5 hover:bg-white/10 rounded-xl text-left flex justify-between items-center transition"
                >
                  <span className="font-medium truncate mr-2">{item.product_name || 'Unnamed Food'}</span>
                  <span className="text-sm text-primary shrink-0">{item.nutriments?.['energy-kcal_100g'] || 0} kcal</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'vision' && (
          <div className="flex flex-col items-center justify-center gap-4 py-10">
            <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4">
              <Camera className="w-10 h-10" />
            </div>
            <p className="text-center text-muted-foreground mb-4">
              Upload a picture of your food and our AI will estimate its macros and <strong>mood impact</strong>.
            </p>
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleFileUpload}
            />
            <Button 
              onClick={() => fileInputRef.current?.click()} 
              isLoading={loading}
              className="w-full"
            >
              Select Image
            </Button>
          </div>
        )}

        {tab === 'manual' && (
          <form onSubmit={handleManualSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs uppercase text-muted-foreground mb-1">Food Name</label>
              <input type="text" required value={manualData.name} onChange={e => setManualData({...manualData, name: e.target.value})} className="w-full bg-background border border-white/10 rounded-xl px-4 py-3" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase text-muted-foreground mb-1">Calories</label>
                <input type="number" required value={manualData.calories} onChange={e => setManualData({...manualData, calories: e.target.value})} className="w-full bg-background border border-white/10 rounded-xl px-4 py-3" />
              </div>
              <div>
                <label className="block text-xs uppercase text-muted-foreground mb-1">Protein (g)</label>
                <input type="number" required value={manualData.protein} onChange={e => setManualData({...manualData, protein: e.target.value})} className="w-full bg-background border border-white/10 rounded-xl px-4 py-3" />
              </div>
              <div>
                <label className="block text-xs uppercase text-muted-foreground mb-1">Carbs (g)</label>
                <input type="number" required value={manualData.carbs} onChange={e => setManualData({...manualData, carbs: e.target.value})} className="w-full bg-background border border-white/10 rounded-xl px-4 py-3" />
              </div>
              <div>
                <label className="block text-xs uppercase text-muted-foreground mb-1">Fat (g)</label>
                <input type="number" required value={manualData.fat} onChange={e => setManualData({...manualData, fat: e.target.value})} className="w-full bg-background border border-white/10 rounded-xl px-4 py-3" />
              </div>
            </div>
            <Button type="submit" isLoading={loading} className="mt-4">Log Food</Button>
          </form>
        )}
      </div>
    </div>
  );
}
