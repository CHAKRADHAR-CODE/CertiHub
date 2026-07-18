import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Briefcase, Users, Zap, Star, Filter, ExternalLink, MapPin } from 'lucide-react';
import axios from 'axios';
import { auth } from '../firebase/firebase';
import { toast } from 'react-hot-toast';
import { Link } from 'react-router-dom';

const RecruiterDashboard = () => {
  const [talents, setTalents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({ category: 'All', minSkills: 0 });

  const fetchTalents = async () => {
    try {
      const token = await auth.currentUser?.getIdToken();
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/recruiter/talents`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTalents(res.data);
    } catch (err) {
      toast.error("Failed to fetch talent pool");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTalents();
  }, []);

  const filteredTalents = talents.filter(t => {
    const matchesQuery = t.name.toLowerCase().includes(query.toLowerCase()) || 
                         t.skills.some(s => s.toLowerCase().includes(query.toLowerCase()));
    const matchesCategory = filters.category === 'All' || t.category === filters.category;
    return matchesQuery && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <header className="mb-12">
        <div className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-brand-600 mb-2">
          <Zap className="w-4 h-4" />
          Talent Discovery Engine
        </div>
        <h1 className="text-5xl font-black text-slate-950 dark:text-white">Hire Verified Talent</h1>
        <p className="text-slate-500 mt-2 font-medium max-w-2xl">
          Search through our pool of verified students with AI-extracted skill profiles.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full lg:w-64 space-y-8">
          <div className="glass-card p-6 rounded-[2rem]">
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
              <Filter className="w-4 h-4" /> Filters
            </h3>
            
            <div className="space-y-6">
              <div>
                <label className="text-xs font-black text-slate-900 dark:text-white block mb-3">Domain</label>
                <select 
                  className="w-full bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm font-medium"
                  value={filters.category}
                  onChange={(e) => setFilters({...filters, category: e.target.value})}
                >
                  <option>All</option>
                  <option>Technical</option>
                  <option>Creative</option>
                  <option>Business</option>
                </select>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Talent Feed */}
        <div className="flex-1">
          <div className="relative mb-8">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="text"
              placeholder="Search by name or skill (e.g. 'React', 'Python')..."
              className="w-full pl-14 pr-6 py-4 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl text-lg font-medium focus:ring-4 ring-brand-500/10 transition shadow-sm"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <AnimatePresence>
              {loading ? (
                [...Array(4)].map((_, i) => (
                  <div key={i} className="h-64 glass-card rounded-[2.5rem] animate-pulse" />
                ))
              ) : filteredTalents.map(talent => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={talent.id}
                  className="glass-card p-8 rounded-[2.5rem] hover:border-brand-500/30 transition group"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-brand-100 dark:bg-brand-900/20 text-brand-600 rounded-2xl flex items-center justify-center text-xl font-black">
                        {talent.name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="text-xl font-black text-slate-900 dark:text-white">{talent.name}</h4>
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                          <MapPin className="w-3 h-3" /> {talent.college || 'Remote'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-900/20 text-amber-600 px-3 py-1 rounded-full text-[10px] font-black tracking-widest">
                      <Star className="w-3 h-3 fill-current" /> TOP TALENT
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-8">
                    {talent.skills.slice(0, 5).map(skill => (
                      <span key={skill} className="px-3 py-1.5 bg-slate-50 dark:bg-white/5 text-[11px] font-black text-slate-600 dark:text-slate-400 rounded-lg border border-slate-100 dark:border-white/5">
                        {skill}
                      </span>
                    ))}
                    {talent.skills.length > 5 && (
                      <span className="px-3 py-1.5 text-[11px] font-black text-slate-400">
                        +{talent.skills.length - 5} more
                      </span>
                    )}
                  </div>

                  <Link 
                    to={`/user/${talent.username}`}
                    className="w-full flex items-center justify-center gap-2 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl text-sm font-black hover:scale-[1.02] active:scale-95 transition"
                  >
                    View Verified Portfolio <ExternalLink className="w-4 h-4" />
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {!loading && filteredTalents.length === 0 && (
            <div className="text-center py-20 bg-slate-50 dark:bg-white/5 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-white/10">
              <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 font-black">No matching talent found.</p>
              <button onClick={() => {setQuery(''); setFilters({category: 'All'})}} className="text-brand-600 text-sm font-bold mt-2">Clear all filters</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecruiterDashboard;
