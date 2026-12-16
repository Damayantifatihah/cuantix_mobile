
import type {
  BookedSeatRecord,
  SeatingZone,
  StagePosition,
} from "@/types/seating";

const VIEW_WIDTH = 800;
const VIEW_HEIGHT = 500;
const CENTER_X = VIEW_WIDTH / 2;
const CENTER_Y = VIEW_HEIGHT / 2;

/* =========================================
   LABEL BARIS DAN KODE KURSI
========================================= */

export function getRowLabel(rowIndex: number): string {
  let index = rowIndex + 1;
  let label = "";

  while (index > 0) {
    index--;
    label = String.fromCharCode(65 + (index % 26)) + label;
    index = Math.floor(index / 26);
  }

  return label;
}

export function formatSeatCode(
  zone: SeatingZone,
  rowIndex: number,
  colIndex: number
): string {
  const row = getRowLabel(rowIndex);
  const prefix = String(zone.rowPrefix || "").trim().toUpperCase();

  if (!prefix || prefix === "A") {
    return `${row}${colIndex + 1}`;
  }

  return `${prefix}${row}${colIndex + 1}`;
}

/* =========================================
   STATUS KURSI
========================================= */

export function isSeatBooked(
  bookedSeats: BookedSeatRecord[],
  section: string,
  seatCode: string
): boolean {
  return bookedSeats.some((item) => {
    return (
      String(item.section || "").toLowerCase() ===
        section.toLowerCase() &&
      String(item.seat).toUpperCase() === seatCode.toUpperCase()
    );
  });
}

/* =========================================
   TRANSFORMASI ARSITEKTUR VENUE
========================================= */

export function getArchitectureGroupTransform(
  stagePosition: StagePosition
): string {
  switch (stagePosition) {
    case "bottom":
      return "rotate(180 400 250)";

    case "left":
      return "rotate(90 400 250)";

    case "right":
      return "rotate(-90 400 250)";

    case "top":
    default:
      return "";
  }
}

export function mapArchitecturePoint(
  x: number,
  y: number,
  stagePosition: StagePosition
): { x: number; y: number } {
  const dx = x - CENTER_X;
  const dy = y - CENTER_Y;

  switch (stagePosition) {
    case "bottom":
      return {
        x: CENTER_X - dx,
        y: CENTER_Y - dy,
      };

    case "left":
      return {
        x: CENTER_X - dy,
        y: CENTER_Y + dx,
      };

    case "right":
      return {
        x: CENTER_X + dy,
        y: CENTER_Y - dx,
      };

    case "top":
    default:
      return { x, y };
  }
}

/* =========================================
   POSISI PANGGUNG
========================================= */

export function getStageLayerCoords(
  position: StagePosition
) {
  const stageWidth = 220;
  const stageHeight = 48;

  let stage = {
    x: 290,
    y: 20,
    width: stageWidth,
    height: stageHeight,
  };

  let catwalk = {
    x: 365,
    y: 68,
    width: 70,
    height: 55,
  };

  let text = {
    x: 400,
    y: 49,
    transform: undefined as string | undefined,
    fontSize: 15,
    letterSpacing: 1.5,
  };

  let glowPath =
    "M 290 20 L 510 20 L 610 190 Q 400 250 190 190 Z";

  if (position === "bottom") {
    stage = {
      x: 290,
      y: 432,
      width: stageWidth,
      height: stageHeight,
    };

    catwalk = {
      x: 365,
      y: 377,
      width: 70,
      height: 55,
    };

    text = {
      ...text,
      y: 461,
    };

    glowPath =
      "M 290 480 L 510 480 L 610 310 Q 400 250 190 310 Z";
  }

  if (position === "left") {
    stage = {
      x: 20,
      y: 140,
      width: stageHeight,
      height: stageWidth,
    };

    catwalk = {
      x: 68,
      y: 215,
      width: 55,
      height: 70,
    };

    text = {
      ...text,
      x: 44,
      y: 250,
      transform: "rotate(-90 44 250)",
      fontSize: 12,
      letterSpacing: 1,
    };

    glowPath =
      "M 20 140 L 20 360 L 190 410 Q 250 250 190 90 Z";
  }

  if (position === "right") {
    stage = {
      x: 732,
      y: 140,
      width: stageHeight,
      height: stageWidth,
    };

    catwalk = {
      x: 677,
      y: 215,
      width: 55,
      height: 70,
    };

    text = {
      ...text,
      x: 756,
      y: 250,
      transform: "rotate(90 756 250)",
      fontSize: 12,
      letterSpacing: 1,
    };

    glowPath =
      "M 780 140 L 780 360 L 610 410 Q 550 250 610 90 Z";
  }

  return {
    stage,
    catwalk,
    text,
    glowPath,
  };
}

