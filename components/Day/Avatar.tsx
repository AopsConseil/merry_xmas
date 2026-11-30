import Image from "next/image";

const participantPhotos: Partial<Record<string, string>> = {
  ivan: "/people/ivan.png",
  anna: "/people/anna.jpg",
  vincent: "/people/vincent.jpg",
  nathalie: "/people/nathalie.png",
  maxime: "/people/maxime.png",
  jp: "/people/jp.jpg",
  jc: "/people/jc.png",
  fx: "/people/fx.webp",
  josephine: "/people/josephine.jpg",
  sylvain: "/people/sylvain.png",
  sebastien: "/people/sebastien.png",
  florence: "/people/florence.jpg",
  charlotte: "/people/charlotte.jpg",
  eliot: "/people/eliot.jpg",
};

// Cadrage par personne : les portraits sont recadrés en haut (visage), et les
// photos larges où le visage est petit (fx, jp) sont zoomées sur le visage.
const framing: Partial<
  Record<string, { position: string; zoom?: number; origin?: string }>
> = {
  anna: { position: "50% 0%" },
  florence: { position: "50% 0%" },
  josephine: { position: "50% 0%" },
  maxime: { position: "50% 0%" },
  vincent: { position: "50% 0%" },
  sebastien: { position: "50% 0%" },
  charlotte: { position: "50% 5%" },
  eliot: { position: "50% 5%" },
  fx: { position: "50% 0%", zoom: 2.4, origin: "50% 22%" },
  jp: { position: "50% 0%", zoom: 2.4, origin: "50% 26%" },
};

export function Avatar({
  id,
  name,
  size = 32,
}: {
  id: string;
  name: string;
  size?: number;
}) {
  const photo = participantPhotos[id];
  const frame = framing[id];
  const style = { width: size, height: size };

  return photo ? (
    <div
      style={style}
      className="relative shrink-0 rounded-full overflow-hidden border border-slate-600 bg-slate-800"
    >
      <Image
        src={photo}
        alt=""
        width={size}
        height={size}
        className="h-full w-full object-cover"
        style={{
          objectPosition: frame?.position ?? "50% 20%",
          transform: frame?.zoom ? `scale(${frame.zoom})` : undefined,
          transformOrigin: frame?.origin,
        }}
        sizes={`${size}px`}
      />
    </div>
  ) : (
    <div
      style={style}
      aria-hidden
      className="shrink-0 rounded-full border border-slate-600 bg-slate-800 flex items-center justify-center text-xs font-semibold text-slate-100"
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );
}
