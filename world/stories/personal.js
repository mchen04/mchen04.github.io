import { play } from '../player.js';
import market from './market.js';

export async function playProject(name) {
  const { default: story } = await import(`./personal/${name}.js`);
  play((ctx, night, foot) => market(ctx, night, foot, story));
}
