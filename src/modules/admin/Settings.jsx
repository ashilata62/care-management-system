
import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  ShieldCheck,
  Bell,
  Save,
  Sparkles,
  Lock,
  Eye,
  Camera,
  Clock
} from 'lucide-react';

const Settings = () => {
  // const { employees, activeEmployeeId, updateEmployee } = useApp();
  // const { employees, activeEmployeeId, updateEmployee, rotaTargets, updateRotaTarget } = useApp();
  const { employees, activeEmployeeId, updateEmployee, rotaTargets, updateRotaTarget, shiftTimings, updateShiftTimings } = useApp();
  const currentEmp = employees.find(e => e.id === activeEmployeeId) || employees[0];

  // Profile Form States
  const [name, setName] = useState(currentEmp.name || '');
  const [dob, setDob] = useState(currentEmp.dob || '');
  const [email, setEmail] = useState(currentEmp.email || '');
  const [phone, setPhone] = useState(currentEmp.phone || '');
  const [address, setAddress] = useState(currentEmp.address || '');
  const [emergencyContact, setEmergencyContact] = useState(currentEmp.emergencyContact || '');
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null); // 'success' or null

  // System Settings States
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifPush, setNotifPush] = useState(true);
  const [notifSms, setNotifSms] = useState(false);

  // Rota Target States
  const [careDayTarget, setCareDayTarget] = useState(rotaTargets?.["Care Staff Day"] || 3);
  const [careNightTarget, setCareNightTarget] = useState(rotaTargets?.["Care Staff Night"] || 2);
  const [cookTarget, setCookTarget] = useState(rotaTargets?.["Cook"] || 1);
  const [domesticTarget, setDomesticTarget] = useState(rotaTargets?.["Domestic"] || 1);
  const [isSavingTargets, setIsSavingTargets] = useState(false);
  const [saveTargetsStatus, setSaveTargetsStatus] = useState(null);

  // Shift Timings States
  const [careDayStart, setCareDayStart] = useState(shiftTimings?.careDayStart || "07:00");
  const [careDayEnd, setCareDayEnd] = useState(shiftTimings?.careDayEnd || "19:00");
  const [careNightStart, setCareNightStart] = useState(shiftTimings?.careNightStart || "19:00");
  const [careNightEnd, setCareNightEnd] = useState(shiftTimings?.careNightEnd || "07:00");
  const [isSavingTimings, setIsSavingTimings] = useState(false);
  const [saveTimingsStatus, setSaveTimingsStatus] = useState(null);

  const handleSaveTimings = (e) => {
    e.preventDefault();
    setIsSavingTimings(true);
    setTimeout(() => {
      updateShiftTimings({
        careDayStart,
        careDayEnd,
        careNightStart,
        careNightEnd
      });
      setIsSavingTimings(false);
      setSaveTimingsStatus('success');
      setTimeout(() => setSaveTimingsStatus(null), 3000);
    }, 500);
  };

  const handleSaveTargets = (e) => {
    e.preventDefault();
    setIsSavingTargets(true);
    setTimeout(() => {
      updateRotaTarget("Care Staff Day", careDayTarget);
      updateRotaTarget("Care Staff Night", careNightTarget);
      updateRotaTarget("Cook", cookTarget);
      updateRotaTarget("Domestic", domesticTarget);
      setIsSavingTargets(false);
      setSaveTargetsStatus('success');
      setTimeout(() => setSaveTargetsStatus(null), 3000);
    }, 500);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setIsSaving(true);

    // Simulate save network speed
    setTimeout(() => {
      updateEmployee(currentEmp.id, {
        name,
        dob,
        email,
        phone,
        address,
        emergencyContact
      });
      setIsSaving(false);
      setSaveStatus('success');

      // Auto clear toast status after 3 seconds
      setTimeout(() => setSaveStatus(null), 3000);
    }, 800);
  };

  return (
    <div className="space-y-6 animate-fade-in p-2 max-w-4xl mx-auto">

      {/* Page Title */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
          System Settings & Preferences
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Manage your personal profile details, notification preferences, and account security.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">

        {/* Left Column: Profile Card Preview */}
        <div className="md:col-span-1 space-y-6">
          <div className="glass-card rounded-3xl p-5 text-center relative overflow-hidden flex flex-col items-center border border-slate-200/60 dark:border-slate-800/80">
            {/* Ambient Background decoration */}
            <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-brand-600 to-indigo-600 opacity-90 z-0" />

            <div className="relative mt-8 z-10">
              <img
                src={currentEmp.photo}
                alt={currentEmp.name}
                className="h-24 w-24 rounded-full border-4 border-white dark:border-slate-900 object-cover shadow-md"
              />
              <button className="absolute bottom-0 right-0 h-7 w-7 bg-brand-600 text-white rounded-full flex items-center justify-center hover:bg-brand-500 shadow border border-white dark:border-slate-900 transition-all">
                <Camera className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-4 relative z-10 w-full">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white leading-tight">
                {currentEmp.name}
              </h3>
              <p className="text-[11px] text-slate-500 font-semibold mt-0.5">{currentEmp.title}</p>

              <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-indigo-50/80 px-2.5 py-0.5 text-[9px] font-bold text-brand-700 dark:bg-brand-950/40 dark:text-brand-400">
                <Sparkles className="h-2.5 w-2.5" />
                <span>Reference ID: {currentEmp.id}</span>
              </div>
            </div>

            <div className="w-full border-t border-slate-100 dark:border-slate-800 mt-5 pt-4 text-left text-xs space-y-2.5">
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Account Status</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                  <span>{currentEmp.status || 'Active'}</span>
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Department Role</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">{currentEmp.group || 'Clinical Care'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Join Date</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">{currentEmp.startDate || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Quick Security Status Mockup */}
          <div className="glass-card rounded-3xl p-5 space-y-4 border border-slate-200/60 dark:border-slate-800/80">
            <h4 className="font-bold text-xs flex items-center gap-1.5 border-b pb-2 dark:border-slate-800 text-slate-800 dark:text-slate-100">
              <ShieldCheck className="h-4 w-4 text-brand-500" />
              <span>Security & Access</span>
            </h4>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200">Two-Factor Auth</p>
                  <p className="text-[10px] text-slate-400">Enhance your session safety</p>
                </div>
                <button className="h-5 px-2 rounded-lg bg-slate-150 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                  Enable
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200">Roster Pin Lock</p>
                  <p className="text-[10px] text-slate-400">Lock tablet views automatically</p>
                </div>
                <button className="h-5 px-2 rounded-lg bg-emerald-50 text-[10px] font-bold text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400">
                  Active
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Update Details Forms */}
        <div className="md:col-span-2 space-y-6">

          {/* Profile Edit Panel */}
          <div className="glass-card rounded-3xl p-5 md:p-6 space-y-5 border border-slate-200/60 dark:border-slate-800/80">
            <h3 className="font-bold text-sm flex items-center gap-1.5 border-b pb-3 dark:border-slate-800 text-slate-855 dark:text-slate-100">
              <User className="h-4 w-4 text-brand-500" />
              <span>Personal Information Update</span>
            </h3>

            <form onSubmit={handleSaveProfile} className="grid gap-4 sm:grid-cols-2 text-xs">

              <div className="space-y-1.5 sm:col-span-1">
                <label className="font-bold text-slate-505 block uppercase text-[10px]">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Sarah Jenkins"
                    className="h-11 md:h-9 w-full text-sm md:text-xs rounded-xl border border-slate-200 bg-slate-55 pl-9 pr-3 outline-none focus:border-brand-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5 sm:col-span-1">
                <label className="font-bold text-slate-505 block uppercase text-[10px]">Date of Birth</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="h-11 md:h-9 w-full text-sm md:text-xs rounded-xl border border-slate-200 bg-slate-55 pl-9 pr-3 outline-none focus:border-brand-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5 sm:col-span-1">
                <label className="font-bold text-slate-505 block uppercase text-[10px]">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="sarah.jenkins@swan-care.co.uk"
                    className="h-11 md:h-9 w-full text-sm md:text-xs rounded-xl border border-slate-200 bg-slate-55 pl-9 pr-3 outline-none focus:border-brand-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5 sm:col-span-1">
                <label className="font-bold text-slate-505 block uppercase text-[10px]">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+44 7700 900077"
                    className="h-11 md:h-9 w-full text-sm md:text-xs rounded-xl border border-slate-200 bg-slate-55 pl-9 pr-3 outline-none focus:border-brand-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="font-bold text-slate-505 block uppercase text-[10px]">Home Address</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="24 Maple Drive, Birmingham, B12 6XY"
                    className="h-11 md:h-9 w-full text-sm md:text-xs rounded-xl border border-slate-200 bg-slate-55 pl-9 pr-3 outline-none focus:border-brand-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="font-bold text-slate-505 block uppercase text-[10px]">Emergency Contact Roster Reference</label>
                <div className="relative">
                  <ShieldCheck className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    placeholder="David Jenkins (Spouse) - +44 7700 900088"
                    className="h-11 md:h-9 w-full text-sm md:text-xs rounded-xl border border-slate-200 bg-slate-55 pl-9 pr-3 outline-none focus:border-brand-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-4 mb-3">Payroll / Bank Details</h4>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-505 block uppercase text-[10px]">Bank Account No.</label>
                    <input type="text" placeholder="8-digit account number" className="h-11 md:h-9 w-full text-sm md:text-xs rounded-xl border border-slate-200 bg-slate-55 px-3 outline-none focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white" />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-505 block uppercase text-[10px]">Sort Code</label>
                    <input type="text" placeholder="00-00-00" className="h-11 md:h-9 w-full text-sm md:text-xs rounded-xl border border-slate-200 bg-slate-55 px-3 outline-none focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white" />
                  </div>
                </div>
              </div>

              {/* Form buttons */}
              <div className="sm:col-span-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4 mt-2">
                {saveStatus === 'success' && (
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold text-xs animate-bounce">
                    ✓ Profile saved successfully!
                  </span>
                )}
                <button
                  type="submit"
                  disabled={isSaving}
                  className="h-11 md:h-9 px-5 text-sm md:text-xs ml-auto rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold transition-all flex items-center gap-2 shadow-sm text-xs"
                >
                  <Save className="h-4 w-4" />
                  <span>{isSaving ? 'Saving...' : 'Save Profile Changes'}</span>
                </button>
              </div>

            </form>
          </div>

          {/* Preferences Settings Block */}
          <div className="glass-card rounded-3xl p-5 md:p-6 space-y-4 border border-slate-200/60 dark:border-slate-800/80">
            <h3 className="font-bold text-sm flex items-center gap-1.5 border-b pb-3 dark:border-slate-800 text-slate-850 dark:text-slate-100">
              <Bell className="h-4 w-4 text-brand-500" />
              <span>Notifications Preferences</span>
            </h3>

            <div className="space-y-3.5 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200">Email Alerts</p>
                  <p className="text-[10px] text-slate-400">Receive Rota shift notifications and Compliance updates via email</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifEmail}
                  onChange={(e) => setNotifEmail(e.target.checked)}
                  className="h-4 w-4 text-brand-600 border-slate-300 rounded focus:ring-brand-500 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200">Desktop Push Notifications</p>
                  <p className="text-[10px] text-slate-400">Receive real-time pop-ups on clock-in / clock-out events</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifPush}
                  onChange={(e) => setNotifPush(e.target.checked)}
                  className="h-4 w-4 text-brand-600 border-slate-300 rounded focus:ring-brand-500 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200">SMS / WhatsApp Shifts Broadcast</p>
                  <p className="text-[10px] text-slate-400">Broadcast open shifts available for claiming to mobile device</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifSms}
                  onChange={(e) => setNotifSms(e.target.checked)}
                  className="h-4 w-4 text-brand-600 border-slate-300 rounded focus:ring-brand-500 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Staffing Targets Settings Block */}
          <div className="glass-card rounded-3xl p-5 md:p-6 space-y-4 border border-slate-200/60 dark:border-slate-800/80">
            <h3 className="font-bold text-sm flex items-center gap-1.5 border-b pb-3 dark:border-slate-800 text-slate-850 dark:text-slate-100">
              <Calendar className="h-4 w-4 text-brand-500" />
              <span>Rota Staffing Targets Configuration</span>
            </h3>

            <form onSubmit={handleSaveTargets} className="space-y-4 text-xs">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="font-bold text-slate-505 block uppercase text-[10px]">Care Day Target Staff</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={careDayTarget}
                    onChange={(e) => setCareDayTarget(Number(e.target.value))}
                    className="h-10 w-full text-xs rounded-xl border border-slate-200 bg-slate-55 px-3 outline-none focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 font-bold text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-505 block uppercase text-[10px]">Care Night Target Staff</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={careNightTarget}
                    onChange={(e) => setCareNightTarget(Number(e.target.value))}
                    className="h-10 w-full text-xs rounded-xl border border-slate-200 bg-slate-55 px-3 outline-none focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 font-bold text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-505 block uppercase text-[10px]">Cook Target Staff</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={cookTarget}
                    onChange={(e) => setCookTarget(Number(e.target.value))}
                    className="h-10 w-full text-xs rounded-xl border border-slate-200 bg-slate-55 px-3 outline-none focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 font-bold text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-505 block uppercase text-[10px]">Domestic Target Staff</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={domesticTarget}
                    onChange={(e) => setDomesticTarget(Number(e.target.value))}
                    className="h-10 w-full text-xs rounded-xl border border-slate-200 bg-slate-55 px-3 outline-none focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 font-bold text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 mt-2">
                {saveTargetsStatus === 'success' && (
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold text-xs animate-pulse">
                    ✓ Targets updated successfully!
                  </span>
                )}
                <button
                  type="submit"
                  disabled={isSavingTargets}
                  className="h-9 px-5 ml-auto rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold transition-all flex items-center gap-2 shadow-sm text-xs"
                >
                  <Save className="h-4 w-4" />
                  <span>{isSavingTargets ? 'Saving...' : 'Save Targets'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Shift Timings Configuration Block */}
          <div className="glass-card rounded-3xl p-5 md:p-6 space-y-4 border border-slate-200/60 dark:border-slate-800/80">
            <h3 className="font-bold text-sm flex items-center gap-1.5 border-b pb-3 dark:border-slate-800 text-slate-850 dark:text-slate-100">
              <Clock className="h-4 w-4 text-brand-500" />
              <span>Shift Timings Configuration</span>
            </h3>

            <form onSubmit={handleSaveTimings} className="space-y-4 text-xs">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="font-bold text-slate-505 block uppercase text-[10px]">Care Day Start Time</label>
                  <input
                    type="time"
                    value={careDayStart}
                    onChange={(e) => setCareDayStart(e.target.value)}
                    className="h-10 w-full text-xs rounded-xl border border-slate-200 bg-slate-55 px-3 outline-none focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 font-bold text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-505 block uppercase text-[10px]">Care Day End Time</label>
                  <input
                    type="time"
                    value={careDayEnd}
                    onChange={(e) => setCareDayEnd(e.target.value)}
                    className="h-10 w-full text-xs rounded-xl border border-slate-200 bg-slate-55 px-3 outline-none focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 font-bold text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-505 block uppercase text-[10px]">Care Night Start Time</label>
                  <input
                    type="time"
                    value={careNightStart}
                    onChange={(e) => setCareNightStart(e.target.value)}
                    className="h-10 w-full text-xs rounded-xl border border-slate-200 bg-slate-55 px-3 outline-none focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 font-bold text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-505 block uppercase text-[10px]">Care Night End Time</label>
                  <input
                    type="time"
                    value={careNightEnd}
                    onChange={(e) => setCareNightEnd(e.target.value)}
                    className="h-10 w-full text-xs rounded-xl border border-slate-200 bg-slate-55 px-3 outline-none focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 font-bold text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 mt-2">
                {saveTimingsStatus === 'success' && (
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold text-xs animate-pulse">
                    ✓ Shift timings updated successfully!
                  </span>
                )}
                <button
                  type="submit"
                  disabled={isSavingTimings}
                  className="h-9 px-5 ml-auto rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold transition-all flex items-center gap-2 shadow-sm text-xs"
                >
                  <Save className="h-4 w-4" />
                  <span>{isSavingTimings ? 'Saving...' : 'Save Timings'}</span>
                </button>
              </div>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
};

export default Settings;
