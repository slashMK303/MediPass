import Image from "next/image";
import heroHandCard from "../../public/images/hero-hand-card.png";

export default function LandingHeroCard() {
  return (
    /* Ubah ukuran gambar di class max-w-[...] di bawah ini (mobile -> sm -> lg -> xl) */
    <div className="relative mx-auto w-full max-w-[340px] sm:max-w-[440px] lg:max-w-[540px] xl:max-w-[600px] select-none pointer-events-none">
      <Image
        src={heroHandCard}
        alt="Tangan memegang Kartu Darurat MediPass berisi QR Code"
        priority
        className="block w-full h-auto drop-shadow-[0_22px_36px_rgba(15,23,42,0.22)]"
      />
    </div>
  );
}
