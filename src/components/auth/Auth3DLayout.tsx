import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Award, Compass, Globe2, Plane, ShieldCheck, Sparkles } from 'lucide-react';

interface Auth3DLayoutProps {
  mode: 'login' | 'register' | 'recovery';
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function Auth3DLayout({
  mode,
  eyebrow,
  title,
  subtitle,
  children,
}: Auth3DLayoutProps) {
  const [tilt, setTilt] = useState({ rotateX: 4, rotateY: -6 });
  const location = useLocation();
  const preservedState = location.state;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * 14).toFixed(2)),
      rotateY: Number((x * 16).toFixed(2)),
    });
  };

  const resetTilt = () => {
    setTilt({ rotateX: 4, rotateY: -6 });
  };

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#F5F8FD] via-white to-[#EBF3FF] py-10 sm:py-14">
      {/* Ambient 3D floating background orbs */}
      <div
        aria-hidden="true"
        className="roamora-orb-bob pointer-events-none absolute -left-20 top-12 h-72 w-72 rounded-full bg-[#D6E6FC]/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="roamora-orb-bob pointer-events-none absolute -right-24 bottom-8 h-80 w-80 rounded-full bg-[#8DBCF5]/30 blur-3xl"
        style={{ animationDelay: '2.2s' }}
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        {/* Interactive 3D Travel Showcase Stage */}
        <div
          className="roamora-perspective hidden lg:block"
          onMouseMove={handleMouseMove}
          onMouseLeave={resetTilt}
          data-testid="auth-3d-stage"
        >
          <div
            className="roamora-preserve-3d relative mx-auto max-w-lg rounded-3xl border border-[#D6E2F5] bg-gradient-to-br from-[#1A1A1A] via-[#00224F] to-[#003580] p-8 text-white shadow-2xl transition-transform duration-200 ease-out"
            style={{
              transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
            }}
          >
            {/* Orbiting 3D Ring */}
            <div
              aria-hidden="true"
              className="roamora-orbit-3d pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border border-[#D6E6FC]/35"
            />

            {/* Floating 3D Badge */}
            <div
              className="roamora-preserve-3d inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#D6E6FC] backdrop-blur-md"
              style={{ transform: 'translateZ(36px)' }}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              TripWise 3D Traveler Portal
            </div>

            <div className="mt-5" style={{ transform: 'translateZ(42px)' }}>
              <h2 className="font-display text-4xl font-bold leading-tight text-white">
                Elevate Every Journey From Takeoff to Check-In.
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-white/80">
                Access Pakistani national flights, Pakistan Railways, Faisal Movers coaches, hotels,
                and private transport—verified with personal Email + OTP security.
              </p>
            </div>

            {/* Floating 3D Boarding Pass Card */}
            <div
              className="roamora-float-3d roamora-preserve-3d mt-7 rounded-2xl border border-white/20 bg-gradient-to-br from-white/16 to-white/5 p-5 shadow-xl backdrop-blur-md"
            >
              <div className="flex items-center justify-between border-b border-white/15 pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#006CE4] text-white shadow-md">
                    <Compass className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#D6E6FC]">
                      National Travel Pass
                    </p>
                    <p className="text-xs font-semibold text-white">TripWise Pakistan</p>
                  </div>
                </div>
                <span className="rounded-full bg-[#D6E6FC]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#D6E6FC]">
                  NATIONAL ONLY
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between text-center">
                <div>
                  <p className="font-display text-2xl font-bold text-white">KHI / LHE</p>
                  <p className="text-[11px] text-white/70">Sindh & Punjab</p>
                </div>
                <div className="flex flex-1 items-center justify-center gap-2 px-3">
                  <span className="h-px flex-1 bg-white/30" />
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-[#D6E6FC] shadow">
                    <Plane className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="h-px flex-1 bg-white/30" />
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-white">ISB / KDU</p>
                  <p className="text-[11px] text-white/70">North Pakistan</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-black/20 p-2.5 text-[11px]">
                <div>
                  <span className="block text-white/60">Carriers</span>
                  <strong className="text-white">PK · PA · ER</strong>
                </div>
                <div>
                  <span className="block text-white/60">Rail & Bus</span>
                  <strong className="text-[#D6E6FC]">Rail · Coaches</strong>
                </div>
                <div>
                  <span className="block text-white/60">Security</span>
                  <strong className="text-emerald-300">Email + OTP</strong>
                </div>
              </div>
            </div>

            {/* Depth Feature Pills */}
            <div
              className="mt-6 grid grid-cols-3 gap-2.5 text-[11px]"
              style={{ transform: 'translateZ(30px)' }}
            >
              <div className="rounded-xl border border-white/15 bg-white/10 p-2.5">
                <Globe2 className="mb-1 h-4 w-4 text-[#D6E6FC]" aria-hidden="true" />
                <p className="font-semibold text-white">Pakistan Only</p>
                <p className="text-white/70">11+ Domestic Hubs</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 p-2.5">
                <Award className="mb-1 h-4 w-4 text-[#D6E6FC]" aria-hidden="true" />
                <p className="font-semibold text-white">Pilot Roster</p>
                <p className="text-white/70">11–19 Yrs Exp</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 p-2.5">
                <ShieldCheck className="mb-1 h-4 w-4 text-[#D6E6FC]" aria-hidden="true" />
                <p className="font-semibold text-white">Verified Pay</p>
                <p className="text-white/70">Supabase & ITN</p>
              </div>
            </div>
          </div>
        </div>

        {/* 3D Animated Auth Form Card */}
        <div className="roamora-perspective mx-auto w-full max-w-md">
          <div
            key={mode}
            className="roamora-card-3d roamora-enter-3d p-6 sm:p-8"
          >
            {(mode === 'login' || mode === 'register') && (
              <div
                className="mb-6 grid grid-cols-2 gap-2 rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-1.5"
                role="navigation"
                aria-label="Authentication Mode Switcher"
              >
                <Link
                  to="/login"
                  state={preservedState}
                  className={`rounded-xl py-2 text-center text-xs font-bold transition-all ${
                    mode === 'login'
                      ? 'roamora-btn-primary text-white'
                      : 'roamora-btn-3d-secondary text-[#006CE4]'
                  }`}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  state={preservedState}
                  className={`rounded-xl py-2 text-center text-xs font-bold transition-all ${
                    mode === 'register'
                      ? 'roamora-btn-primary text-white'
                      : 'roamora-btn-3d-secondary text-[#006CE4]'
                  }`}
                >
                  Create Account
                </Link>
              </div>
            )}

            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#006CE4]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {eyebrow}
            </span>
            <h1 className="mt-1 font-display text-4xl font-bold text-[#1A1A1A]">{title}</h1>
            <p className="mt-1 text-sm text-[#1A1A1A]/75">{subtitle}</p>

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
