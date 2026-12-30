"use client";

import { useState } from "react";
import type {
  Booking,
  Camera,
  LandingContent,
  Post,
  SiteSettings,
} from "@/types/database";
import { Navbar } from "./Navbar";
import { HeroViewfinder } from "./HeroViewfinder";
import { GearSpotlight } from "./GearSpotlight";
import { PriceCalculator } from "./PriceCalculator";
import { WhyHatDeBento } from "./WhyHatDeBento";
import { BlogPreview } from "./BlogPreview";
import { FaqSection } from "./FaqSection";
import { LocationSocialHub } from "./LocationSocialHub";
import { Footer } from "./Footer";
import { BookingModal, type BookingPrefill } from "./BookingModal";

interface LandingClientProps {
  settings: SiteSettings;
  content: LandingContent;
  cameras: Camera[];
  bookings: Booking[];
  posts: Post[];
}

export function LandingClient({
  settings,
  content,
  cameras,
  bookings,
  posts,
}: LandingClientProps) {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill>({});

  const openBooking = (prefill?: BookingPrefill) => {
    setBookingPrefill(prefill || {});
    setBookingOpen(true);
  };

  return (
    <div className="min-h-screen bg-obsidian text-cream">
      <Navbar settings={settings} onOpenBooking={() => openBooking()} />

      <main>
        <HeroViewfinder
          hero={content.hero}
          cameras={cameras}
          bookings={bookings}
          settings={settings}
          onBookCamera={(cameraId) => openBooking({ cameraId })}
        />

        <GearSpotlight
          content={content}
          cameras={cameras}
          bookings={bookings}
          onBookCamera={(cameraId) => openBooking({ cameraId })}
        />

        <PriceCalculator
          cameras={cameras}
          bookings={bookings}
          addons={content.addons_catalog}
          depositPolicySummary={content.deposit_policy_summary}
          onProceedBooking={(prefill) => openBooking(prefill)}
        />

        <WhyHatDeBento content={content} settings={settings} />

        <BlogPreview posts={posts} />

        <FaqSection faqs={content.faqs} />

        <LocationSocialHub settings={settings} />
      </main>

      <Footer
        settings={settings}
        finalCta={content.final_cta}
        onOpenBooking={() => openBooking()}
      />

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        prefill={bookingPrefill}
        cameras={cameras}
        bookings={bookings}
        addons={content.addons_catalog}
        settings={settings}
      />
    </div>
  );
}
