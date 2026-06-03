export function getMaidenhead(lat: number, lon: number): string {
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWX";
  const lower = "abcdefghijklmnopqrstuvwx";
  
  lon += 180;
  lat += 90;

  let grid = "";

  // Field
  grid += upper[Math.floor(lon / 20)];
  grid += upper[Math.floor(lat / 10)];

  // Square
  grid += Math.floor((lon % 20) / 2).toString();
  grid += Math.floor((lat % 10) / 1).toString();

  // Subsquare
  grid += lower[Math.floor((lon % 2) * 12)];
  grid += lower[Math.floor((lat % 1) * 24)];

  return grid.toUpperCase();
}
