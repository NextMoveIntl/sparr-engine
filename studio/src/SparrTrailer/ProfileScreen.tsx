import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { C, poppins } from "./tokens";

const CountUp: React.FC<{ from: number; to: number; startFrame: number }> = ({
  from,
  to,
  startFrame,
}) => {
  const frame = useCurrentFrame();
  const val = Math.round(
    interpolate(frame, [startFrame, startFrame + 40], [from, to], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.ease),
    })
  );
  return <>{val}</>;
};

export const ProfileScreen: React.FC = () => {
  const frame = useCurrentFrame();

  const headerOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const usernameProgress = interpolate(frame, [15, 50], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const statsOpacity = interpolate(frame, [45, 65], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardsOpacity = interpolate(frame, [70, 90], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const username = "@musab_sbs";
  const visibleUsername = username.slice(0, Math.floor(usernameProgress * username.length));

  return (
    <div style={{ width: "100%", height: "100%", backgroundColor: C.black, position: "relative" }}>
      {/* Profile image area */}
      <div style={{ opacity: headerOpacity }}>
        <div
          style={{
            width: "100%",
            height: 300,
            backgroundColor: C.s1A,
            position: "relative",
          }}
        >
          {/* Gradient overlay */}
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: 120,
              background: `linear-gradient(to bottom, transparent, ${C.black})`,
            }}
          />
          {/* Letter avatar */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              style={{
                fontSize: 80,
                fontWeight: 900,
                color: C.white,
                fontFamily: poppins,
                opacity: 0.8,
              }}
            >
              M
            </span>
          </div>

          {/* Settings icon */}
          <div style={{ position: "absolute", top: 60, right: 16 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: "rgba(0,0,0,0.4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width={16} height={16} viewBox="0 0 16 16" fill={C.white}>
                <circle cx={8} cy={8} r={2} />
                <path d="M8 1L9.5 4H13L10.5 6L11.5 9.5L8 8L4.5 9.5L5.5 6L3 4H6.5Z" fill={C.white} />
              </svg>
            </div>
          </div>
        </div>

        {/* Username */}
        <div style={{ padding: "0 20px" }}>
          <div
            style={{
              fontSize: 32,
              fontWeight: 900,
              color: C.white,
              fontFamily: poppins,
              textTransform: "uppercase",
              letterSpacing: -1,
              marginBottom: 4,
            }}
          >
            {visibleUsername}
            {usernameProgress < 1 && (
              <span style={{ opacity: Math.floor(frame / 4) % 2 === 0 ? 1 : 0, color: C.red }}>|</span>
            )}
          </div>

          {/* Trust Dashboard */}
          <div style={{ opacity: statsOpacity }}>
            <div
              style={{
                display: "flex",
                gap: 12,
                marginTop: 16,
                marginBottom: 16,
              }}
            >
              {[
                { label: "Joined", value: 14, color: C.red },
                { label: "Attended", value: 9, color: "#2E7D32" },
              ].map((stat, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    backgroundColor: C.s1A,
                    borderRadius: 12,
                    padding: "12px 16px",
                    border: `1px solid ${C.s22}`,
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      fontSize: 26,
                      fontWeight: 900,
                      color: stat.color,
                      fontFamily: poppins,
                    }}
                  >
                    <CountUp from={0} to={stat.value} startFrame={50} />
                  </div>
                  <div style={{ fontSize: 10, color: C.gray, fontFamily: "sans-serif", letterSpacing: 1 }}>
                    {stat.label.toUpperCase()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent activities */}
          <div style={{ opacity: cardsOpacity }}>
            <div style={{ fontSize: 10, color: C.gray, letterSpacing: 2, fontFamily: "sans-serif", marginBottom: 10 }}>
              RECENTLY ATTENDED
            </div>
            {["Sparring Session", "BJJ Open Mat", "Friday Night Run"].map((name, i) => (
              <div
                key={i}
                style={{
                  backgroundColor: C.s1A,
                  borderRadius: 10,
                  padding: "10px 12px",
                  marginBottom: 8,
                  border: `1px solid ${C.s22}`,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <div style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.red }} />
                <span style={{ fontSize: 13, color: C.offWhite, fontFamily: "sans-serif" }}>{name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
