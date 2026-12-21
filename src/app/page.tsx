import { CableScene } from "@/components/hero/cable-scene";
import { Features } from "@/components/sections/features";
import { Hero } from "@/components/sections/hero";
import { Story } from "@/components/sections/story";
import { Waitlist } from "@/components/sections/waitlist";

export default function Home() {
  return (
    <div className="overflow-x-clip">
      <main>
        <CableScene>
          <Hero />
          <Features />
        </CableScene>
        <Story />
      </main>
      <Waitlist />
    </div>
  );
}