/* =========================================
   BENTUK ZONA TEMPAT DUDUK
========================================= */

function getZoneCenter(zone: SeatingZone) {
  return {
    x: zone.x + zone.width / 2,
    y: zone.y + zone.height / 2,
  };
}

function roundedRectPath(
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): string {
  const r = Math.max(
    0,
    Math.min(radius, width / 2, height / 2)
  );

  return [
    `M ${x + r} ${y}`,
    `L ${x + width - r} ${y}`,
    `Q ${x + width} ${y} ${x + width} ${y + r}`,
    `L ${x + width} ${y + height - r}`,
    `Q ${x + width} ${y + height} ${x + width - r} ${y + height}`,
    `L ${x + r} ${y + height}`,
    `Q ${x} ${y + height} ${x} ${y + height - r}`,
    `L ${x} ${y + r}`,
    `Q ${x} ${y} ${x + r} ${y}`,
    "Z",
  ].join(" ");
}

export function getZonePath(
  zone: SeatingZone,
  stagePosition: StagePosition
): string | null {
  const x = zone.x;
  const y = zone.y;
  const w = zone.width;
  const h = zone.height;

  const shape = String(zone.shape || "rect");

  if (shape === "rect" || shape === "rounded") {
    if (shape === "rect") return "";
    return roundedRectPath(x, y, w, h, 12);
  }

  if (shape === "balcony") {
    return roundedRectPath(x, y, w, h, 18);
  }

  if (shape === "trapezoid") {
    return [
      `M ${x + w * 0.18} ${y}`,
      `L ${x + w * 0.82} ${y}`,
      `L ${x + w} ${y + h}`,
      `L ${x} ${y + h}`,
      "Z",
    ].join(" ");
  }

  if (shape === "arc" || shape === "amphitheater_arc") {
    return [
      `M ${x} ${y + h}`,
      `Q ${x + w / 2} ${y - h * 0.55} ${x + w} ${y + h}`,
      `L ${x + w * 0.86} ${y + h}`,
      `Q ${x + w / 2} ${y - h * 0.12} ${x + w * 0.14} ${y + h}`,
      "Z",
    ].join(" ");
  }

  if (shape === "curved_top") {
    return [
      `M ${x} ${y + h}`,
      `L ${x} ${y + h * 0.3}`,
      `Q ${x + w / 2} ${y - h * 0.25} ${x + w} ${y + h * 0.3}`,
      `L ${x + w} ${y + h}`,
      "Z",
    ].join(" ");
  }

  if (shape === "curved_bottom") {
    return [
      `M ${x} ${y}`,
      `L ${x + w} ${y}`,
      `L ${x + w} ${y + h * 0.7}`,
      `Q ${x + w / 2} ${y + h * 1.25} ${x} ${y + h * 0.7}`,
      "Z",
    ].join(" ");
  }

  if (shape === "curved_left") {
    return [
      `M ${x + w} ${y}`,
      `L ${x + w} ${y + h}`,
      `L ${x + w * 0.25} ${y + h}`,
      `Q ${x - w * 0.25} ${y + h / 2} ${x + w * 0.25} ${y}`,
      "Z",
    ].join(" ");
  }

  if (shape === "curved_right") {
    return [
      `M ${x} ${y}`,
      `L ${x + w * 0.75} ${y}`,
      `Q ${x + w * 1.25} ${y + h / 2} ${x + w * 0.75} ${y + h}`,
      `L ${x} ${y + h}`,
      "Z",
    ].join(" ");
  }

  if (shape === "polygon" && zone.points?.length) {
    const points = zone.points.map((point) => ({
      x: x + point.x,
      y: y + point.y,
    }));

    return (
      points
        .map(
          (point, index) =>
            `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
        )
        .join(" ") + " Z"
    );
  }

  return null;
}

/* =========================================
   DETAIL GARIS BAGIAN DALAM BALKON
========================================= */

export function getBalconyInsetPath(
  zone: SeatingZone,
  stagePosition: StagePosition
): string {
  const inset = 8;

  const x = zone.x + inset;
  const y = zone.y + inset;
  const w = Math.max(0, zone.width - inset * 2);
  const h = Math.max(0, zone.height - inset * 2);

  const shape = String(zone.shape || "balcony");

  if (shape === "arc" || shape === "amphitheater_arc") {
    return [
      `M ${x} ${y + h}`,
      `Q ${x + w / 2} ${y - h * 0.45} ${x + w} ${y + h}`,
    ].join(" ");
  }

  return roundedRectPath(x, y, w, h, 12);
}
