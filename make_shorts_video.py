import os
import random
import math
from PIL import Image, ImageDraw, ImageFont

os.makedirs("shorts_frames", exist_ok=True)

# Vertical video for Shorts/TikTok
width, height = 720, 1280
fps = 30
duration = 10
total_frames = fps * duration

try:
    font_large = ImageFont.truetype("Arial.ttf", 100)
    font_small = ImageFont.truetype("Arial.ttf", 60)
except:
    font_large = ImageFont.load_default()
    font_small = ImageFont.load_default()

def draw_neon_cube(draw, cx, cy, size, color):
    for i in range(12, 0, -3):
        draw.rectangle([cx - size/2 - i, cy - size/2 - i, cx + size/2 + i, cy + size/2 + i], outline=color, width=2)
    draw.rectangle([cx - size/2, cy - size/2, cx + size/2, cy + size/2], fill=color)

class Player:
    def __init__(self):
        self.size = 80
        self.x = 200
        self.y = 900 - self.size/2
        self.dy = 0
        self.gravity = 2.5
        self.jump_force = -32
        self.grounded = True
        self.dead = False
        self.particles = []

    def update(self):
        if self.dead:
            for p in self.particles:
                p['x'] += p['vx']
                p['y'] += p['vy']
                p['life'] -= 0.04
            self.particles = [p for p in self.particles if p['life'] > 0]
            return

        self.dy += self.gravity
        self.y += self.dy
        
        floor_y = 900 - self.size/2
        if self.y >= floor_y:
            self.y = floor_y
            self.dy = 0
            self.grounded = True
        else:
            self.grounded = False

    def jump(self):
        if self.grounded and not self.dead:
            self.dy = self.jump_force
            self.grounded = False

    def die(self):
        self.dead = True
        for i in range(80):
            self.particles.append({
                'x': self.x,
                'y': self.y,
                'vx': (random.random() - 0.5) * 45,
                'vy': (random.random() - 0.5) * 45,
                'life': 1.0,
                'color': (102, 252, 241) if random.random() > 0.5 else (255, 255, 255)
            })

class Obstacle:
    def __init__(self, x):
        self.size = 60
        self.x = x
        self.y = 900 - self.size/2

player = Player()
obstacles = [Obstacle(800), Obstacle(1400), Obstacle(2000), Obstacle(2600), Obstacle(3200)]
game_speed = 20

# TikTok style captions
captions = [
    (0, 1.5, "CAN YOU"),
    (1.5, 3.0, "BEAT THIS"),
    (3.0, 4.5, "LEVEL?! 😱"),
    (4.5, 6.0, "ONLY 1%"),
    (6.0, 7.5, "CAN DO IT"),
    (7.5, 10.0, "CHROMA CUBE")
]

print("Generating Shorts frames...")
for f in range(total_frames):
    img = Image.new('RGB', (width, height), color=(11, 12, 16))
    draw = ImageDraw.Draw(img)
    time_sec = f / fps
    
    floor_y = 900
    # Floor background
    draw.rectangle([0, floor_y, width, height], fill=(31, 40, 51))
    
    if not player.dead:
        offset = int(f * game_speed) % 100
        for x in range(-offset, width+200, 100):
            draw.line([(x, floor_y), (x - 150, height)], fill=(69, 162, 158), width=4)
    # Floor top line
    draw.line([(0, floor_y), (width, floor_y)], fill=(102, 252, 241), width=8)
    
    # Auto-play logic
    if not player.dead:
        for obs in obstacles:
            dist = obs.x - player.x
            # Jump if obstacle is near and we want to jump over it
            if 0 < dist < 320 and obs != obstacles[-1]:
                if player.grounded:
                    player.jump()

    player.update()
    
    # Update obstacles & check collision
    for obs in obstacles:
        if not player.dead:
            obs.x -= game_speed
            
            # Collision bounding box
            if (player.x - player.size/2 < obs.x + obs.size/2 and 
                player.x + player.size/2 > obs.x - obs.size/2 and 
                player.y - player.size/2 < obs.y + obs.size/2 and 
                player.y + player.size/2 > obs.y - obs.size/2):
                player.die()
                    
        # Only draw if on screen
        if obs.x > -100 and obs.x < width + 100:
            draw_neon_cube(draw, obs.x, obs.y, obs.size, (255, 0, 51))
    
    # Draw Player or explosion
    if not player.dead:
        draw_neon_cube(draw, player.x, player.y, player.size, (102, 252, 241))
    else:
        for p in player.particles:
            alpha = int(255 * p['life'])
            draw.rectangle([p['x']-5, p['y']-5, p['x']+5, p['y']+5], fill=p['color'])

    # TikTok Style Text overlays (center screen, bold)
    current_cap = ""
    for start, end, cap in captions:
        if start <= time_sec < end:
            current_cap = cap
            break
            
    if current_cap:
        # Add a subtle "pop" animation by changing font size slightly based on time
        # Pillow doesn't scale text easily, so we just add a background pill box
        # measure text isn't trivial without specific font, we'll just approximate
        try:
            bbox = draw.textbbox((0,0), current_cap, font=font_large)
            tw = bbox[2] - bbox[0]
            th = bbox[3] - bbox[1]
            draw.rectangle([width/2 - tw/2 - 20, 400 - th/2 - 20, width/2 + tw/2 + 20, 400 + th/2 + 20], fill=(255,0,51), radius=20)
        except:
            pass # ignore if older pillow version
            
        draw.text((width/2+4, 404), current_cap, font=font_large, fill=(0,0,0), anchor="mm")
        draw.text((width/2, 400), current_cap, font=font_large, fill=(255, 255, 255), anchor="mm")
        
    img.save(f"shorts_frames/frame_{f:04d}.png")
    
    if f % 50 == 0:
        print(f"Generated {f}/{total_frames} frames")

print("Shorts Frame generation complete!")
