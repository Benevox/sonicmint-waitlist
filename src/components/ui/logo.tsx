import Image from "next/image";

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <Image src={dark ? "/images/logo-mark-dark.svg" : "/images/logo-mark.svg"} alt="" width={54} height={47} unoptimized className="max-sm:h-auto max-sm:w-9" />
      <span className={`font-display text-[25.2px] leading-[28px] max-sm:text-lg ${dark ? "text-black" : "text-white"}`}>SonicMint</span>
    </span>
  );
}
