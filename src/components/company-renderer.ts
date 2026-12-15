import type { createHomeNeuralRenderer } from './home-neural-renderer';

type Frame = Parameters<ReturnType<typeof createHomeNeuralRenderer>['draw']>[0];

// Geometry follows the physical Native AI sign: circular N, striped lime faces,
// black extruded edges and the angular, open-A wordmark.
export function createCompanyRenderer() {
  const symbol = new Path2D();
  symbol.arc(0, 0, 1, 0, Math.PI * 2);
  symbol.moveTo(.78, 0);
  symbol.arc(0, 0, .78, 0, Math.PI * 2, true);
  symbol.moveTo(-.48, .58);
  symbol.lineTo(-.48, -.61);
  symbol.lineTo(.28, .19);
  symbol.lineTo(.28, -.61);
  symbol.lineTo(.49, -.4);
  symbol.lineTo(.49, .59);
  symbol.lineTo(-.27, -.19);
  symbol.lineTo(-.27, .78);
  symbol.closePath();

  const wordmark = new Path2D();
  const glyphs: Record<string, number[][][]> = {
    N: [[[0,1],[0,0],[1,1],[1,0]]],
    A: [[[0,1],[.5,0],[1,1]]],
    T: [[[0,0],[1,0]],[[.5,0],[.5,1]]],
    I: [[[.5,0],[.5,1]]],
    V: [[[0,0],[.5,1],[1,0]]],
    E: [[[1,0],[0,0],[0,1],[1,1]],[[0,.5],[.85,.5]]],
  };
  let cursor = -1.47;
  for (const letter of 'NATIVE AI') {
    if (letter === ' ') { cursor += .18; continue; }
    for (const points of glyphs[letter]) {
      points.forEach(([x,y], i) => {
        const px = cursor + x * .27, py = 1.34 + y * .29;
        if (i === 0) wordmark.moveTo(px, py); else wordmark.lineTo(px, py);
      });
    }
    cursor += .385;
  }

  function draw(f: Frame) {
    const { ctx, mobile } = f;
    const t = f.reduced ? 0 : f.time;
    const scale = f.size * (mobile ? .82 : .88);
    const cx = f.centerX, cy = f.centerY - scale * .26;
    const yaw = -.16 + f.rotationX * .14 + Math.sin(t * .22) * .025;
    const bob = f.reduced ? 0 : Math.sin(t * .65) * 5;
    ctx.save();
    ctx.globalAlpha = f.reduced ? 1 : Math.min(1, f.time / .8);

    const halo = ctx.createRadialGradient(cx, cy, scale * .25, cx, cy, scale * 1.8);
    halo.addColorStop(0, '#a1e83020');
    halo.addColorStop(.55, '#76b9000c');
    halo.addColorStop(1, '#76b90000');
    ctx.fillStyle = halo;
    ctx.fillRect(cx-scale*2, cy-scale*2, scale*4, scale*4);

    // A soft elliptical floor shadow anchors the floating sign.
    ctx.save();
    ctx.translate(cx, cy + scale * 1.94);
    ctx.scale(1, .16);
    const shadow = ctx.createRadialGradient(0,0,0,0,0,scale*1.4);
    shadow.addColorStop(0,'#76b90024');
    shadow.addColorStop(.45,'#03090566');
    shadow.addColorStop(1,'#03090500');
    ctx.fillStyle = shadow;
    ctx.fillRect(-scale*1.5,-scale*1.5,scale*3,scale*3);
    ctx.restore();

    ctx.translate(cx, cy + bob);
    ctx.transform(Math.cos(yaw), -.045, .025 + f.rotationY * .035, 1, 0, 0);
    ctx.scale(scale, scale);
    ctx.lineJoin = 'miter';
    ctx.lineCap = 'butt';
    const paint = (path: Path2D, text: boolean, fill: string | CanvasGradient) => {
      if (text) {
        ctx.lineWidth = .065;
        ctx.strokeStyle = fill;
        ctx.stroke(path);
      } else {
        ctx.fillStyle = fill;
        ctx.fill(path, 'evenodd');
      }
    };
    // Layered offsets create solid extrusion, including the inner ring wall.
    for (let layer = 24; layer >= 0; layer--) {
      ctx.save();
      ctx.translate(layer * .0035, layer * .0031);
      const tone = layer === 24 ? '#34472b' : layer > 19 ? '#1d2c1c' : '#090f0a';
      paint(symbol, false, tone);
      paint(wordmark, true, tone);
      ctx.restore();
    }
    ctx.strokeStyle = '#c2fa7155';
    ctx.lineWidth = .008;
    ctx.stroke(symbol);
    const face = ctx.createLinearGradient(-.8,-1, .9,1.65);
    face.addColorStop(0,'#ddff8f');
    face.addColorStop(.28,'#b2ef32');
    face.addColorStop(.6,'#8fd016');
    face.addColorStop(1,'#c2f85c');
    // Clip vertical grooves to each luminous face, preserving transparent gaps.
    ctx.save();
    ctx.clip(symbol, 'evenodd');
    ctx.fillStyle = face;
    ctx.fillRect(-1,-1,2,2);
    ctx.fillStyle = '#101b0be0';
    for(let x=-1; x<1; x+=.025) ctx.fillRect(x,-1,.007,2);
    ctx.restore();
    paint(wordmark, true, face);
    ctx.save();
    ctx.globalAlpha *= .3;
    ctx.lineWidth = .008;
    ctx.strokeStyle = '#edffc1';
    ctx.stroke(symbol);
    ctx.restore();
    ctx.restore();
  }
  return { draw, dispose: () => {} };
}

