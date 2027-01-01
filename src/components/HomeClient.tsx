"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { StudioSection } from "@/components/sections/StudioSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { PortfolioSection } from "@/components/sections/PortfolioSection";
import { EstimatorSection } from "@/components/sections/EstimatorSection";
import type { EstimatorService } from "@/lib/estimator/calculator";

export function HomeClient() {
  const [selectedService, setSelectedService] = useState<EstimatorService>("llave-en-mano");
  const [selectionEpoch, setSelectionEpoch] = useState(0);

  const handleSelectService = (service: EstimatorService) => {
    setSelectedService(service);
    setSelectionEpoch((n) => n + 1);
  };

  return (
    <>
      <Navbar />
      <main id="main-content">
        <HeroSection />
        <StudioSection />
        <ServicesSection onSelectService={handleSelectService} />
        <PortfolioSection />
        <EstimatorSection
          key={`${selectedService}-${selectionEpoch}`}
          selectedService={selectedService}
        />
      </main>
      <Footer />
    </>
  );
}
