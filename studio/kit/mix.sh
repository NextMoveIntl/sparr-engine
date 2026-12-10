#!/bin/sh
# No music. VO raw and untouched + the SFX bed; then the whole mix to -14 LUFS, limited.
D=$1
ffmpeg -v error -y -i vo48.wav -i sfx.wav -filter_complex "[0:a]aformat=sample_fmts=fltp:channel_layouts=stereo,apad=whole_dur=$D[vo];[1:a]volume=0.5[s];[vo][s]amix=inputs=2:normalize=0:duration=first,atrim=0:$D[mix]" -map "[mix]" -ar 48000 mix_pre.wav
I=$(ffmpeg -hide_banner -i mix_pre.wav -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | awk '{print $2}')
G=$(python -c "print(-14.0-($I))")
ffmpeg -v error -y -i mix_pre.wav -af "volume=${G}dB,alimiter=limit=0.89:attack=2:release=60:level=disabled" -ar 48000 mix.wav
ffmpeg -hide_banner -i mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
