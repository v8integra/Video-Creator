/** URL for a file inside the Video-Creator folder (served by the main process, with seeking). */
export const mediaUrl = (rel: string, stamp?: number) =>
  `vc://media/${rel.split('/').map(encodeURIComponent).join('/')}${stamp ? `?v=${stamp}` : ''}`;
