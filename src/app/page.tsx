import type { ReactNode } from "react";
import { IntroExperience } from "@/components/intro/IntroExperience";
import { ScreenLoader } from "@/components/ui/ScreenLoader";
import { AmbientSoundButton } from "@/components/ui/AmbientSoundButton";
import { SmoothScroll } from "@/components/animation/SmoothScroll";
import { ScenicBackdrop } from "@/components/animation/ScenicBackdrop";
import { SceneStage } from "@/components/animation/SceneStage";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Experience } from "@/components/sections/Experience";
import { Schedule } from "@/components/sections/Schedule";
import { Speakers } from "@/components/sections/Speakers";
import { Sponsors } from "@/components/sections/Sponsors";
import { Registration } from "@/components/sections/Registration";
import { Gallery } from "@/components/sections/Gallery";
import { Venue } from "@/components/sections/Venue";
import { FAQ } from "@/components/sections/FAQ";
import { Contact } from "@/components/sections/Contact";
import { getGalleryPhotos } from "@/data/gallery";
import { SCENES } from "@/data/scenes";

export default function Home() {
  const sections: Record<string, ReactNode> = {
    home: <Hero />,
    about: <About />,
    events: <Experience />,
    schedule: <Schedule />,
    speakers: <Speakers />,
    sponsors: <Sponsors />,
    register: <Registration />,
    gallery: <Gallery photos={getGalleryPhotos()} />,
    venue: <Venue />,
    faq: <FAQ />,
    contact: <Contact />,
    footer: <Footer />,
  };
  const stageScenes = SCENES.map((config) => ({ config, node: sections[config.id] }));

  return (
    <SmoothScroll>
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-maroon focus:px-4 focus:py-2 focus:text-cream"
      >
        Skip to content
      </a>
      <ScreenLoader />
      <IntroExperience />
      <Navbar />
      <AmbientSoundButton />
      {/* #site is the "world behind the O": the intro camera flies into it */}
      <div id="site" className="relative z-10 overflow-x-clip">
        <ScenicBackdrop />
        <SceneStage scenes={stageScenes} />
      </div>
    </SmoothScroll>
  );
}
