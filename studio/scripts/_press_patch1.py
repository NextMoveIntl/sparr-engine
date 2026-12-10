import sys


def sub(p, pairs):
    s = open(p, encoding="utf-8").read()
    for a, b in pairs:
        if a not in s:
            print("MISSING in", p, ":", a[:80])
            sys.exit(1)
        s = s.replace(a, b, 1)
    open(p, "w", encoding="utf-8").write(s)


# ---- props: posts in front of the lens are not drawn
sub(
    "src/SparrPressReel/props.tsx",
    [
        (
            "export const RopeRing: React.FC<{ cam: THREE.Vector3; open?: number; logo?: THREE.Texture; dent?: number; dentZ?: number }> = ({ cam, open = 0, logo, dent = 0, dentZ = 0 }) => {",
            "export const RopeRing: React.FC<{ cam: THREE.Vector3; look: THREE.Vector3; open?: number; logo?: THREE.Texture; dent?: number; dentZ?: number }> = ({ cam, look, open = 0, logo, dent = 0, dentZ = 0 }) => {",
        ),
        (
            """        const toCam = Math.max(Math.sign(x) * cam.x - R, Math.sign(z) * cam.z - R);
        const near = clamp01(toCam / 0.8) * clamp01((Math.min(Math.sign(x) * cam.x, Math.sign(z) * cam.z) - R + 0.4) / 0.8);
        if (near > 0.6 || vis <= 0.01) return null;""",
            """        // a post between a low lens and the men is not drawn. The test is 17 degrees either side
        // of the view axis, wider than the frame (10), so it comes and goes off screen.
        const vx = x - cam.x;
        const vz = z - cam.z;
        const dx = look.x - cam.x;
        const dz = look.z - cam.z;
        const dl = Math.hypot(dx, dz) || 1;
        const depth = (vx * dx + vz * dz) / dl;
        const side = Math.abs(vx * dz - vz * dx) / dl;
        const blocking = cam.y < 5 && depth > 0 && depth < dl - 0.2 && Math.atan2(side, depth) < 0.3;
        if (blocking || vis <= 0.01) return null;""",
        ),
        (
            "export const HeavyBag: React.FC<{ x: number; z: number; angle: number; hookY?: number }> = ({ x, z, angle, hookY = 3.3 }) => {",
            "export const HeavyBag: React.FC<{ x: number; z: number; angle: number; hookY?: number }> = ({ x, z, angle, hookY = 3.02 }) => {",
        ),
        (
            '              <meshBasicMaterial color="#C21026" transparent opacity={0.42 * his} depthWrite={false} />',
            '              <meshBasicMaterial color="#C21026" transparent opacity={0.34 * his} depthWrite={false} />',
        ),
    ],
)

# ---- index: the lens keeps the two men in profile; flash; rope ring look
sub(
    "src/SparrPressReel/index.tsx",
    [
        (
            """  const whip = whipAt(t);
  let cam = applyWhip(camAt(SHOTS[w], t, focus, span, 0.8), cover ? 0 : whip.ang);""",
            """  const whip = whipAt(t);
  let cam = camAt(SHOTS[w], t, focus, span, 0.8);
  // where the fight turns, the lens goes round with it: the shot's azimuth is measured from the
  // line between the two men, so one never hides the other. Not from above.
  const follow = FOLLOW[w] ?? 0;
  if (follow && hero && mate) {
    const t0 = T.CUTS.find(([, id]) => id === w)![0];
    let phi = 0;
    for (let i = 0; i < 8; i++) {
      const ts = Math.max(t0, t - i * 0.1);
      const a = hero.at(ts).pos;
      const b = mate.at(ts).pos;
      phi += Math.atan2(a[1] - b[1], a[0] - b[0]) / 8;
    }
    phi *= follow * (1 - ss(4, 7, cam.pos.y));
    if (Math.abs(phi) > 1e-4) {
      const m = focus("M", t);
      const rot = (v: THREE.Vector3) => {
        const x = v.x - m[0];
        const z = v.z - m[1];
        return new THREE.Vector3(m[0] + x * Math.cos(phi) - z * Math.sin(phi), v.y, m[1] + x * Math.sin(phi) + z * Math.cos(phi));
      };
      cam = { ...cam, pos: rot(cam.pos), target: rot(cam.target) };
    }
  }
  cam = applyWhip(cam, cover ? 0 : whip.ang);""",
        ),
        (
            "type Draw = { key: string; out: ActorOut; look: Look };",
            "type Draw = { key: string; out: ActorOut; look: Look };\nconst FOLLOW: Partial<Record<T.WorldId, number>> = { C: 1, F: 0.65, G: 0.85 };",
        ),
        ("<RopeRing cam={cam.pos} logo={logo}", "<RopeRing cam={cam.pos} look={cam.target} logo={logo}"),
        ("opacity: hitFlash * 0.35 }}", "opacity: hitFlash * 0.27 }}"),
        ("      const [gx, gy] = floorPt(0.15, -0.75);", "      const [gx, gy] = floorPt(-0.2, -1.35);"),
        ("      const [px, py] = floorPt(1.9, -0.55);", "      const [px, py] = floorPt(1.75, -0.95);"),
        (
            "    const names = win(t, D.cardOut, D.cardOut + 0.3, T.T_.TG - 0.3, T.T_.TG - 0.1);",
            "    const names = win(t, D.cardOut, D.cardOut + 0.3, D.label - 0.45, D.label - 0.25);",
        ),
        ('<Wrong key="x1" t={t} at={D.x1} hold={0.75} text="خط مستقيم" />', '<Wrong key="x1" t={t} at={D.x1} hold={0.75} text="خط مستقيم" y={262} />'),
        ('<Wrong key="x2" t={t} at={D.x2} hold={0.5} text="خطوة لورا" dim />', '<Wrong key="x2" t={t} at={D.x2} hold={0.5} text="خطوة لورا" dim y={262} />'),
        ('<Wrong key="war" t={t} at={D.x} hold={D.xOut - D.x} text="حرب ضرب" />', '<Wrong key="war" t={t} at={D.x} hold={D.xOut - D.x} text="حرب ضرب" y={262} />'),
    ],
)

