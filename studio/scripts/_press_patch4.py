import sys


def sub(p, pairs):
    s = open(p, encoding="utf-8").read()
    for a, b in pairs:
        if a not in s:
            print("MISSING in", p, ":", a[:80])
            sys.exit(1)
        s = s.replace(a, b, 1)
    open(p, "w", encoding="utf-8").write(s)


sub(
    "src/SparrPressReel/index.tsx",
    [
        # the lens anticipates the turn instead of trailing it
        ("      const ts = Math.max(t0, t - i * 0.1);", "      const ts = Math.max(t0, t + 0.4 - i * 0.1);"),
    ],
)
sub(
    "src/SparrPressReel/actor.ts",
    [
        # a collar tie, not a bear hug: the hands go forward and in, the elbows stay down
        ("      p.handL.x += 0.09 * c;\n      p.handL.z += 0.25 * c;\n      p.handL.y -= 0.04 * c;", "      p.handL.x -= 0.03 * c;\n      p.handL.z += 0.2 * c;\n      p.handL.y += 0.03 * c;"),
        ("      p.handR.x -= 0.09 * c;\n      p.handR.z += 0.27 * c;\n      p.handR.y -= 0.04 * c;", "      p.handR.x += 0.03 * c;\n      p.handR.z += 0.22 * c;\n      p.handR.y += 0.03 * c;"),
    ],
)
sub(
    "src/SparrPressReel/shots.ts",
    [
        (
            '    S(DE.clinch, DE.exit, "M", [-8, 10], [4, 40], [4.2, 4.6], [1.15, 0.9], [34, 34], { sway: 0.4, up: 0.08 }),',
            '    S(DE.clinch, DE.turn + 0.15, "M", [-8, 2], [4, 38], [4.2, 4.6], [1.15, 0.92], [34, 34], { sway: 0.4, up: 0.08 }),\n    S(DE.turn + 0.15, DE.exit, "M", [2, 10], [38, 44], [4.6, 4.6], [0.92, 0.9], [34, 34], { sway: 0.3, up: 0.08 }),',
        ),
        (
            '    S(DE.exit, DE.over, "M", [10, 22], [40, 16], [4.6, 5.0], [0.9, 1.0], [34, 34], { sway: 0.3 }),',
            '    S(DE.exit, DE.over, "M", [10, 22], [44, 16], [4.6, 5.0], [0.9, 1.0], [34, 34], { sway: 0.3 }),',
        ),
        (
            '    S(DJ.clinch, DJ.exit, "M", [2, 12], [4, 38], [4.0, 4.6], [1.12, 0.9], [34, 34], { sway: 0.4, up: 0.08 }),',
            '    S(DJ.clinch, DJ.turn + 0.15, "M", [2, 6], [4, 38], [4.0, 4.6], [1.12, 0.92], [34, 34], { sway: 0.4, up: 0.08 }),\n    S(DJ.turn + 0.15, DJ.exit, "M", [6, 12], [38, 44], [4.6, 4.6], [0.92, 0.9], [34, 34], { sway: 0.3, up: 0.08 }),',
        ),
        (
            '    S(DJ.exit, DJ.endIn, "M", [12, 18], [38, 14], [4.6, 4.8], [0.9, 1.02], [34, 34], { sway: 0.3 }),',
            '    S(DJ.exit, DJ.endIn, "M", [12, 18], [44, 14], [4.6, 4.8], [0.9, 1.02], [34, 34], { sway: 0.3 }),',
        ),
    ],
)
sub(
    "src/SparrPressReel/timeline.ts",
    [
        # Mayweather circles to the side the red rim is NOT on (the lens follows him round)
        ("  press(hat, floyd, 58.55, 16, 0.2);", "  press(hat, floyd, 58.55, -16, 0.2);"),
        ("  press(hat, floyd, K.hatton2 + 0.08, -26, 0.3);", "  press(hat, floyd, K.hatton2 + 0.08, 26, 0.3);"),
        ("  press(hat, floyd, 60.74, -26, 0.3);", "  press(hat, floyd, 60.74, 26, 0.3);"),
        ("  press(hat, floyd, 61.5, -26, 0.3);", "  press(hat, floyd, 61.5, 26, 0.3);"),
        ("  press(hat, floyd, 62.26, -24, 0.3);", "  press(hat, floyd, 62.26, 24, 0.3);"),
        ("  press(hat, floyd, 63.02, 18, 0.25);", "  press(hat, floyd, 63.02, -18, 0.25);"),
        ("  press(hat, floyd, K.cameIn + 0.05, 14, 0.3);", "  press(hat, floyd, K.cameIn + 0.05, -14, 0.3);"),
        ("export const COVER_T = DA.flurry + 0.56;", "export const COVER_T = DA.flurry + 0.45;"),
    ],
)
sub(
    "src/SparrPressReel/ui.tsx",
    [
        ("fontFamily: ALEX, fontWeight: 900, fontSize: 178, lineHeight: 1.12, color: C.red, textShadow: shadow, whiteSpace: \"nowrap\" }}>داخل عليك؟</div>", "fontFamily: ALEX, fontWeight: 900, fontSize: 160, lineHeight: 1.12, color: C.red, textShadow: shadow, whiteSpace: \"nowrap\" }}>داخل عليك؟</div>"),
    ],
)
print("patched")
