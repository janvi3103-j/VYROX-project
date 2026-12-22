import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  ScanLine,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  computeFitRecommendation,
  formatLength,
  formatWeight,
  getBrandSizeMatrix,
} from '../utils/fitEngine';
import { PRODUCTS } from '../data/products';
import type { BodyBuild, FitPreference } from '../types';
import { FitTwin3D } from '../components/three/FitTwin3D';

export const FitLabPage: React.FC = () => {
  const { fitProfile, updateFitProfile, resetFitProfile, pushToast } = useStore();
  const [isScanning, setIsScanning] = useState(false);
  const [showRings, setShowRings] = useState(true);

  const brandMatrix = getBrandSizeMatrix(fitProfile);
  const sampleHero = computeFitRecommendation(PRODUCTS[0], fitProfile);

  const handleSimulateScan = () => {
    setIsScanning(true);
    window.setTimeout(() => {
      setIsScanning(false);
      updateFitProfile({ scanCompleted: true });
      pushToast(
        '3D Fit Twin calibrated',
        `412 body landmarks mapped · Primary size: ${sampleHero.recommendedSize}`,
        'success'
      );
    }, 2400);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E5E1D9]">
        <div>
          <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-[#1E3A8A]">
            <ScanLine className="w-3.5 h-3.5" />
            Biometric Calibration Studio
          </span>
          <h1 className="font-editorial text-4xl sm:text-6xl mt-2 leading-[0.98]">
            3D Size <span className="italic">Fit Lab</span>
          </h1>
          <p className="text-sm text-[#5C5954] mt-2 max-w-xl">
            Morph your parametric 3D Fit Twin below. Every adjustment updates recommended sizes
            and confidence scores across the entire StyleIQ storefront instantaneously.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex border border-[#DCD7CE] rounded-sm overflow-hidden">
            {(['cm', 'in'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => updateFitProfile({ unit: u })}
                className={`px-3.5 py-2 text-[11px] font-mono uppercase cursor-pointer transition-colors ${
                  fitProfile.unit === u
                    ? 'bg-[#0D0D0D] text-white'
                    : 'bg-white text-[#5C5954] hover:text-[#0D0D0D]'
                }`}
              >
                {u}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={resetFitProfile}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#DCD7CE] hover:border-[#0D0D0D] text-[11px] uppercase tracking-[0.12em] rounded-sm cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Split: 3D Mannequin Stage + Sliders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
        {/* 3D Fit Twin Stage */}
        <div className="lg:col-span-6 relative bg-[#F2F0EC] border border-[#E5E1D9] rounded-sm h-[520px] sm:h-[600px] overflow-hidden">
          <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between gap-2 pointer-events-none">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 glass-panel rounded-full text-[10px] font-mono uppercase tracking-[0.15em]">
              <span
                className={`w-2 h-2 rounded-full ${
                  isScanning ? 'bg-[#245C4B] animate-ping' : 'bg-[#245C4B]'
                }`}
              />
              <span>{isScanning ? 'Scanning 412 Landmarks…' : 'Parametric Twin Active'}</span>
            </span>

            <button
              type="button"
              onClick={() => setShowRings((r) => !r)}
              className="pointer-events-auto px-3 py-1.5 glass-panel rounded-full text-[10px] font-mono uppercase tracking-[0.12em] cursor-pointer hover:bg-white"
            >
              {showRings ? 'Hide Rings' : 'Show Rings'}
            </button>
          </div>

          <FitTwin3D
            profile={fitProfile}
            isScanning={isScanning}
            showMeasurements={showRings}
          />

          <div className="absolute bottom-4 inset-x-4 flex flex-col sm:flex-row items-center justify-between gap-3 z-10">
            <div className="glass-panel px-4 py-2 rounded-sm flex items-center gap-4 text-[11px] font-mono">
              <span>
                Chest <strong>{formatLength(fitProfile.chestCm, fitProfile.unit)}</strong>
              </span>
              <span>
                Waist <strong>{formatLength(fitProfile.waistCm, fitProfile.unit)}</strong>
              </span>
              <span>
                Hips <strong>{formatLength(fitProfile.hipsCm, fitProfile.unit)}</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={handleSimulateScan}
              disabled={isScanning}
              className="px-5 py-2.5 bg-[#0D0D0D] hover:bg-[#1E3A8A] text-[#FAF9F6] text-[11px] font-medium uppercase tracking-[0.14em] rounded-sm flex items-center gap-2 cursor-pointer transition-colors"
            >
              <ScanLine className="w-3.5 h-3.5" />
              <span>{isScanning ? 'Calibrating…' : 'Run Smart Scan Demo'}</span>
            </button>
          </div>
        </div>

        {/* Right Sliders & Controls */}
        <div className="lg:col-span-6 space-y-6">
          <div className="p-6 bg-white border border-[#E5E1D9] rounded-sm space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E1D9]">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#245C4B] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Synced Across Storefront
                </p>
                <h2 className="font-editorial text-3xl mt-1">Body Measurements</h2>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-mono uppercase text-[#5C5954]">Primary Size</p>
                <p className="font-mono text-3xl font-semibold text-[#1E3A8A]">
                  {sampleHero.recommendedSize}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
              {[
                {
                  label: 'Height',
                  key: 'heightCm' as const,
                  min: 152,
                  max: 202,
                  display: formatLength(fitProfile.heightCm, fitProfile.unit),
                },
                {
                  label: 'Weight',
                  key: 'weightKg' as const,
                  min: 44,
                  max: 118,
                  display: formatWeight(fitProfile.weightKg, fitProfile.unit),
                },
                {
                  label: 'Shoulder Width',
                  key: 'shoulderCm' as const,
                  min: 38,
                  max: 54,
                  display: formatLength(fitProfile.shoulderCm, fitProfile.unit),
                },
                {
                  label: 'Chest Circumference',
                  key: 'chestCm' as const,
                  min: 80,
                  max: 122,
                  display: formatLength(fitProfile.chestCm, fitProfile.unit),
                },
                {
                  label: 'Waist Circumference',
                  key: 'waistCm' as const,
                  min: 62,
                  max: 110,
                  display: formatLength(fitProfile.waistCm, fitProfile.unit),
                },
                {
                  label: 'Hips Circumference',
                  key: 'hipsCm' as const,
                  min: 82,
                  max: 126,
                  display: formatLength(fitProfile.hipsCm, fitProfile.unit),
                },
              ].map((slider) => (
                <div key={slider.key}>
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-[#5C5954]">{slider.label}</span>
                    <span className="font-mono font-medium text-[#0D0D0D]">{slider.display}</span>
                  </div>
                  <input
                    type="range"
                    min={slider.min}
                    max={slider.max}
                    value={fitProfile[slider.key]}
                    onChange={(e) =>
                      updateFitProfile({ [slider.key]: Number(e.target.value) })
                    }
                    className="styleiq-slider"
                  />
                </div>
              ))}
            </div>

            {/* Body Frame */}
            <div className="pt-2">
              <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5C5954] mb-2.5">
                Build Architecture
              </p>
              <div className="grid grid-cols-4 gap-2">
                {(['slim', 'athletic', 'balanced', 'broad'] as BodyBuild[]).map((build) => (
                  <button
                    key={build}
                    type="button"
                    onClick={() => updateFitProfile({ build })}
                    className={`py-2 text-xs capitalize rounded-sm border cursor-pointer transition-colors ${
                      fitProfile.build === build
                        ? 'bg-[#0D0D0D] text-white border-[#0D0D0D]'
                        : 'bg-[#FAF9F6] text-[#5C5954] border-[#E5E1D9]'
                    }`}
                  >
                    {build}
                  </button>
                ))}
              </div>
            </div>

            {/* Fit Preference */}
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5C5954] mb-2.5">
                Preferred Silhouette Drape
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { key: 'sculpted', desc: 'Close & sharp' },
                    { key: 'tailored', desc: 'Balanced ease' },
                    { key: 'relaxed', desc: 'Roomy drape' },
                  ] as { key: FitPreference; desc: string }[]
                ).map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => updateFitProfile({ preference: p.key })}
                    className={`p-3 text-left rounded-sm border cursor-pointer transition-colors ${
                      fitProfile.preference === p.key
                        ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                        : 'bg-[#FAF9F6] text-[#0D0D0D] border-[#E5E1D9]'
                    }`}
                  >
                    <p className="text-xs font-semibold capitalize">{p.key}</p>
                    <p
                      className={`text-[10px] mt-0.5 ${
                        fitProfile.preference === p.key ? 'text-white/75' : 'text-[#5C5954]'
                      }`}
                    >
                      {p.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <Link
              to="/shop"
              className="w-full py-3.5 bg-[#0D0D0D] hover:bg-[#1E3A8A] text-[#FAF9F6] text-xs font-medium uppercase tracking-[0.16em] rounded-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>Shop Pieces Matched to Size {sampleHero.recommendedSize}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Cross-Brand Size Conversion Matrix */}
          <div className="p-6 bg-[#0D0D0D] text-[#FAF9F6] rounded-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.16em] text-emerald-300">
                <ShieldCheck className="w-4 h-4" />
                <span>Cross-Brand Size Matrix</span>
              </div>
              <span className="text-[10px] font-mono text-white/50">Live Mapping</span>
            </div>
            <div className="divide-y divide-white/10">
              {brandMatrix.map((row) => (
                <div
                  key={row.brand}
                  className="py-2.5 flex items-center justify-between gap-4 text-xs"
                >
                  <div>
                    <p className="font-medium text-white">{row.brand}</p>
                    <p className="text-[11px] text-white/55">{row.fitNote}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="px-2.5 py-1 bg-white/12 rounded-sm font-mono font-semibold text-white">
                      {row.size}
                    </span>
                    <span className="block text-[10px] font-mono text-emerald-300 mt-1">
                      {row.confidence}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
