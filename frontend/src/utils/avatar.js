const TINTS = [
  'bg-lagoon-soft text-lagoon-ink',
  'bg-garnet-soft text-garnet-ink',
  'bg-marigold-soft text-marigold-ink',
];

// The same name always gets the same colour.
export function avatarColor(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return TINTS[Math.abs(hash) % TINTS.length];
}
