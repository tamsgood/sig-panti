import { PantiMap } from "@/components/PantiMap";

export default function Home() {
  return (
    <div className="min-h-screen p-4 lg:p-8">
      <div className="mx-auto w-full max-w-7xl">
        {/* Header dengan gradient */}
        <div className="mb-6 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white drop-shadow-lg mb-2">
            Panti Sosial Tangerang
          </h1>
          <p className="text-white/90 text-lg drop-shadow">
            Temukan panti asuhan & panti jompo terdekat untuk berbagi kebaikan
          </p>
        </div>
        
        <PantiMap />
      </div>
    </div>
  );
}
