import wave
import struct
import math

samplerate = 44100
duration = 10.0 # 10 seconds loop

with wave.open('music.wav', 'w') as f:
    f.setnchannels(1)
    f.setsampwidth(2)
    f.setframerate(samplerate)
    
    for i in range(int(samplerate * duration)):
        t = i / samplerate
        
        # 120 BPM, 4 16th notes per beat -> 8 notes per second
        note_index = int(t * 8) % 16
        
        # Bassline progression
        bass_base = 55.0 # A1
        if note_index >= 8:
            bass_base = 43.65 # F1
            
        bass_env = math.exp(-4 * (t * 8 % 1))
        # Square wave bass
        bass = math.copysign(0.4 * bass_env, math.sin(2 * math.pi * bass_base * t))
        
        # Arpeggio
        arp_intervals = [0, 7, 12, 19] # Power chord + octave
        arp_note = bass_base * 4 * (2 ** (arp_intervals[note_index % 4]/12))
        arp_env = math.exp(-8 * (t * 8 % 1))
        # Sawtooth arp
        arp = 0.15 * arp_env * (2 * (t * arp_note % 1) - 1)
        
        # Kick Drum (4 on the floor)
        kick_env = math.exp(-10 * (t * 2 % 1))
        kick_freq = 150 * kick_env + 40
        kick = 0.5 * kick_env * math.sin(2 * math.pi * kick_freq * t)
        
        # Hi-hat
        hat_env = math.exp(-20 * (t * 4 % 1))
        hat = 0.1 * hat_env * (math.sin(2 * math.pi * 10000 * t * (t % 0.1)))
        
        sample = bass + arp + kick + hat
        sample = max(-1.0, min(1.0, sample))
        
        value = int(sample * 32767.0)
        f.writeframesraw(struct.pack('<h', value))
print("Audio generated as music.wav")
