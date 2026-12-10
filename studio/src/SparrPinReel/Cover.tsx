import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";
import { Grain } from "../SparrHowReel/Grain";
import { GYM_AT, MapScreen, Phone } from "./Phone";

/**
 * SparrPinCover — the Reels-tab cover. Everything that matters sits inside the centre 1080×1440,
 * the 3:4 crop the profile grid shows: one line, the pin landed on the real map, the URL.
 */
export const SparrPinCover: React.FC = () => {
  const s = 2.0;
  // the pin's tip lands at canvas y 1290, well under the headline block
  const cam = { s, fy: GYM_AT.y - (1290 - 1085) / s };
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <Img src={staticFile("hub-promo/kit/A01_ink-hairline_1080x1920_static.png")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />
      <AbsoluteFill style={{ top: 820, height: 1100, overflow: "hidden", WebkitMaskImage: "linear-gradient(to bottom, transparent 0px, black 60px)" }}>
        <div style={{ position: "absolute", left: 0, top: -820, width: 1080, height: 1920 }}>
          <Phone cam={cam}>
            <MapScreen s={s} pin={{ drop: 1, alpha: 1 }} />
          </Phone>
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 330, right: 90, left: 90, direction: "rtl", textAlign: "right" }}>
        <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 38, color: "#E62020", marginBottom: 20 }}>مجانًا · خلال 24 ساعة</div>
        <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 112, lineHeight: 1.28, color: C.bone }}>
          <div>ثبّت ناديك</div>
          <div>على الخريطة</div>
        </div>
        <div style={{ fontFamily: mono, fontWeight: 500, fontSize: 34, color: "rgba(228,227,222,0.7)", direction: "ltr", textAlign: "right", marginTop: 26 }}>
          sparr.world/apply
        </div>
      </div>
      <Grain opacity={0.03} />
    </AbsoluteFill>
  );
};
