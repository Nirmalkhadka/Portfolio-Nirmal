import { CaseStudy } from "@/components/CaseStudy";
import { Contact, Footer } from "@/components/Contact";
import { Experience } from "@/components/Experience";
import { Hero } from "@/components/Hero";
import { Nav } from "@/components/Nav";
import { PageViewTracker } from "@/components/Tracking";
import { Work } from "@/components/Work";

export default function Home() {
  return (
    <>
      <Nav />
      <main id="main">
        <Hero />
        <CaseStudy />
        <Work />
        <Experience />
        <Contact />
      </main>
      <Footer />
      <PageViewTracker />
    </>
  );
}
