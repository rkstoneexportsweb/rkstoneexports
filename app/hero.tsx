import { useId } from "react";
import { preload } from "react-dom";
import { Download } from "lucide-react";

const artwork = "/stone/collection.webp";

// Coordinates in the original 1500 x 1100 photograph, back to front.
// The cut is the top and left edge of the next slab in the stack.
const slabs = [
  {
    colour: "Green",
    outline: "83,231 740,43 775,52 775,788 115,866 83,851",
    cut: { left: 289, top: 316.5, right: 775, end: 197.3, base: 845 },
    shade: "#25231e",
  },
  {
    colour: "Yellow",
    outline: "289,316.5 927,160 961,169 961,837 321,915 289,901",
    cut: { left: 503, top: 398.5, right: 961, end: 301.7, base: 894 },
    shade: "#281e13",
  },
  {
    colour: "Grey",
    outline: "503,398.5 1110,270 1145,279 1145,895 535,970 503,956",
    cut: { left: 723, top: 483.5, right: 1145, end: 406.8, base: 947 },
    shade: "#282622",
  },
  {
    colour: "Chocolate",
    outline: "723,483.5 1275,383 1310,392 1310,942 755,1020 723,1006",
    cut: { left: 925, top: 572.5, right: 1310, end: 509.6, base: 997 },
    shade: "#211916",
  },
  {
    colour: "Black",
    outline: "925,572.5 1386,497 1422,506 1422,982 957,1060 925,1046",
  },
];

export function StoneStack() {
  const id = useId();
  preload(artwork, { as: "image" });
  return (
    <svg
      className="stone-stack"
      viewBox="0 0 1500 1100"
      role="img"
      aria-label="Stacked limestone slabs in green, yellow, grey, chocolate and black"
    >
      <defs>
        <image id={id} href={artwork} width="1500" height="1100" />
      </defs>
      {slabs.map(({ colour, outline, cut, shade }) => {
        const key = id + colour;
        return (
          <g
            className="slab"
            key={colour}
            data-stone-colour={colour}
            onPointerDown={(event) => {
              if (event.pointerType === "mouse" || !event.isPrimary) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              event.currentTarget.dataset.pressed = "true";
            }}
            onLostPointerCapture={(event) => {
              delete event.currentTarget.dataset.pressed;
            }}
          >
            {/* A stationary hit area prevents hover flicker along the moving edge. */}
            <polygon points={outline} fill="transparent" />
            <g className="slab-layer" pointerEvents="none">
              <clipPath id={key}>
                <polygon points={outline} />
              </clipPath>
              <g clipPath={`url(#${key})`}>
                <polygon points={outline} fill="var(--surface-2)" stroke="var(--border)" strokeWidth="3" />
                {cut ? (
                  <>
                    {/* The original face stays at its native scale. */}
                    <clipPath id={key + "-face"}>
                      <polygon points={`0,0 1500,0 ${cut.right},${cut.end - 0.5} ${cut.left - 0.5},${cut.top - 0.5} ${cut.left - 0.5},1100 0,1100`} />
                    </clipPath>
                    <use href={`#${id}`} clipPath={`url(#${key}-face)`} />
                    <SlabOverlap source={id} cut={cut} shade={shade} />
                  </>
                ) : <use href={`#${id}`} />}
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
}

// Only the strips behind another stone are missing from the photograph.
// Continue the existing texture along the perspective of the bottom edge,
// then extend the upper shadow into the newly exposed strip on lift.
function SlabOverlap({ source, cut, shade }: {
  source: string;
  cut: NonNullable<(typeof slabs)[number]["cut"]>;
  shade: string;
}) {
  const id = useId();
  const { left, right, top, end, base } = cut;
  const slope = (end - top) / (right - left);
  const anchor = top - slope * left - 100;
  const edge = left - 1;
  return (
    <>
      <clipPath id={id + "-base"}>
        <rect x={edge} y={base - 180} width={right - edge} height="184" />
      </clipPath>
      <g clipPath={`url(#${id}-base)`}>
        <rect x={edge} y={base - 180} width={right - edge} height="184" fill={shade} />
        <use href={`#${source}`} opacity=".65"
          transform={`matrix(-3.2 .5 0 1 ${4.2 * edge} ${-.5 * edge - 8})`} />
      </g>
      <linearGradient id={id + "-blend"} gradientUnits="userSpaceOnUse" x1={left - 124} x2={left - 28}>
        <stop stopColor="white" stopOpacity={0} />
        <stop offset={1} stopColor="white" />
      </linearGradient>
      <mask id={id + "-mask"} maskUnits="userSpaceOnUse" x={left - 124} y="0" width={right - left + 124} height="1100">
        <rect width="1500" height="1100" fill={`url(#${id}-blend)`} />
      </mask>
      {/* Align the shadow with the neighbouring edge before extending it.
          Its lower boundary stays fixed throughout the lift and return. */}
      <clipPath id={id + "-band"}>
        <rect x={left - 124} width={right - left + 124} height="99.6" />
      </clipPath>
      <g mask={`url(#${id}-mask)`}>
        <g transform={`matrix(1 ${slope} 0 1 0 ${anchor})`}>
          <g className="slab-shadow" clipPath={`url(#${id}-band)`}>
            <use href={`#${source}`} transform={`matrix(1 ${-slope} 0 1 0 ${-anchor})`} />
          </g>
        </g>
      </g>
    </>
  );
}

export function CatalogueDownload() {
  return (
    <a className="catalogue-download" href="/RK-Stone-Exports-Catalogue.pdf" download>
      <Download aria-hidden="true" />
      Download catalogue
      <small>PDF · 28 MB</small>
    </a>
  );
}
