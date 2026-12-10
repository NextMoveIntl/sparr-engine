import React from "react";
import { Img, staticFile } from "remotion";

const BADGE_HEIGHT = 74;

export const PlayStoreBadge: React.FC = () => (
  <Img src={staticFile("google-play-badge.svg")} style={{ height: BADGE_HEIGHT, width: "auto", display: "block" }} />
);

export const AppStoreBadge: React.FC = () => (
  <Img src={staticFile("app-store-badge.svg")} style={{ height: BADGE_HEIGHT, width: "auto", display: "block" }} />
);
