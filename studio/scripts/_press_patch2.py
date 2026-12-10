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
        (
            "  if (overhead) red = Math.min(red, 0);",
            """  if (overhead) red = Math.min(red, 0);
  // the red rim sits behind the ring on +x: a lens on the other side of it sees it as a red
  // sheet on the floor. Take it out as the lens goes round there.
  const camAz = Math.atan2(cam.pos.x - cam.target.x, cam.pos.z - cam.target.z);
  const glare = ss(-0.08, -0.5, camAz);
  red = red * (1 - glare) - 0.69 * glare;""",
        ),
        ("  red += 0.8 * heavy;", "  red += 0.6 * heavy * (1 - 0.7 * glare);"),
        ("      const [px, py] = floorPt(1.75, -0.95);", "      const [px, py] = floorPt(1.9, -1.25);"),
    ],
)
sub(
    "src/SparrPressReel/timeline.ts",
    [("    const k = i < 3 ? 1.32 : 1;", "    const k = i < 3 ? 1.14 : 1;")],
)
sub(
    "src/SparrPressReel/actor.ts",
    [
        ("      p.handL.x += 0.15 * c;", "      p.handL.x += 0.09 * c;"),
        ("      p.handR.x -= 0.15 * c;", "      p.handR.x -= 0.09 * c;"),
    ],
)
print("patched")
