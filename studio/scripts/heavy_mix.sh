#!/bin/sh
# SparrHeavyReel mix. No music. The voice raw and untouched + the SFX bed (0.65), the whole mix to
# -14 LUFS, limited so the true peak stays under -1 dBFS. usage: sh scripts/heavy_mix.sh <work dir> <seconds>
set -e
W=$1; D=$2; TMP=$(mktemp -d)
python3 scripts/heavy_sfx.py build/heavy_cues.json kit/samples "$TMP" "$W/vo48.wav"
ffmpeg -v error -y -i "$W/vo48.wav" -i "$TMP/sfx.wav" -filter_complex "[0:a]aformat=sample_fmts=fltp:channel_layouts=stereo,apad=whole_dur=$D[vo];[1:a]volume=0.65[s];[vo][s]amix=inputs=2:normalize=0:duration=first,atrim=0:$D[mix]" -map "[mix]" -ar 48000 "$TMP/pre.wav"
G=0
for pass in 1 2 3; do
  I=$(ffmpeg -hide_banner -i "$TMP/pre.wav" -af "volume=${G}dB,alimiter=limit=0.84:attack=2:release=60:level=disabled,ebur128" -f null - 2>&1 | grep "I:" | tail -1 | awk '{print $2}')
  G=$(python3 -c "print(round($G + (-14.0-($I)), 3))")
done
ffmpeg -v error -y -i "$TMP/pre.wav" -af "volume=${G}dB,alimiter=limit=0.84:attack=2:release=60:level=disabled" -ar 48000 -c:a pcm_s16le "$W/mix.wav"
ffmpeg -hide_banner -i "$W/mix.wav" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
ffprobe -v error -show_entries stream=duration,sample_rate,channels -of csv=p=0 "$W/mix.wav"
rm -rf "$TMP"
