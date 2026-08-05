"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { MapPin, Compass, Loader2 } from "lucide-react";

interface Destination {
  id: string;
  title: string;
  country: string;
  image: string;
  tag: string;
  description: string;
}

export default function GalleryPage() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [imageSrcs, setImageSrcs] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    async function fetchGallery() {
      try {
        const res = await fetch("/api/gallery");
        if (res.ok) {
          const data = await res.json();
          setDestinations(data);
          setImageSrcs(Object.fromEntries(data.map((d: Destination) => [d.id, d.image])));
        }
      } catch (error) {
        console.error("Failed to fetch gallery:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchGallery();
  }, []);

  const handleImageError = (id: string) => {
    setImageSrcs((prev) => ({
      ...prev,
      [id]: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&q=80&w=800",
    }));
  };

  return (
    <div className="bg-white text-gray-900 min-h-screen antialiased pb-28">
      {/* Hero Section */}
      <section className="relative bg-brand-900 text-white pt-10 pb-16 sm:pt-16 sm:pb-20 overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 bg-[radial-gradient(#1D9BF0_1px,transparent_1px)] [background-size:16px_16px] opacity-10" />

        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight text-white tracking-tight drop-shadow-md max-w-3xl mx-auto">
            Destination <span className="text-brand-gold">Gallery</span>
          </h1>

          <p className="mt-3 text-base sm:text-lg text-gray-200 max-w-2xl mx-auto font-medium leading-relaxed">
            A comprehensive collection of iconic historical, tropical, and metropolitan wonders handpicked by Ask Travel.
          </p>
        </div>

        <div
          className="absolute bottom-0 left-0 right-0 z-20 h-6 sm:h-8 bg-white"
          style={{ clipPath: "ellipse(60% 100% at 50% 100%)" }}
        />
      </section>

      {/* Grid Content Section */}
      <section className="py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-brand-gold" />
            </div>
          ) : destinations.length === 0 ? (
            <div className="text-center py-20 text-gray-500">
              No destinations available in the gallery.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {destinations.map((dest, idx) => (
                <div
                  key={dest.id}
                  style={{ animationDelay: `${(idx % 4) * 80}ms` }}
                  className="group bg-white rounded-3xl overflow-hidden border border-gray-200/85 shadow-[0_8px_25px_rgba(0,0,0,0.03)] hover:shadow-[0_20px_45px_rgba(0,0,0,0.1)] hover:-translate-y-1.5 transition-all duration-500 ease-out flex flex-col justify-between"
                >
                  <div className="relative h-48 overflow-hidden bg-gray-100 shrink-0">
                    <Image
                      src={imageSrcs[dest.id] || dest.image}
                      alt={dest.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover group-hover:scale-115 transition-transform duration-700 ease-out"
                      onError={() => handleImageError(dest.id)}
                      unoptimized={dest.image.startsWith("http")}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-85 z-10" />
                    
                    <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-md text-brand-900 text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full shadow-sm border border-white/20 z-20">
                      {dest.tag}
                    </span>

                    <div className="absolute bottom-3 left-3 right-3 text-white z-20">
                      <div className="flex items-center gap-1 text-brand-gold text-[10px] font-bold uppercase tracking-wider">
                        <MapPin className="w-3 h-3" />
                        {dest.country}
                      </div>
                      <h3 className="text-xl font-black tracking-tight leading-snug">{dest.title}</h3>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 flex flex-col justify-between space-y-3 bg-white flex-1">
                    <p className="text-xs text-gray-600 font-medium leading-relaxed line-clamp-2">
                      {dest.description}
                    </p>

                    <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-brand-900/60 uppercase tracking-wider group-hover:text-brand-gold transition-colors">
                        <Compass className="w-3 h-3 text-brand-gold" />
                        Ask Travel Experience
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}