# ---- ui: the little ring's readout on one line; Wrong a little smaller
sub(
    "src/SparrPressReel/ui.tsx",
    [
        (
            '<div style={{ marginTop: 8, display: "flex", alignItems: "baseline", justifyContent: "center", gap: 10, direction: "rtl",',
            '<div style={{ marginTop: 8, display: "flex", alignItems: "baseline", justifyContent: "center", gap: 8, direction: "rtl", whiteSpace: "nowrap",',
        ),
        (
            "<span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 24, color: danger ? C.bone : C.steel }}>ورا ظهرك</span>",
            '<span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 22, color: danger ? C.bone : C.steel, whiteSpace: "nowrap" }}>ورا ظهرك</span>',
        ),
        (
            'fontFamily: ALEX, fontWeight: 900, fontSize: 66, color: C.bone, background: C.ia(0.7), border: `3px solid ${C.red}`, padding: "2px 24px"',
            'fontFamily: ALEX, fontWeight: 900, fontSize: 58, color: C.bone, background: C.ia(0.7), border: `3px solid ${C.red}`, padding: "2px 22px"',
        ),
        ('        <svg width={84} height={84} viewBox="0 0 84 84">', '        <svg width={76} height={76} viewBox="0 0 84 84">'),
    ],
)

# ---- timeline: when the little ring is on
sub(
    "src/SparrPressReel/timeline.ts",
    [
        ("  [K.youStep - 0.2, K.but - 0.3],", "  [K.youStep - 0.2, DA.bell + 0.25],"),
        ("  [K.hatton2 + 0.4, TG - 0.2],", "  [K.hatton2 + 0.4, DF.label - 0.5],"),
    ],
)

