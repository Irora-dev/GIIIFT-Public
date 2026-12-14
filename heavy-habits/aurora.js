// A drifting curtain of light. Draw at half resolution and composite with the painted sky.
export function aurora(canvas, palette = ['92,97,250', '27,229,199', '95,255,194']) {
  const ctx = canvas.getContext('2d');
  const width = 540, height = 260;
  canvas.width = width;
  canvas.height = height;
  const gradients = palette.map((rgb) => {
    const fill = ctx.createLinearGradient(0, -100, 0, 5);
    for (const [p, alpha] of [[0, 0], [.56, .23], [.88, .8], [.97, .45], [1, 0]]) {
      fill.addColorStop(p, 'rgba(' + rgb + ',' + alpha + ')');
    }
    return fill;
  });
  let last = -1;
  return (time) => {
    if (time >= last && time - last < .048) return;
    last = time;
    ctx.resetTransform();
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';
    const pulse = .5 + .5 * Math.sin(time * .76 - .8);
    for (let i = 0; i < width; i++) {
      const u = i / width, t = time * .36;
      const curtain = .35 + .095 * Math.sin(6 * u + t) +
        .047 * Math.sin(14 * u - t * .6 + .8 * Math.sin(8 * u + t));
      const fold = .038 * Math.sin(23 * u + t * 1.3);
      const power = (.24 + .52 * pulse) * (.5 + .5 * Math.cos(u * 6.28 + .3 * Math.sin(t))) + .13;
      const strands = .79 + .1 * Math.sin(i * .68 + t * 5) + .1 * Math.sin(i * .15 - t * 3);
      for (let j = 0; j < 3; j++) {
        const base = curtain + fold + j * .054 + .043 * Math.sin(11 * u + j + t);
        ctx.setTransform(1, 0, -.09 + .13 * Math.cos(t + 7 * u), 1, i, Math.round(base * height));
        ctx.globalAlpha = power * strands * (j === 2 ? .35 : 1);
        ctx.fillStyle = gradients[j];
        ctx.fillRect(0, -100, 1.3, 106);
      }
    }
  };
}
