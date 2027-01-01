# bash scripts/audio.sh <clip.mov> : voice only, cut before the TikTok jingle (17.05 s), 0.3 s lead, 21 s long, about -16 LUFS
T=$(mktemp -d)
ffmpeg -v error -y -i "$1" -vn -ac 1 -ar 44100 -af "atrim=0:16.98,afade=t=out:st=16.86:d=0.12,highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=9,aresample=44100" $T/v.wav
ffmpeg -v error -y -i $T/v.wav -af "adelay=300:all=1,apad=whole_dur=21" $T/w.wav
ffmpeg -v error -y -i $T/w.wav -af "acompressor=threshold=-24dB:ratio=2.6:attack=8:release=160,volume=${GAIN:-10.8}dB,alimiter=limit=0.82:level=false:attack=4:release=60" -ar 44100 public/voice.wav
