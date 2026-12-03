import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Image from "next/image";
import ScrollReveal from "@/components/ScrollReveal";
import { getSiteStats } from "@/lib/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "About",
  description: "The story and the team behind InStadium, a guide to India's iconic sports stadiums.",
};

export default async function AboutPage() {
  const stats = await getSiteStats();

  return (
    <main className="min-h-screen bg-blush selection:bg-rose selection:text-blush">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-40 pb-24 px-6 md:px-12 max-w-7xl mx-auto">
        <ScrollReveal>
          <span className="font-sans text-[10px] tracking-[0.4em] uppercase text-rose font-bold mb-6 block">Our Heritage</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-light text-plum leading-[0.9] tracking-tighter mb-12">
            The Soul of <br />
            <span className="italic font-serif">the Arena.</span>
          </h1>
        </ScrollReveal>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <ScrollReveal direction="left" className="relative group overflow-hidden rounded-[2.5rem]">
            <div className="aspect-4/5 relative">
              <Image 
                src="https://images.unsplash.com/photo-1504450758481-7338eba7524a?q=80&w=1200&auto=format&fit=crop"
                alt="Floodlit stadium crowd"
                sizes="(min-width: 1024px) 50vw, 100vw"
                fill
                className="object-cover transition-transform duration-1000 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-linear-to-t from-plum/40 to-transparent" />
            </div>
          </ScrollReveal>

          <div className="space-y-12">
            <ScrollReveal delay={1}>
              <h2 className="text-3xl md:text-4xl font-light text-plum leading-tight">
                Instadium was born from a singular obsession: to honor the monuments where legends are forged.
              </h2>
            </ScrollReveal>
            
            <ScrollReveal delay={2} className="space-y-6 text-plum/60 text-lg leading-relaxed">
              <p>
                We believe a stadium is more than steel and turf; it is a repository of a nation&apos;s collective memory. From the hallowed silence before the first ball is bowled to the deafening roar of 100,000 voices in unison, we document the visceral pulse of Indian sports.
              </p>
              <p>
                On the web or in the InStadium app, you can explore each venue&apos;s story, scan the QR code at the stadium to open its guide, and ask our assistant anything about the game.
              </p>
            </ScrollReveal>

            <ScrollReveal delay={3} className="pt-8">
              <div className="flex gap-16">
                {[
                  { value: stats.stadiums, label: "Stadiums" },
                  { value: stats.sports, label: "Sports" },
                  { value: stats.players, label: "Players" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <p className="text-4xl font-light text-rose mb-2 italic">{stat.value}</p>
                    <p className="font-sans text-[10px] tracking-widest uppercase text-plum/40">{stat.label}</p>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Pillars Section */}
      <section className="py-32 bg-plum overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
            {[
              {
                title: "Discover",
                desc: "Stadium guides with history, legendary moments, the players who made them famous, upcoming matches and directions.",
                num: "01",
              },
              {
                title: "Learn",
                desc: "Interactive rulebooks with short video explainers for cricket, football, kabaddi, badminton, tennis and hockey.",
                num: "02",
              },
              {
                title: "Ask",
                desc: "A bilingual AI assistant, in English and Hindi, that answers questions and links you straight to the right page.",
                num: "03",
              },
            ].map((pillar, i) => (
              <ScrollReveal key={pillar.title} delay={i as 0 | 1 | 2}>
                <div className="group border-t border-white/10 pt-12">
                  <span className="font-serif italic text-rose/40 text-4xl block mb-8">{pillar.num}</span>
                  <h3 className="text-2xl font-light text-blush mb-6 group-hover:text-rose transition-colors">{pillar.title}</h3>
                  <p className="text-blush/50 leading-relaxed font-light">{pillar.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="py-48 px-6 bg-blush relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[40rem] font-serif italic text-rose/3 select-none pointer-events-none">
          History
        </div>
        <ScrollReveal className="max-w-4xl mx-auto text-center relative z-10">
           <h2 className="text-4xl md:text-6xl leading-[1.2] font-light text-plum">
             &ldquo;We don&apos;t just visit venues. We inhabit <span className="italic text-rose">history</span>&mdash;where every roar, sweat, and victory is a deliberate pulse in the nation&apos;s heartbeat.&rdquo;
           </h2>
        </ScrollReveal>
      </section>

      {/* Team Grid */}
      <section className="py-32 px-6 md:px-12 max-w-7xl mx-auto border-t border-plum/5">
        <ScrollReveal className="mb-20">
          <span className="font-sans text-[10px] tracking-[0.4em] uppercase text-rose font-bold mb-4 block">The Keepers</span>
          <h2 className="text-4xl md:text-5xl font-light text-plum italic">Creators <span className="not-italic font-normal">of the Arena</span></h2>
        </ScrollReveal>
         
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-x-20 gap-y-20 max-w-4xl">
            {[
              {
                name: "Satyansh Singh",
                role: "Founding Creator",
                image: "/images/team/satyanshsingh.jpg",
                linkedin: "https://www.linkedin.com/in/satyansh-singh-b27058292/",
              },
              {
                name: "Prakshit Suthar",
                role: "Founding Creator",
                image: "/images/team/prakshitsuthar.jpeg",
                linkedin: "https://www.linkedin.com/in/prakshitsuthar/",
              },
            ].map((member, index) => (
               <ScrollReveal key={member.name} delay={(index % 4) as 0 | 1 | 2 | 3} className="group cursor-default">
                 <a 
                   href={member.linkedin}
                   target="_blank"
                   rel="noopener noreferrer"
                   className="block mb-8 relative w-full aspect-4/5 grayscale group-hover:grayscale-0 transition-all duration-700 rounded-3xl overflow-hidden border border-plum/5"
                 >
                    <Image 
                      src={member.image}
                      alt={member.name}
                      fill
                      className="object-cover transition-all duration-700 scale-110 group-hover:scale-100"
                    />
                 </a>
                 <div className="space-y-1">
                   <h3 className="font-sans text-[11px] tracking-[0.2em] uppercase text-plum/40 group-hover:text-rose transition-colors duration-300 font-bold">{member.role}</h3>
                   <a 
                     href={member.linkedin}
                     target="_blank"
                     rel="noopener noreferrer"
                     className="text-3xl font-light text-plum italic hover:text-rose transition-colors duration-300 block w-fit"
                   >
                     {member.name}
                   </a>
                 </div>
               </ScrollReveal>
            ))}
         </div>
      </section>

      <section className="pb-32 px-6 md:px-12 max-w-7xl mx-auto">
        <ScrollReveal className="mb-16">
          <span className="font-sans text-[10px] tracking-[0.4em] uppercase text-rose font-bold mb-4 block">Mentor</span>
          <h2 className="text-4xl md:text-5xl font-light text-plum italic">Faculty <span className="not-italic font-normal">Guidance</span></h2>
        </ScrollReveal>

        <ScrollReveal className="group cursor-default max-w-md">
          <a 
            href="https://www.linkedin.com/in/dr-mukesh-mann-b090ba294/"
            target="_blank"
            rel="noopener noreferrer"
            className="relative block w-full aspect-4/5 mb-8 grayscale group-hover:grayscale-0 transition-all duration-700 rounded-3xl overflow-hidden border border-plum/5"
          >
            <Image
              src="/images/team/facultyphoto.jpg"
              alt="Faculty Mentor"
              fill
              className="object-cover transition-all duration-700 scale-110 group-hover:scale-100"
            />
          </a>
          <div className="space-y-1">
            <h3 className="font-sans text-[11px] tracking-[0.2em] uppercase text-plum/40 group-hover:text-rose transition-colors duration-300 font-bold">Faculty Mentor</h3>
            <a 
              href="https://www.linkedin.com/in/dr-mukesh-mann-b090ba294/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-3xl font-light text-plum italic hover:text-rose transition-colors duration-300 block w-fit"
            >
              Dr. Mukesh Mann
            </a>
            <p className="text-sm font-sans text-plum/60">Head Of Department</p>
            <p className="text-sm font-sans text-plum/60">Information Technology</p>
          </div>
        </ScrollReveal>
      </section>

      <Footer />
    </main>
  );
}
