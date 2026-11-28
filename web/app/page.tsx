// Page = list of sections in order. Each section owns its own animation.
import Hero from "@/components/Hero";
import ClassesSection from "@/components/ClassesSection";
import About from "@/components/About";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <main>
      <Hero />
      <ClassesSection />
      <About />
      <Contact />
    </main>
  );
}
