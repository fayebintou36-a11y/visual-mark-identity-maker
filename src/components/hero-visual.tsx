import { CarFront, Check, MapPin, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";

export function HeroVisual() {
  return (
    <div className="hero-scene" aria-hidden="true">
      <div className="hero-aura" />
      <div className="hero-orbit hero-orbit-outer" />
      <div className="hero-orbit hero-orbit-inner" />

      <div className="hero-stage">
        <div className="hero-panel-edge" />
        <div className="hero-panel">
          <div className="hero-panel-shine" />
          <div className="hero-panel-topline">
            <span className="hero-status-dot" />
            <span>RECENSEMENT 2026</span>
            <span className="hero-panel-code">SN • VIP</span>
          </div>

          <div className="hero-logo-platform">
            <div className="hero-logo-halo" />
            <BrandLogo
              size={176}
              alt=""
              className="hero-logo size-36 rounded-full object-cover sm:size-44"
            />
          </div>

          <div className="hero-route">
            <div className="hero-route-icon">
              <CarFront className="size-5" />
            </div>
            <div className="hero-route-copy">
              <span>En route ensemble</span>
              <div className="hero-route-line"><i /><i /><i /></div>
            </div>
            <div className="hero-route-check"><Check className="size-4" /></div>
          </div>
        </div>

        <div className="hero-chip hero-chip-verified">
          <span className="hero-chip-icon"><ShieldCheck className="size-4" /></span>
          <span><strong>Chauffeurs</strong><small>Identité vérifiée</small></span>
        </div>
        <div className="hero-chip hero-chip-place">
          <span className="hero-chip-icon hero-chip-icon-yellow"><MapPin className="size-4" /></span>
          <span><strong>Sénégal</strong><small>Notre territoire</small></span>
        </div>
      </div>
      <div className="hero-ground" />
    </div>
  );
}
