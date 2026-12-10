// See all configuration options: https://remotion.dev/docs/config
// Each option also is available as a CLI flag: https://remotion.dev/docs/cli

// Note: When using the Node.JS APIs, the config file doesn't apply. Instead, pass options directly to the APIs

import { Config } from "@remotion/cli/config";
import { enableTailwind } from '@remotion/tailwind-v4';

// NextMoveElephant meshes an elephant out of a ~3.9M-sample distance
// field before its first frame can be drawn, which does not fit the 30s
// default. This is a ceiling, not a delay — nothing else renders slower
// for having it raised.
Config.setDelayRenderTimeoutInMilliseconds(180000);

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.overrideWebpackConfig(enableTailwind);
