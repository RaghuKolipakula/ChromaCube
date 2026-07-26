import os
import random
from PIL import Image, ImageDraw, ImageFont

os.makedirs("video_frames", exist_ok=True)
width, height = 1280, 720
fps = 30
duration = 10
total_frames = fps * duration

try:
    font_large = ImageFont.truetype("Arial.ttf", 80)
except:
    font_large = ImageFont.load_default()

def draw_neon_cube(draw, cx, cy, size, color):
    for i in range(15, 0, -3):
        draw.rectangle([cx - size/2 - i, cy - size/2 - i, cx + size/2 + i, cy + size/2 + i], outline=color, width=2)
    draw.rectangle([cx - size/2, cy - size/2, cx + size/2, cy + size/2], fill=color)

class Player:
    def __init__(self):
        self.size = 80
        self.x = 200
        self.y = 550 - self.size/2
        self.dy = 0
        self.gravity = 2.0
        self.jump_force = -28
        self.grounded = True
        self.dead = False
        self.particles = []

    def update(self):
        if self.dead:
            for p in self.particles:
                p['x'] += p['vx']
                p['y'] += p['vy']
                p['life'] -= 0.03
            self.particles = [p for p in self.particles if p['life'] > 0]
            return

        self.dy += self.gravity
        self.y += self.dy
        
        floor_y = 550 - self.size/2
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
                'vx': (random.random() - 0.5) * 40,
                'vy': (random.random() - 0.5) * 40,
                'life': 1.0,
                'color': (102, 252, 241) if random.random() > 0.5 else (255, 255, 255)
            })

class Obstacle:
    def __init__(self, x):
        self.size = 60
        self.x = x
        self.y = 550 - self.size/2

player = Player()
obstacles = [Obstacle(1000), Obstacle(1800), Obstacle(2500), Obstacle(3300)]
game_speed = 22

print("Generating realistic frames...")
for f in range(total_frames):
    img = Image.new('RGB', (width, height), color=(11, 12, 16))
    draw = ImageDraw.Draw(img)
    time_sec = f / fps
    
    floor_y = 550
    draw.rectangle([0, floor_y, width, height], fill=(31, 40, 51))
    
    if not player.dead:
        offset = int(f * game_speed) % 100
        for x in range(-offset, width+200, 100):
            draw.line([(x, floor_y), (x - 200, height)], fill=(69, 162, 158), width=3)
    draw.line([(0, floor_y), (width, floor_y)], fill=(102, 252, 241), width=5)
    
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
    
    if not player.dead:
        draw_neon_cube(draw, player.x, player.y, player.size, (102, 252, 241))
    else:
        for p in player.particles:
            alpha = int(255 * p['life'])
            draw.rectangle([p['x']-4, p['y']-4, p['x']+4, p['y']+4], fill=p['color'])

    # Text overlays
    text = ""
    if time_sec < 3:
        text = "CHROMA CUBE"
    elif time_sec < 6:
        text = "ENDLESS PLATFORMER"
    elif time_sec < 8:
        text = "UNLOCK NEON SKINS"
    else:
        text = "PLAY NOW!"
        
    if text:
        draw.text((width/2+5, 205), text, font=font_large, fill=(0,0,0), anchor="mm")
        draw.text((width/2, 200), text, font=font_large, fill=(255, 255, 255), anchor="mm")
        
    img.save(f"video_frames/frame_{f:04d}.png")
    
    if f % 50 == 0:
        print(f"Generated {f}/{total_frames} frames")

print("Frame generation complete!")
