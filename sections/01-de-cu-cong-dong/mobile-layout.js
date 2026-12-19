// Mobile artboard, in the coordinates of the supplied portrait reference.
// Each placement maps a landmark in the desktop artwork to its mobile position.
export const mobileArtwork = {
  width: 868,
  height: 1144,
  compose(layers) {
    const source = new Map(layers.map(layer => [layer.f, layer]));
    const scene = [];
    const { width, height } = this;

    function place(ids, from, to, sx, sy = sx, shear = 0) {
      function point(x, y) {
        return [
          to[0] + (x - from[0]) * sx + (y - from[1]) * shear,
          to[1] + (y - from[1]) * sy,
        ];
      }
      for (const id of ids) {
        const l = source.get(id);
        const [x, y] = point(l.x, l.y);
        const [cx, cy] = point(l.cx, l.cy);
        const [ax, ay] = point(l.ax, l.ay);
        const placed = {
          ...l,
          x,
          y,
          w: l.w * sx,
          h: l.h * sy,
          cx,
          cy,
          ax,
          ay,
          tip: point(...l.tip),
          oc: l.oc && point(...l.oc),
          wr: (l.wr || 0) * sx,
          fo: (Math.hypot(cx - width / 2, (cy - height / 2) * 1.4) / width) * 1.6,
        };
        if (l.clip) placed.clip = [...point(l.clip[0], l.clip[1]), ...point(l.clip[2], l.clip[3])];
        if (l.role[0] === 'pie') placed.role = ['pie', point(...l.role[1]), l.role[2]];
        if (l.aff || shear) {
          const [ox, oy, xx, xy, yx, yy] = l.aff || [l.x, l.y, l.w, 0, 0, l.h];
          placed.aff = [...point(ox, oy), xx * sx + xy * shear, xy * sy, yx * sx + yy * shear, yy * sy];
        }
        scene.push(placed);
      }
    }

    place(['bg'], [-80, -60], [-32, -32], (this.width + 64) / 2080, (this.height + 64) / 820);
    place(['1'], [735, 262], [501, 146], 1);
    place(['8', '9', '10', '11', '13', '14'], [735, 262], [501, 398], 1.39);
    place(['8', '9', '10', '11'], [735, 263], [358, 146], 1.3);
    place(['43', '45', '47'], [1127, 125], [755, 328], 1.31);
    // A slight lean follows the two winding paths down the sides of the frame.
    place(['20'], [9 + 507, -276 + 219], [275, 110], 1.12, 1.14, 0.09);
    place(['19'], [1209 + 506, -276 + 195], [833, 233], 0.86, 0.94, 0.108);
    place(['21', '22', '23', '24'], [380, 258], [194, 398], 0.98);
    place(['25'], [1526, 72], [755, 166], 1.07);
    place(['30'], [57, 215.5], [71, 514], 1.07);
    // Layer 39 is the chin below the lips in the other desktop profile.
    // Register its top edge to layer 60, using the same clip and parallax pivot.
    const chin = source.get('39');
    source.set('chin', {
      ...source.get('60'),
      f: 'chin',
      tex: chin.tex,
      row: chin.row,
      x: 373.4,
      y: 740,
      w: 318.5,
      h: 83,
      cx: 532.65,
      cy: 781.5,
    });
    place(['55', '57', '60', '61', '62', 'chin'], [735, 508], [266, 902], 0.95);
    place(['32', '33', 'zt', 'u0', 'u1', 'u2', 'u3'], [1407, 261], [735, 793], 0.855);
    // Slopes dx/dy measured from the alpha edges of layers 32 and 46.
    const panelSlope = -0.65061;
    const sliceSlope = -0.47772;
    const splitPivot = [735.22 + panelSlope * (1158 - 793), 1158];
    for (const id of ['44', '46']) {
      place([id], [865, 698.7], splitPivot, 1.7);
      const slice = scene[scene.length - 1];
      slice.restRotation = Math.atan(sliceSlope) - Math.atan(panelSlope);
      slice.role = ['pie', splitPivot, slice.role[2]];
      slice.fo = (Math.hypot(splitPivot[0] - width / 2, (splitPivot[1] - height / 2) * 1.4) / width) * 1.6;
    }
    return scene;
  },
};