# ---- shots
sub(
    "src/SparrPressReel/shots.ts",
    [
        (
            '    S(DA.stop, DA.lane - 0.25, "H", [6, -8], [5, 4], [4.4, 3.8], [1.22, 1.3], [34, 31], { up: 0.04, sway: 0.15, dx: [0.1, 0.16] }),',
            '    S(DA.stop, DA.lane - 0.25, "H", [-26, -46], [5, 4], [4.6, 3.9], [1.22, 1.3], [34, 31], { up: 0.04, sway: 0.15 }),',
        ),
        (
            '    S(DA.lane - 0.25, n("A"), [0.45, 0], [0, 0], [70, 76], [16.5, 16], [0.3, 0.3], [34, 34], { ...TOP, ease: "out" }),',
            '    S(DA.lane - 0.25, n("A"), [0, 0], [0, 0], [58, 63], [18, 17.5], [0.3, 0.3], [34, 34], { ...TOP, ease: "out" }),',
        ),
        (
            '    S(DC.oneBack, DC.chips[0], "M", [16, 30], [8, 20], [4.4, 5.2], [1.08, 0.95], [34, 34], { sway: 0.3 }),',
            '    S(DC.oneBack, DC.chips[0], "M", [16, 8], [8, 16], [4.4, 5.2], [1.08, 1.0], [34, 34], { sway: 0.3 }),',
        ),
        (
            '    S(DC.chips[0], DC.over, "M", [30, 38], [20, 16], [5.2, 4.8], [0.95, 1.0], [34, 34], { sway: 0.25 }),',
            '    S(DC.chips[0], DC.over, "M", [8, -6], [16, 12], [5.2, 4.8], [1.0, 1.05], [34, 34], { sway: 0.25 }),',
        ),
        (
            '    S(DC.over, n("C"), [DC.his[0] + 0.35, 0.25], [0, 0], [70, 76], [15.5, 15], [0.3, 0.3], [34, 34], { ...TOP, ease: "out" }),',
            '    S(DC.over, n("C"), [0, 0], [0, 0], [58, 63], [18, 17.5], [0.3, 0.3], [34, 34], { ...TOP, ease: "out" }),',
        ),
        (
            '    S(DE.clinch, DE.exit, "M", [-8, 16], [4, 12], [4.2, 4.6], [1.15, 1.05], [34, 34], { sway: 0.45 }),',
            '    S(DE.clinch, DE.exit, "M", [-8, 10], [4, 40], [4.2, 4.6], [1.15, 0.9], [34, 34], { sway: 0.4, up: 0.08 }),',
        ),
        (
            '    S(DE.exit, DE.over, "M", [16, 24], [12, 14], [4.6, 5.0], [1.05, 1.0], [34, 34], { sway: 0.3 }),',
            '    S(DE.exit, DE.over, "M", [10, 22], [40, 16], [4.6, 5.0], [0.9, 1.0], [34, 34], { sway: 0.3 }),',
        ),
        (
            '    S(DE.over, n("E"), [0.2, 0], [0, 0], [70, 76], [16.5, 16], [0.3, 0.3], [34, 34], { ...TOP, ease: "out" }),',
            '    S(DE.over, n("E"), [0, 0], [0, 0], [58, 63], [18, 17.5], [0.3, 0.3], [34, 34], { ...TOP, ease: "out" }),',
        ),
        (
            '    S(DF.cardOut, DF.ten, "M", [-6, 22], [5, 10], [4.2, 4.6], [1.1, 1.05], [34, 34], { sway: 0.5 }),',
            '    S(DF.cardOut, DF.ten, "M", [-6, 8], [5, 10], [4.2, 4.6], [1.1, 1.05], [34, 34], { sway: 0.5 }),',
        ),
        (
            '    S(DF.ten, DF.pivot, "M", [22, 10], [10, 6], [4.6, 4.2], [1.05, 1.1], [34, 34], { sway: 0.5 }),',
            '    S(DF.ten, DF.pivot, "M", [8, 2], [10, 6], [4.6, 4.2], [1.05, 1.1], [34, 34], { sway: 0.5 }),',
        ),
        (
            '    S(DF.pivot, DF.land + 0.3, "M", [10, 0], [6, 3], [4.2, 3.9], [1.1, 1.18], [34, 33], { sway: 0.3, ease: "lin" }),',
            '    S(DF.pivot, DF.land + 0.3, "M", [2, -4], [6, 3], [4.2, 3.9], [1.1, 1.18], [34, 33], { sway: 0.3, ease: "lin" }),',
        ),
        (
            '    S(DF.land + 0.3, n("F"), "M", [0, -10], [3, 6], [3.9, 4.4], [1.18, 1.05], [33, 34], { sway: 0.2 }),',
            '    S(DF.land + 0.3, n("F"), "M", [-4, -10], [3, 6], [3.9, 4.4], [1.18, 1.05], [33, 34], { sway: 0.2 }),',
        ),
        (
            '    S(DG.x, K.butTo, "M", [4, 20], [6, 12], [4.2, 4.8], [1.1, 1.0], [34, 34], { sway: 0.3 }),',
            '    S(DG.x, K.butTo, "M", [4, 10], [6, 12], [4.2, 4.8], [1.1, 1.0], [34, 34], { sway: 0.3 }),',
        ),
        (
            '    S(K.butTo, n("G"), "M", [20, 4], [12, 6], [4.8, 4.2], [1.0, 1.1], [34, 34], { sway: 0.45 }),',
            '    S(K.butTo, n("G"), "M", [10, 0], [12, 6], [4.8, 4.2], [1.0, 1.1], [34, 34], { sway: 0.45 }),',
        ),
        (
            '    S(DJ.clinch, DJ.endIn, "M", [2, 18], [4, 10], [4.0, 4.6], [1.12, 1.05], [34, 34], { sway: 0.4 }),',
            '    S(DJ.clinch, DJ.exit, "M", [2, 12], [4, 38], [4.0, 4.6], [1.12, 0.9], [34, 34], { sway: 0.4, up: 0.08 }),\n    S(DJ.exit, DJ.endIn, "M", [12, 18], [38, 14], [4.6, 4.8], [0.9, 1.02], [34, 34], { sway: 0.3 }),',
        ),
        (
            '    S(DJ.endIn, n("J"), "M", [18, 24], [10, 11], [4.6, 5.0], [1.05, 1.0], [34, 34], { sway: 0.2 }),',
            '    S(DJ.endIn, n("J"), "M", [18, 24], [14, 12], [4.8, 5.0], [1.02, 1.0], [34, 34], { sway: 0.2 }),',
        ),
    ],
)
print("patched")
