
import React, { useState, useCallback } from 'react';
import { Artist, Recommendation } from './types';
import { getRecommendations } from './services/geminiService';
import ArtistInput from './components/ArtistInput';
import RecommendationCard from './components/RecommendationCard';

const MAX_ARTISTS = 8;

const App: React.FC = () => {
  const [artists, setArtists] = useState<Artist[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addArtist = useCallback((name: string) => {
    setArtists(prev => [
      ...prev,
      { id: Math.random().toString(36).substr(2, 9), name }
    ]);
  }, []);

  const removeArtist = useCallback((id: string) => {
    setArtists(prev => prev.filter(a => a.id !== id));
  }, []);

  const handleDiscover = async () => {
    if (artists.length === 0) return;
    
    setLoading(true);
    setError(null);
    setRecommendations([]);

    try {
      const result = await getRecommendations(artists);
      setRecommendations(result.recommendations);
    } catch (err) {
      setError("Something went wrong while hunting for hidden gems. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setArtists([]);
    setRecommendations([]);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 selection:bg-indigo-500/30">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-fuchsia-600/10 blur-[120px] rounded-full"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-12 flex flex-col items-center">
        <header className="text-center mb-16 space-y-4 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium mb-4">
            <i className="fa-solid fa-compact-disc animate-spin-slow"></i>
            <span>AI-Powered Music Discovery</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight">
            Undercurrents
          </h1>
          <p className="text-slate-400 text-lg md:text-xl font-medium">
            Discover lesser-known artists that resonate with your unique musical taste.
          </p>
        </header>

        <main className="w-full max-w-4xl space-y-12">
          <section className="space-y-8">
            <ArtistInput
              artists={artists}
              onAdd={addArtist}
              onRemove={removeArtist}
              maxArtists={MAX_ARTISTS}
            />

            <div className="flex justify-center pt-4">
              <button
                onClick={handleDiscover}
                disabled={artists.length === 0 || loading}
                className={`
                  relative overflow-hidden group px-10 py-5 rounded-2xl font-bold text-xl transition-all shadow-2xl shadow-indigo-500/20
                  ${artists.length === 0 || loading 
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700' 
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white active:scale-95'}
                `}
              >
                <div className="relative flex items-center gap-3">
                  {loading ? (
                    <>
                      <i className="fa-solid fa-spinner animate-spin"></i>
                      <span>Analyzing Soundscapes...</span>
                    </>
                  ) : (
                    <>
                      <span>Discover Hidden Gems</span>
                      <i className="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                    </>
                  )}
                </div>
              </button>
            </div>
          </section>

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-400 rounded-2xl flex items-center gap-3">
              <i className="fa-solid fa-circle-exclamation"></i>
              <p>{error}</p>
            </div>
          )}

          {loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-50 pointer-events-none">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-slate-800/20 h-64 rounded-3xl animate-pulse"></div>
              ))}
            </div>
          )}

          {recommendations.length > 0 && !loading && (
            <section className="space-y-8 py-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
              <div className="flex items-center justify-between border-b border-slate-700/50 pb-4">
                <h2 className="text-3xl font-bold text-white">Your New Underground Hits</h2>
                <button 
                  onClick={reset}
                  className="text-slate-500 hover:text-white transition-colors text-sm font-medium"
                >
                  <i className="fa-solid fa-rotate-left mr-2"></i> Start Over
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {recommendations.map((rec, index) => (
                  <RecommendationCard key={rec.name} recommendation={rec} index={index} />
                ))}
              </div>
              
              <footer className="text-center pt-12 pb-8 border-t border-slate-800">
                <p className="text-slate-500 text-sm">
                  Found something you liked? Take these names to your favorite streaming service.
                </p>
              </footer>
            </section>
          )}
        </main>
      </div>

      <style>{`
        .animate-spin-slow {
          animation: spin 8s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default App;
