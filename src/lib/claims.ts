/**
 * Silly, harmless claims for "Need a claim?". Keep them apolitical and short
 * enough to fit the phone board (11 × 8 flaps); a test checks the fit.
 */
export const CLAIMS = [
  "Birds aren't real",
  "The moon landing was filmed in a parking garage",
  "Finland does not exist",
  "The moon is a hologram",
  "Stairs were invented by the elevator lobby",
  "Socks vanish in the dryer on purpose",
  "Glitter is a surveillance device",
  "Daylight saving time is a scam by Big Clock",
  "Pumpkin spice is mind control",
  "Your cat is on a secret payroll",
  "Pigeons recharge on power lines",
  "Mattress stores are all fronts",
  "Wombats invented square dice",
  "The Loch Ness monster is a union worker",
  "Clouds are just sky lint",
] as const;

/** A random claim, never the one already on the board */
export function randomClaim(current: string): string {
  const others = CLAIMS.filter(
    (claim) => claim.toLowerCase() !== current.toLowerCase(),
  );
  return others[Math.floor(Math.random() * others.length)] ?? CLAIMS[0];
}
