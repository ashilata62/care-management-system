import React, { useState, useEffect } from 'react';
import { BookOpen, User, Sun, Moon, Heart, MessageCircle, AlertCircle, Save, CheckCircle2, ChevronDown, Check } from 'lucide-react';
import LiveClock from '../shared/LiveClock';

const RESIDENTS = [
  { id: 'r1', name: 'Margaret Smith',   room: '101' },
  { id: 'r2', name: 'Arthur Pendelton', room: '104' },
  { id: 'r3', name: 'Mary Green',       room: '105' },
  { id: 'r4', name: 'Eleanor Vance',    room: '106' },
  { id: 'r5', name: 'William Brown',    room: '108' }
];

const INITIAL_PASSPORT_STATE = {
  aboutMe: {
    nickname: '',
    hobbies: '',
    previousOccupation: '',
    familyMembers: '',
    pets: '',
    likes: '',
    dislikes: ''
  },
  routines: {
    morning: '',
    afternoon: '',
    evening: '',
    night: ''
  },
  communication: {
    preferredLanguage: 'English',
    hearingSightAids: '',
    howICommunicate: '',
    signsOfDistress: ''
  },
  // Original code:
  /*
  healthAndCare: {
    dietaryNeeds: '',
    mobility: '',
    allergies: '',
    dnacpr: 'No'
  }
  */
  // New code:
  healthAndCare: {
    dietaryNeeds: '',
    mobility: '',
    allergies: '',
    dnacpr: 'No',
    doctor: '',
    powerOfAttorney: '',
    nextOfKin: '',
    socialWorker: ''
  }
};

