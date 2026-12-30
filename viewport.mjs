// Landmarks in the two encodes. The assembly has a longer section of the
// scroll track, and the last few percent hold the engraving before release.
export const fps = 24;
export const frames = [0, 100, 159, 208, 336];
export const end = frames.at(-1);
const positions = [0, .26, .44, .615, .952];
export const clamp = v => Math.max(0, Math.min(1, v));
export const mix = (a,b,u) => a+(b-a)*u;
export const ease = v => { const u=clamp(v);return u*u*(3-2*u); };
function remap(value,from,to) {
  let i=0;
  while (i<from.length-2 && value>from[i+1]) i++;
  return mix(to[i],to[i+1],clamp((value-from[i])/(from[i+1]-from[i])));
}
export const atScroll = y => remap(y,positions,frames);
export const scrollOf = frame => remap(frame,frames,positions);
export const railProgress = frame => remap(frame,frames,[0,.25,.5,.75,1]);
export const stageAt = f => f<62 ? 0 : f<121 ? 1 : f<178 ? 2 : f<225 ? 3 : 4;
export const frameTime = frame => (Math.round(clamp(frame/end)*end)+.25)/fps;
