# bash scripts/audio.sh <clip.mov> : voice only, cut before the TikTok jingle (175.84 s), 0.25 s lead, about -16 LUFS
T=$(mktemp -d)
ffmpeg -v error -y -i "$1" -vn -ac 1 -ar 44100 -af "atrim=0:175.42,afade=t=in:d=0.03,afade=t=out:st=175.24:d=0.18,highpass=f=70,loudnorm=I=-17:TP=-2:LRA=9,aresample=44100" $T/v.wav
ffmpeg -v error -y -i $T/v.wav -af "adelay=250:all=1,apad=whole_dur=180" $T/w.wav
ffmpeg -v error -y -i $T/w.wav -af "acompressor=threshold=-22dB:ratio=2:attack=8:release=180,volume=${GAIN:-9.6}dB,alimiter=limit=0.82:level=false:attack=4:release=60" -ar 44100 public/voice.wav
