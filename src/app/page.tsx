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
import { Team } from "@/components/sections/Team";
import { Venue } from "@/components/sections/Venue";
import { FAQ } from "@/components/sections/FAQ";
import { Contact } from "@/components/sections/Contact";
import { SCENES } from "@/data/scenes";

export default function Home() {
  const stageScenes = [
    { config: SCENES[0], node: <Hero /> },
    { config: SCENES[1], node: <About /> },
    { config: SCENES[2], node: <Experience /> },
    { config: SCENES[3], node: <Schedule /> },
    { config: SCENES[4], node: <Speakers /> },
    { config: SCENES[5], node: <Sponsors /> },
    { config: SCENES[6], node: <Registration /> },
    { config: SCENES[7], node: <Team /> },
    { config: SCENES[8], node: <Venue /> },
    { config: SCENES[9], node: <FAQ /> },
    { config: SCENES[10], node: <Contact /> },
    { config: SCENES[11], node: <Footer /> },
  ];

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
