
import React, { useState } from 'react';
import { Search, MapPin, Truck, ExternalLink, Navigation, Locate } from 'lucide-react';
import { findLogistics } from '../services/geminiService';
import { GroundingChunk } from '../types';

const LogisticsMap: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('Mumbai, India');
  const [results, setResults] = useState<GroundingChunk[]>([]);
  const [aiMessage, setAiMessage] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) return;
    
    setLoading(true);
    setResults([]);
    
    const data = await findLogistics(location, searchQuery);
    
    setAiMessage(data.text);
    if (data.chunks) {
        setResults(data.chunks);
    }
    setLoading(false);
  };

  return (
    <div className="h-full md:h-[calc(100vh-8rem)] flex flex-col gap-6">
      <div className="flex justify-between items-end flex-shrink-0">
        <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-2">
                <Truck className="text-skill-accent"/> Logistics Network
            </h1>
            <p className="text-skill-500 mt-1">Real-time supply chain tracking & equipment procurement across India.</p>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-6 overflow-hidden">
        {/* Search & Results Panel */}
        <div className="w-full lg:w-1/3 bg-skill-800 border border-skill-700 rounded-xl flex flex-col overflow-hidden max-h-[400px] lg:max-h-full shrink-0">
            <div className="p-4 border-b border-skill-700 bg-skill-800 z-10">
                <form onSubmit={handleSearch} className="space-y-3">
                    <div className="relative">
                        <MapPin className="absolute left-3 top-3 text-skill-500" size={18} />
                        <input 
                            type="text" 
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            className="w-full bg-skill-900 border border-skill-600 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-skill-accent"
                            placeholder="Location (e.g. Mumbai, Delhi)"
                        />
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-3 text-skill-500" size={18} />
                        <input 
                            type="text" 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-skill-900 border border-skill-600 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-skill-accent"
                            placeholder="Find assets (e.g., 'Warehouses', 'Cold Storage')"
                        />
                    </div>
                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-skill-accent hover:bg-blue-600 text-white font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                        {loading ? 'Scanning Network...' : 'Search Network'}
                    </button>
                </form>
            </div>

            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-4">
                {aiMessage && (
                    <div className="bg-skill-900/50 p-3 rounded-lg border border-skill-700 text-sm text-skill-300 animate-in fade-in">
                         <div className="flex items-center gap-2 mb-2 text-purple-400 font-bold text-xs uppercase tracking-wider">
                            <Navigation size={12} /> AI Navigator
                        </div>
                        {aiMessage}
                    </div>
                )}

                {results.map((item, idx) => {
                    // Handle Google Maps Grounding structure
                    const mapData = item.maps;
                    if (!mapData) return null;

                    return (
                        <div key={idx} className="bg-skill-700/30 border border-skill-600 p-4 rounded-lg hover:bg-skill-700/50 transition-colors">
                            <div className="flex justify-between items-start">
                                <h3 className="font-bold text-white">{mapData.title}</h3>
                                <div className="bg-skill-accent/20 p-1.5 rounded text-skill-accent">
                                    <MapPin size={16} />
                                </div>
                            </div>
                            
                            {/* Render snippets if available */}
                            {mapData.placeAnswerSources?.[0]?.reviewSnippets?.[0]?.content && (
                                <p className="text-xs text-skill-400 mt-2 italic line-clamp-2">
                                    "{mapData.placeAnswerSources[0].reviewSnippets[0].content}"
                                </p>
                            )}

                            <a 
                                href={mapData.uri} 
                                target="_blank" 
                                rel="noreferrer"
                                className="mt-3 inline-flex items-center gap-1 text-xs text-skill-accent hover:underline"
                            >
                                View Location <ExternalLink size={12} />
                            </a>
                        </div>
                    );
                })}
                
                {!loading && results.length === 0 && !aiMessage && (
                    <div className="text-center text-skill-600 mt-10">
                        <Truck size={48} className="mx-auto mb-2 opacity-50" />
                        <p>Locate suppliers & assets across India.</p>
                    </div>
                )}
            </div>
        </div>

        {/* Map Visualization */}
        <div className="flex-1 bg-skill-900 border border-skill-700 rounded-xl relative overflow-hidden group min-h-[300px]">
            {/* Background Map - Using a dark themed abstract map that resembles a generic geo-interface */}
            <div className="absolute inset-0 bg-skill-900 flex items-center justify-center opacity-30">
               {/* Simplified SVG Map Representation of India Context */}
               <svg viewBox="0 0 800 600" className="w-full h-full text-skill-700 fill-current opacity-20">
                   <path d="M400,100 Q450,150 500,300 T400,550 Q300,450 350,200 T400,100" />
                   {/* This is abstract, using grid instead for tech feel */}
                   <defs>
                       <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                           <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1"/>
                       </pattern>
                   </defs>
                   <rect width="100%" height="100%" fill="url(#grid)" />
               </svg>
            </div>
             
            <div className="absolute inset-0" style={{
                backgroundImage: 'radial-gradient(circle, #334155 1px, transparent 1px)',
                backgroundSize: '30px 30px',
                opacity: 0.3
            }}></div>

            {/* Simulated Active Hubs */}
            <div className="absolute top-1/4 left-1/3 group-hover:scale-110 transition-transform cursor-pointer">
                <div className="w-3 h-3 bg-skill-accent rounded-full animate-ping absolute"></div>
                <div className="w-3 h-3 bg-skill-accent rounded-full relative border border-white"></div>
                <div className="absolute top-4 left-0 text-[10px] text-white bg-black/50 px-1 rounded whitespace-nowrap">Delhi Hub</div>
            </div>

            <div className="absolute bottom-1/3 left-1/4 group-hover:scale-110 transition-transform cursor-pointer">
                 <div className="w-3 h-3 bg-purple-500 rounded-full animate-ping delay-700 absolute"></div>
                 <div className="w-3 h-3 bg-purple-500 rounded-full relative border border-white"></div>
                 <div className="absolute top-4 left-0 text-[10px] text-white bg-black/50 px-1 rounded whitespace-nowrap">Mumbai Port</div>
            </div>

            <div className="absolute bottom-1/4 right-1/3 group-hover:scale-110 transition-transform cursor-pointer">
                 <div className="w-3 h-3 bg-green-500 rounded-full animate-ping delay-300 absolute"></div>
                 <div className="w-3 h-3 bg-green-500 rounded-full relative border border-white"></div>
                 <div className="absolute top-4 left-0 text-[10px] text-white bg-black/50 px-1 rounded whitespace-nowrap">Chennai Logistics</div>
            </div>


            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="bg-skill-900/90 backdrop-blur border border-skill-600 p-6 rounded-xl max-w-sm text-center shadow-2xl pointer-events-auto">
                    <Locate className="text-skill-accent w-10 h-10 mx-auto mb-3" />
                    <h3 className="text-xl font-bold text-white">India Operations Map</h3>
                    <p className="text-skill-400 text-sm mt-2">
                        SkillSync verifies physical supplier locations in real-time using satellite grounding across the Indian subcontinent.
                    </p>
                    <div className="mt-4 flex gap-2 justify-center flex-wrap">
                        <span className="px-2 py-1 bg-green-900/30 text-green-400 text-xs rounded border border-green-900">Active</span>
                        <span className="px-2 py-1 bg-blue-900/30 text-blue-400 text-xs rounded border border-blue-900">14 Hubs Connected</span>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default LogisticsMap;