const CarePassport = () => {
  const [selectedResident, setSelectedResident] = useState(RESIDENTS[0].id);
  const [passportData, setPassportData] = useState(INITIAL_PASSPORT_STATE);
  const [activeTab, setActiveTab] = useState('about');
  const [isSaved, setIsSaved] = useState(false);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(`care_passport_${selectedResident}`);
    if (saved) {
      setPassportData(JSON.parse(saved));
    } else {
      setPassportData(INITIAL_PASSPORT_STATE);
    }
  }, [selectedResident]);

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem(`care_passport_${selectedResident}`, JSON.stringify(passportData));
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const updateSection = (section, field, value) => {
    setPassportData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  return (
    <div className="space-y-6 animate-fade-in p-1">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-purple-800 to-indigo-700 p-6 text-white shadow-md">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold tracking-tight flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-purple-300" />
            Resident Care Passport
          </h1>
          <p className="mt-1 text-xs text-indigo-100 font-medium">
            "All About Me" document containing essential routines, preferences, and communication needs.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white/10 rounded-xl p-1 backdrop-blur-sm border border-white/20">
          <User className="w-4 h-4 ml-2 text-white/70" />
          <select 
            value={selectedResident}
            onChange={(e) => setSelectedResident(e.target.value)}
            className="bg-transparent text-sm font-bold text-white border-none focus:ring-0 cursor-pointer w-48 pr-8"
          >
            {RESIDENTS.map(r => (
              <option key={r.id} value={r.id} className="text-slate-800">{r.name} (Room {r.room})</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Sidebar Navigation */}
        <div className="md:col-span-1 space-y-2">
          <button
            onClick={() => setActiveTab('about')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all text-left ${
              activeTab === 'about'
                ? 'bg-purple-500 text-white shadow-md'
                : 'glass-card text-slate-600 hover:bg-purple-50 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            <User className="w-4 h-4" /> About Me
          </button>
          <button
            onClick={() => setActiveTab('routines')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all text-left ${
              activeTab === 'routines'
                ? 'bg-purple-500 text-white shadow-md'
                : 'glass-card text-slate-600 hover:bg-purple-50 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            <Sun className="w-4 h-4" /> Daily Routines
          </button>
          <button
            onClick={() => setActiveTab('comm')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all text-left ${
              activeTab === 'comm'
                ? 'bg-purple-500 text-white shadow-md'
                : 'glass-card text-slate-600 hover:bg-purple-50 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            <MessageCircle className="w-4 h-4" /> Communication
          </button>
          <button
            onClick={() => setActiveTab('health')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all text-left ${
              activeTab === 'health'
                ? 'bg-purple-500 text-white shadow-md'
                : 'glass-card text-slate-600 hover:bg-purple-50 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            <Heart className="w-4 h-4" /> Health & Care
          </button>
        </div>

        {/* Form Content */}
        <div className="md:col-span-3">
          <form onSubmit={handleSave} className="glass-card rounded-2xl border border-slate-200/60 dark:border-slate-800/80 p-6 flex flex-col h-[calc(100vh-280px)] min-h-[500px]">
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-6">
              
              {activeTab === 'about' && (
                <div className="space-y-4 animate-fade-in">
                  <h2 className="text-lg font-extrabold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">About Me</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase">Preferred Name / Nickname</label>
                      <input 
                        type="text" 
                        value={passportData.aboutMe.nickname}
                        onChange={(e) => updateSection('aboutMe', 'nickname', e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-slate-900/50 dark:border-slate-700"
                        placeholder="What do I like to be called?"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase">Previous Occupation</label>
                      <input 
                        type="text" 
                        value={passportData.aboutMe.previousOccupation}
                        onChange={(e) => updateSection('aboutMe', 'previousOccupation', e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-slate-900/50 dark:border-slate-700"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase">Hobbies & Interests</label>
                    <textarea 
                      value={passportData.aboutMe.hobbies}
                      onChange={(e) => updateSection('aboutMe', 'hobbies', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-slate-900/50 dark:border-slate-700 h-20 resize-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase">Important Family/Friends</label>
                      <textarea 
                        value={passportData.aboutMe.familyMembers}
                        onChange={(e) => updateSection('aboutMe', 'familyMembers', e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-slate-900/50 dark:border-slate-700 h-20 resize-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase">Likes & Dislikes</label>
                      <textarea 
                        value={passportData.aboutMe.likes}
                        onChange={(e) => updateSection('aboutMe', 'likes', e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-slate-900/50 dark:border-slate-700 h-20 resize-none"
                        placeholder="Food, music, TV shows, etc."
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'routines' && (
                <div className="space-y-4 animate-fade-in">
                  <h2 className="text-lg font-extrabold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">Daily Routines</h2>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5"><Sun className="w-3.5 h-3.5 text-amber-500" /> Morning Routine</label>
                    <textarea 
                      value={passportData.routines.morning}
                      onChange={(e) => updateSection('routines', 'morning', e.target.value)}
                      placeholder="Wake up time, breakfast preferences, washing/dressing routine..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-slate-900/50 dark:border-slate-700 h-24 resize-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5"><Sun className="w-3.5 h-3.5 text-orange-500" /> Afternoon Routine</label>
                    <textarea 
                      value={passportData.routines.afternoon}
                      onChange={(e) => updateSection('routines', 'afternoon', e.target.value)}
                      placeholder="Naps, activities, lunch preferences..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-slate-900/50 dark:border-slate-700 h-24 resize-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5"><Moon className="w-3.5 h-3.5 text-indigo-500" /> Evening & Night Routine</label>
                    <textarea 
                      value={passportData.routines.evening}
                      onChange={(e) => updateSection('routines', 'evening', e.target.value)}
                      placeholder="Bedtime routine, sleeping habits, night checks..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-slate-900/50 dark:border-slate-700 h-24 resize-none"
                    />
                  </div>
                </div>
              )}

              {activeTab === 'comm' && (
                <div className="space-y-4 animate-fade-in">
                  <h2 className="text-lg font-extrabold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">Communication & Behavior</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase">Preferred Language</label>
                      <input 
                        type="text" 
                        value={passportData.communication.preferredLanguage}
                        onChange={(e) => updateSection('communication', 'preferredLanguage', e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-slate-900/50 dark:border-slate-700"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase">Hearing/Sight Aids</label>
                      <input 
                        type="text" 
                        value={passportData.communication.hearingSightAids}
                        onChange={(e) => updateSection('communication', 'hearingSightAids', e.target.value)}
                        placeholder="Glasses, hearing aids (L/R)..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-slate-900/50 dark:border-slate-700"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase">How I Communicate</label>
                    <textarea 
                      value={passportData.communication.howICommunicate}
                      onChange={(e) => updateSection('communication', 'howICommunicate', e.target.value)}
                      placeholder="Verbal, non-verbal cues, gestures, picture cards..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-slate-900/50 dark:border-slate-700 h-24 resize-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5 text-rose-500" /> Signs of Distress & Triggers</label>
                    <textarea 
                      value={passportData.communication.signsOfDistress}
                      onChange={(e) => updateSection('communication', 'signsOfDistress', e.target.value)}
                      placeholder="What upsets me and how to calm me down..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-slate-900/50 dark:border-slate-700 h-24 resize-none"
                    />
                  </div>
                </div>
              )}

              {activeTab === 'health' && (
                <div className="space-y-4 animate-fade-in">
                  <h2 className="text-lg font-extrabold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">Health, Care & EOL</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase">Mobility Status</label>
                      <input 
                        type="text" 
                        value={passportData.healthAndCare.mobility}
                        onChange={(e) => updateSection('healthAndCare', 'mobility', e.target.value)}
                        placeholder="Independent, Zimmer frame, Hoist..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-slate-900/50 dark:border-slate-700"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase text-rose-500">DNACPR Status</label>
                      <select 
                        value={passportData.healthAndCare.dnacpr}
                        onChange={(e) => updateSection('healthAndCare', 'dnacpr', e.target.value)}
                        className="w-full bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-4 py-2 font-bold text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 dark:bg-rose-900/20 dark:border-rose-800/50"
                      >
                        <option value="No">No - Full Resus</option>
                        <option value="Yes">Yes - Do Not Resuscitate</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase">Dietary Needs</label>
                    <textarea 
                      value={passportData.healthAndCare.dietaryNeeds}
                      onChange={(e) => updateSection('healthAndCare', 'dietaryNeeds', e.target.value)}
                      placeholder="Soft diet, allergies, thickener required..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-slate-900/50 dark:border-slate-700 h-20 resize-none"
                    />
                  </div>

                  {/* Dynamic inputs for Doctor, Power of Attorney, Next of Kin, and Social Worker */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase">GP / Doctor</label>
                      <input 
                        type="text" 
                        value={passportData.healthAndCare.doctor || ''}
                        onChange={(e) => updateSection('healthAndCare', 'doctor', e.target.value)}
                        placeholder="Dr Hancock"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-slate-900/50 dark:border-slate-700"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase">Power of Attorney</label>
                      <input 
                        type="text" 
                        value={passportData.healthAndCare.powerOfAttorney || ''}
                        onChange={(e) => updateSection('healthAndCare', 'powerOfAttorney', e.target.value)}
                        placeholder="Clive Smith"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-slate-900/50 dark:border-slate-700"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase">Next of Kin</label>
                      <input 
                        type="text" 
                        value={passportData.healthAndCare.nextOfKin || ''}
                        onChange={(e) => updateSection('healthAndCare', 'nextOfKin', e.target.value)}
                        placeholder="Ann Smith"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-slate-900/50 dark:border-slate-700"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase">Social Worker</label>
                      <input 
                        type="text" 
                        value={passportData.healthAndCare.socialWorker || ''}
                        onChange={(e) => updateSection('healthAndCare', 'socialWorker', e.target.value)}
                        placeholder="Jane Smith"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-slate-900/50 dark:border-slate-700"
                      />
                    </div>
                  </div>

                  {/* Original code:
                  <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100 dark:bg-indigo-900/10 dark:border-indigo-800/50">
                    <p className="text-xs font-bold text-indigo-700 dark:text-indigo-400 mb-1">Advanced Care Planning</p>
                    <p className="text-xs text-indigo-600/80 dark:text-indigo-400/80">
                      Ensure End of Life care wishes are recorded in the dedicated EOL module. This passport acts as a daily reference for care staff.
                    </p>
                  </div>
                  */}
                  {/* New code: */}
                  <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100 dark:bg-indigo-900/10 dark:border-indigo-800/50">
                    <p className="text-xs font-bold text-indigo-700 dark:text-indigo-400 mb-1">Advanced Care Planning</p>
                    <p className="text-xs text-indigo-600/80 dark:text-indigo-400/80">
                      Ensure End of Life care wishes are recorded in the dedicated EOL module. This passport acts as a daily reference for care staff.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center mt-auto">
              <LiveClock />
              <button 
                type="submit"
                className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2 rounded-xl font-bold text-sm transition-all shadow-md active:scale-95 flex items-center gap-2"
              >
                {isSaved ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                {isSaved ? 'Passport Saved' : 'Save Care Passport'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CarePassport;
