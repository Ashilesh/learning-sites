/* World 4 · Painting the picture, second half — materials, lighting, ray-tracing, post, particles, gpu */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, flow, sketch, lab, play, deeper, dodont, steps, bars, tabs } = GE;

  GE.add({
    id: "materials", part: "paint", level: 2, minutes: 8,
    title: "Materials: wood, gold or jelly?", short: "Textures & materials",
    tag: "The shape says “ball”. The material says “bowling, golf or soap bubble”.",
    html: () => `
    <div class="split">
      <div>
        <p>A <b>texture</b> is a picture that's wrapped around a model. A <b>material</b> is the whole recipe: which textures, how shiny, how metallic, does it glow?</p>
        <p>Today nearly all engines use the same recipe, called <b>PBR</b> (physically based rendering). The idea: describe <span class="hl">what the thing is made of</span>, not how it should look. Then it's right in sunshine, in a cave and at a disco.</p>
      </div>
      ${stage("materials", "Four balls, one shape", "turn the knobs")}
    </div>
    ${eli5(`<p>You recognise a metal spoon, a wooden spoon and a plastic spoon with your eyes only. How? By <b>how light bounces off</b>. Metal is a mirror with a colour. Wood scatters light in all directions. Plastic does both: coloured, with a small white shiny spot. Those are the two main knobs: <b>metal</b> and <b>rough</b>.</p>`, "🥄")}
    <div class="block"><h3 class="block-title">🎛️ The PBR knobs</h3>
      ${flips([
        { e: "🎨", t: "Base colour", c: "var(--n-yellow)", back: "<p>The pure colour, <b>without</b> any painted shadows or shine. The light is the engine's job.</p>" },
        { e: "🪞", t: "Roughness", c: "var(--n-blue)", back: "<p>0 = mirror, 1 = chalk. The most important knob! Fingerprints and scratches are just roughness.</p>" },
        { e: "⚙️", t: "Metallic", c: "var(--n-orange)", back: "<p>Nearly always 0 or 1. Half metal doesn't exist in nature (except dust and rust on the edge).</p>" },
        { e: "🧭", t: "Normal map", c: "var(--n-purple)", back: "<p>A violet picture that bends the little surface arrows. Bricks, pores, screws: all <b>faked</b>, not one triangle more.</p>" },
        { e: "🕳️", t: "Ambient occlusion", c: "var(--n-pink)", back: "<p>Dark in the cracks, where little light gets in.</p>" },
        { e: "💡", t: "Emissive", c: "var(--n-green)", back: "<p>It glows by itself: lava, screens, eyes of the monster.</p>" },
      ])}
      ${table(["Material", "Base colour", "Metallic", "Roughness"], [
        ["🥇 gold", "warm yellow", "1", "0.2"], ["🪵 wood", "brown", "0", "0.7"], ["🎱 billiard ball", "any", "0", "0.05"], ["🧱 brick", "red-brown", "0", "0.9"], ["🥄 old spoon", "grey", "1", "0.45"], ["🐸 frog", "green", "0", "0.25 (he's wet!)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔬 Two tricks every texture needs</h3>
      <div class="grid g2">
        <div class="card"><span class="e">🪜</span><h4>Mipmaps</h4><p>A far-away wall is 10 pixels wide, its picture 4,096. Which of the 400 neighbours should the pixel pick? It flickers! So the engine prepares <b>smaller and smaller copies</b> and picks the right size. Costs a third more memory, and is <b>faster</b> and calmer.</p></div>
        <div class="card"><span class="e">🗜️</span><h4>GPU compression</h4><p>A JPG has to be unpacked before painting. Special formats (<b>BC7</b> on PC and console, <b>ASTC</b> on phones) can be read by the GPU <b>while they're packed</b>: a quarter of the memory or less. The engine converts for you ({{ch:assets}}).</p></div>
      </div>
      ${bars([
        { label: "4K raw", v: 98, text: "64 MB (85 with mipmaps)", c: "var(--pink)" },
        { label: "4K BC7", v: 34, text: "16 MB (21)", c: "var(--orange)" },
        { label: "2K BC7", v: 12, text: "4 MB", c: "var(--green)" },
        { label: "1K BC7", v: 5, text: "1 MB", c: "var(--teal)" },
      ], "One texture. And a material often has four. So the pebble doesn't need 4K.")}
    </div>
    ${quiz([
      { q: "A golf ball and a chrome ball: which knob makes the difference?", opts: ["The number of triangles", "Metallic and roughness", "Their speed"], ok: 1, why: "Same shape. The material decides how light bounces." },
      { q: "What does a normal map do?", opts: ["Adds real bumps to the mesh", "Changes the direction the light “thinks” the surface faces", "Makes everything normal again"], ok: 1, why: "It's fake, and you only notice at the outline, which stays smooth." },
    ])}
    ${recap(["Texture = picture. Material = the whole recipe.", "PBR: base colour, metallic, roughness, normal. Right in any light.", "Mipmaps stop flicker, GPU formats save memory.", "Roughness tells the story of an object."])}`,
  });

  GE.add({
    id: "lighting", part: "paint", level: 2, minutes: 9,
    title: "Light & shadow", short: "Lights & shadows",
    tag: "Same room, other light: cosy, scary, or a supermarket. Light is half the mood of a game.",
    html: () => `
    <div class="split">
      <div>
        <p>How bright is a surface? Ask the two arrows: the <b>normal</b> (where do I face?) and the arrow to the <b>light</b>. Do they agree? Bright. Right angle? Dark. That's the dot product from {{ch:vectors}}, and it has been the heart of lighting since 1760.</p>
        <p>Then comes the hard part: <span class="hl">is something standing in between?</span> Shadows.</p>
      </div>
      ${stage("lighting", "Move the sun", "what time is it?")}
    </div>
    <div class="formula">brightness = max(0, normal · light direction)</div>
    ${eli5(`<p>Hold a torch straight down on a table: small, bright spot. Tilt it: the same light is spread over a bigger area, so it's <b>dimmer</b>. That's why it's warm at noon and cool in the evening.</p>`, "🔦")}
    <div class="block"><h3 class="block-title">💡 The kinds of lamps</h3>
      ${table(["Lamp", "Like", "Cost with shadows"], [
        ["☀️ <b>Directional</b>", "the sun: same direction everywhere", "one big shadow map, in several zones"],
        ["💡 <b>Point</b>", "a bulb: in all directions", "expensive! Six shadow pictures"],
        ["🔦 <b>Spot</b>", "a torch, a stage light", "one shadow picture: cheap"],
        ["🟦 <b>Area</b>", "a window, a neon tube: soft", "often only baked or ray traced"],
        ["🌫️ <b>Ambient / sky</b>", "the blue light from everywhere", "nearly free"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">👤 How do shadows work?</h3>
      ${GE.seq({
        title: "The shadow map trick",
        actors: [{ e: "☀️", n: "Sun's eye", c: "var(--n-yellow)" }, { e: "🗺️", n: "Shadow map", c: "var(--n-purple)" }, { e: "🎥", n: "Camera", c: "var(--n-blue)" }, { e: "🟩", n: "A patch of grass", c: "var(--n-green)" }],
        steps: [
          { f: 0, t: 1, l: "take a depth photo", n: "First the engine looks at the world <b>from the sun</b> and notes for every direction: how far until something is in the way?" },
          { f: 2, t: 3, l: "what colour are you?", n: "Then the normal picture is painted. For each pixel: this patch of grass, how bright?" },
          { f: 3, t: 1, l: "I'm 12 m from the sun", n: "The patch looks itself up in the sun's photo." },
          { f: 1, t: 3, l: "nearest thing: 8 m", n: "Something at 8 m is closer to the sun than me (12 m). <b>It's standing in my light!</b>" },
          { at: 3, l: "shadow", n: "So no sun for me, only sky light. And that for each pixel, 60 times a second." },
        ],
      })}
      ${term([
        ["🪜 Cascades", "Near the camera a sharp shadow map, far away a rough one. Otherwise the shadow at your feet would be made of bricks.", "var(--n-blue)"],
        ["🦓 Shadow acne", "Ugly stripes: the surface shades itself because of rounding. Cure: a small offset (<b>bias</b>).", "var(--n-red)"],
        ["🎈 Peter Panning", "Too much bias: the shadow comes loose from the feet. Everybody floats!", "var(--n-pink)"],
        ["🌁 Soft edges", "Look up several neighbours and take the average (PCF).", "var(--n-green)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🥖 Baked or fresh?</h3>
      ${table(["", "🥖 Baked", "🔥 Real-time", "🥪 Mixed"], [
        ["How", "calculated for minutes or hours <b>before</b>, stored as a picture (lightmap)", "new in every frame", "walls baked, hero fresh"],
        ["Looks", "wonderful, soft, bounced light", "sharp and lively", "good compromise"],
        ["Moving lamps & doors", { c: "no", t: "no" }, { c: "yes", t: "yes" }, { c: "mid", t: "some" }],
        ["Cost while playing", { c: "yes", t: "nearly nothing" }, { c: "no", t: "high" }, { c: "mid", t: "medium" }],
      ])}
    </div>
    ${dodont(["Start with one sun and some sky light, then add lamps", "Use light to <b>guide</b>: players walk towards brightness", "Switch shadows off for small lamps"], ["20 lamps with shadows in one small room", "Pure black shadows (there's always some light bouncing)", "Forget the mood: warm against cold is more exciting than just bright"])}
    ${quiz([
      { q: "A wall faces exactly away from the sun. How much sunlight does it get?", opts: ["None", "Half", "Minus one"], ok: 0, why: "The dot product is −1, and <code>max(0, …)</code> turns it into 0. (Negative light would suck brightness away!)" },
      { q: "All your characters seem to float a little above the ground. What's wrong?", opts: ["Gravity", "Too much shadow bias", "Too many triangles"], ok: 1, why: "Peter Panning: the shadow starts too far from the feet." },
    ])}
    ${recap(["Brightness = how much normal and light direction agree.", "Shadow map: a depth photo from the lamp's point of view.", "Baked is beautiful and cheap, but nothing may move.", "Light guides, and makes the mood."])}`,
  });

  GE.add({
    id: "ray-tracing", part: "paint", level: 4, minutes: 8,
    title: "Ray tracing, Lumen & clever cheating", short: "Ray tracing & GI",
    tag: "Follow the light itself, bounce by bounce. Then cheat, because there isn't enough time.",
    html: () => `
    <div class="split">
      <div>
        <p>So far we've painted triangles and <b>faked</b> light. <b>Ray tracing</b> turns it around: from each pixel send a <b>ray</b> into the world. What does it hit? From there, send rays to the lamps, into the mirror, into the next corner…</p>
        <p>Suddenly mirrors, glass, soft shadows and <b>bounced light</b> (red carpet → pink wall) are <span class="hl">simply right</span>. Films have done it for decades, with hours per picture. You have 16 milliseconds.</p>
      </div>
      ${stage("ray-tracing", "Follow a ray", "shoot rays")}
    </div>
    ${eli5(`<p>Throw a rubber ball into a room. It hits the red sofa (and takes a bit of red paint along), bounces to the wall, then to the lamp. Now you know: light from the lamp reaches your eye via the wall and the sofa, and it's a little <b>red</b>. Do that a million times, and you have a perfect picture.</p>`, "🏐")}
    <div class="block"><h3 class="block-title">🪞 A little dictionary</h3>
      ${term([
        ["➡️ Ray tracing", "Follow rays. Often only for some jobs: reflections, or shadows.", "var(--n-yellow)"],
        ["🌟 Path tracing", "The full thing: random bounces for everything. In a few games on strong PCs, and the standard in film.", "var(--n-orange)"],
        ["🔴 Global illumination (GI)", "Light that arrives after bouncing. Without it, caves are black and rooms look like plastic.", "var(--n-pink)"],
        ["🌳 BVH", "Boxes in boxes in boxes. So a ray tests about 20 boxes instead of 10 million triangles ({{ch:space}}).", "var(--n-green)"],
        ["🧹 Denoiser", "Few rays give a grainy picture. A clever filter (often AI) wipes it clean.", "var(--n-blue)"],
        ["🔍 Upscaling", "Paint a small picture, let AI make it big: DLSS, FSR, XeSS, PSSR, TSR. Looks nearly the same, costs half.", "var(--n-purple)"],
        ["🎞️ Frame generation", "Invents pictures between real ones. Smoother to look at, but <b>not quicker to react</b>.", "var(--n-teal)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧰 How engines do it today</h3>
      ${table(["Engine", "Its trick", "In plain words"], [
        ["Unreal 5", "<b>Lumen</b>", "live bounced light and reflections. Works with and without ray-tracing hardware"],
        ["Unreal 5", "<b>Nanite</b>", "film models with millions of triangles: shows only as many as you can see"],
        ["Unreal 5", "<b>MegaLights</b>", "hundreds of lamps with shadows, by smart random sampling"],
        ["Unity", "HDRP, Adaptive Probe Volumes", "ray tracing on strong machines, automatic light probes for the rest"],
        ["Godot", "SDFGI, VoxelGI, LightmapGI", "from big and rough to small and fine, plus baked light"],
        ["Bevy", "<b>Solari</b>", "an open-source real-time ray-traced lighting experiment, in Rust"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🤖 AI enters the picture</h3>
      <p>In 2026 a large part of the pixels on strong PCs isn't calculated the classic way at all. NVIDIA says DLSS 4.5 can draw up to <b>23 of 24</b> pixels with AI. <b>DLSS 5</b> goes further: a neural network adds light and material detail on top of the engine's picture. Fans cheer, others complain about “plastic” faces and lost art direction. The discussion is open. Decide with your <b>eyes</b>, not with the box.</p>
    </div>
    ${dodont(["Build the game so that it looks good <b>without</b> ray tracing, then add it", "Offer switches: quality, upscaling, frame generation", "Mix: raster for the base, rays for reflections"], ["Use upscaling as an excuse for a slow game", "Count generated frames as “fast reactions”", "Put mirrors everywhere because you can"])}
    ${quiz([
      { q: "White wall next to a red carpet: the wall looks pink. What's that called?", opts: ["A bug", "Global illumination", "Z-fighting"], ok: 1, why: "Light bounces and carries colour along." },
      { q: "Frame generation shows 120 fps, but the game calculates 60. How fast does it react to your thumb?", opts: ["Like 120", "Like 60, or slightly slower"], ok: 1, why: "The extra pictures are guesses in between. Your input only enters the real ones." },
    ])}
    ${recap(["Rays follow the light: correct, but expensive.", "Few rays + denoiser + upscaling = possible in real time.", "Lumen, SDFGI & co. bring bounced light into engines.", "Good art beats expensive light."])}`,
  });

  GE.add({
    id: "post", part: "paint", level: 2, minutes: 7,
    title: "Post-processing: the photo filters", short: "Post-processing",
    tag: "The picture is finished. Now make it feel like a hot summer's day, or a nightmare.",
    html: () => `
    <div class="split">
      <div>
        <p>When all triangles are painted, you have a flat picture. And on flat pictures you can use <b>filters</b>: glow, blur, colour mood, dark corners. Just like on your phone, only 60 times a second.</p>
        <p>That's called <b>post-processing</b>. <span class="hl">It costs the same whether you see one frog or a thousand</span>, because only pixels are counted.</p>
      </div>
      ${stage("post", "The filter stack", "add a filter")}
    </div>
    ${lab("post", "Filter lab", "Switch them on one by one. Then switch all of them on, and understand why less is more.")}
    <div class="block"><h3 class="block-title">🎚️ Who does what?</h3>
      ${flips([
        { e: "✨", t: "Bloom", c: "var(--n-yellow)", back: "<p>Take only the very bright parts, blur them, put them on top. Now lamps <b>glow</b>.</p>" },
        { e: "🌞", t: "Tone mapping", c: "var(--n-orange)", back: "<p>The sun is 100,000 times brighter than a candle, but your screen can't do that. This squeezes the range in so that neither burns out. The most important one!</p>" },
        { e: "🎨", t: "Colour grading", c: "var(--n-pink)", back: "<p>Blue shadows, orange light: “film”. Green tint: “poisonous”. Stored in a small colour cube (LUT).</p>" },
        { e: "📷", t: "Depth of field", c: "var(--n-blue)", back: "<p>What's in focus is sharp, the rest is soft. Lovely in cut-scenes, annoying while you're playing.</p>" },
        { e: "🪜", t: "Anti-aliasing", c: "var(--n-green)", back: "<p>Against staircase edges. <b>MSAA</b>: more samples at edges. <b>FXAA</b>: clever smudging. <b>TAA</b>: uses the last pictures, too (smooth, but can smear).</p>" },
        { e: "🕳️", t: "SSAO", c: "var(--n-purple)", back: "<p>Darkens corners and gaps, calculated from the depth picture. Things suddenly <b>stand</b> on the ground.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧅 The order matters</h3>
      ${flow([{ e: "🖼️", t: "Raw picture", s: "HDR: brighter than white is allowed", c: "var(--n-yellow)" }, { e: "🪜", t: "TAA / upscaling", c: "var(--n-green)" }, { e: "📷", t: "Focus, motion blur", c: "var(--n-blue)" }, { e: "✨", t: "Bloom", c: "var(--n-orange)" }, { e: "🌞", t: "Tone mapping", c: "var(--n-red)" }, { e: "🎨", t: "Colours, vignette", c: "var(--n-pink)" }, { e: "🔢", t: "Menus", s: "always last, always sharp", c: "var(--n-purple)" }], "Bloom <b>after</b> tone mapping? Then nothing is “brighter than white” any more, and nothing glows.")}
    </div>
    ${dodont(["Let players switch off <b>motion blur</b>, film grain, camera shake", "Start with tone mapping and a little bloom", "Check the menu: text must stay sharp"], ["Bloom until everything looks foggy", "Use filters to hide weak lighting", "Blur the picture on weak phones: full-screen effects are expensive there"])}
    ${recap(["Filters on the finished picture, in a fixed order.", "Tone mapping first on your wish list, bloom with care.", "Cost depends on the number of pixels, not of frogs.", "Always offer off-switches."])}`,
  });

  GE.add({
    id: "particles", part: "paint", level: 1, minutes: 7,
    title: "Particles: fire, rain & magic dust", short: "Particles & VFX",
    tag: "Thousands of tiny dumb things that look clever together.",
    html: () => `
    <div class="split">
      <div>
        <p>Fire has no shape. You can't build it from triangles. So cheat: throw out <b>hundreds of small soft pictures</b> that fly up, shrink, turn red and fade.</p>
        <p>Each one is born, lives for a second, and dies. Each knows only five numbers: <span class="hl">place, speed, colour, size, time left</span>. Together: fire, smoke, rain, sparks, butterflies, spells.</p>
      </div>
      ${stage("particles", "The emitter", "change the recipe")}
    </div>
    ${eli5(`<p>Confetti! One piece of paper: boring. Throw a whole bucketful: <b>party</b>. The bucket is the <b>emitter</b>. How many per second, how fast, which colours, how long until they're swept up: that's the whole recipe.</p>`, "🎉")}
    ${lab("particles", "The effect kitchen", "Fire, snow, fountain, magic: same engine, different numbers.")}
    ${play("sparks", "Fireworks in code", "Tap to light one", { insp: false })}
    <div class="block"><h3 class="block-title">🍳 Anatomy of a good explosion</h3>
      ${table(["When", "Layer", "Trick"], [
        ["0.00 s", "⚪ <b>Flash</b>", "one white picture, 2 frames long"],
        ["0.02 s", "🔥 Fireball", "20 big soft orange blobs, grow quickly"],
        ["0.02 s", "✨ Sparks", "50 small ones, very fast, with gravity"],
        ["0.05 s", "🪨 Pieces", "a few real things that bounce"],
        ["0.10 s", "💨 Smoke", "slow, grey, lives for 2 seconds"],
        ["all the time", "📳 Shake, 🔊 boom, 💡 a short light", "half of the effect isn't particles at all ({{ch:game-feel}})"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🖥️ CPU or GPU?</h3>
      ${table(["", "CPU particles", "GPU particles"], [
        ["How many", "thousands", "millions"],
        ["Can touch the game (“spark lights the straw”)", { c: "yes", t: "easily" }, { c: "mid", t: "hard, results live on the graphics card" }],
        ["In engines", "Unity Particle System, CPUParticles (Godot)", "VFX Graph (Unity), Niagara (Unreal), GPUParticles (Godot)"],
      ])}
      <p><b>The hidden cost is overdraw:</b> 50 smoke pictures on top of each other mean that every pixel is painted 50 times. Few big soft ones can be slower than many small ones. Right before the camera it's worst.</p>
    </div>
    ${quiz([
      { q: "Smoke fills the whole screen and the game gets slow. What's the likely cause?", opts: ["Too many triangles", "Overdraw: each pixel is painted again and again", "Too much physics"], ok: 1, why: "Use fewer, smaller particles, or draw them at half resolution." },
      { q: "What does a particle need to know?", opts: ["Its whole family", "Place, speed, colour, size, time left", "The player's name"], ok: 1, why: "Simple and dumb, that's why there can be so many." },
    ])}
    ${recap(["Emitter + simple rules + short lives = magic.", "Change over life: size, colour, transparency.", "Layers make an explosion, sound and light finish it.", "Beware of overdraw."])}`,
  });

  GE.add({
    id: "gpu", part: "paint", level: 4, minutes: 9,
    title: "Talking to the graphics card", short: "Draw calls & APIs",
    tag: "The GPU is incredibly fast, if you stop interrupting it. How engines send orders.",
    html: () => `
    <div class="split">
      <div>
        <p>CPU and GPU are two workers in two rooms, with a letterbox in between. Each order is a <b>draw call</b>: “paint this mesh with that material”.</p>
        <p>The painting itself is quick. But before each order the CPU has to <b>prepare</b> things: switch the picture, switch the shader, check everything. <span class="hl">1,000 small orders are slower than one big one</span>, even if the same number of triangles is painted.</p>
      </div>
      ${stage("gpu", "The pizza delivery", "deliver 12 pizzas")}
    </div>
    ${eli5(`<p>12 friends in the same house ordered pizza. Silly courier: drives 12 times with one pizza each. Clever courier: <b>one trip with 12 boxes</b>. The pizzas aren't the problem. The trips are!</p>`, "🍕")}
    <div class="block"><h3 class="block-title">🚚 Fewer trips</h3>
      ${term([
        ["🧺 Batching", "Glue many small things with the <b>same material</b> into one big mesh.", "var(--n-yellow)"],
        ["👯 Instancing", "“This tree, 5,000 times, here's the list of places.” One order! Forests, grass, crowds.", "var(--n-green)"],
        ["🖼️ Atlas / texture arrays", "Different pictures on one sheet, so that the material stays the same ({{ch:sprites}}).", "var(--n-blue)"],
        ["📚 Sorting", "First all wood, then all stone. Switching costs time.", "var(--n-orange)"],
        ["🎛️ GPU-driven", "The graphics card decides by itself what's visible and writes its own orders (indirect drawing). That's how Nanite-like systems work.", "var(--n-purple)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🗣️ Graphics APIs: the languages</h3>
      ${table(["API", "Where", "Character"], [
        ["<b>Direct3D 12</b>", "Windows, Xbox", "close to the hardware, lots of control, lots of duties"],
        ["<b>Vulkan</b>", "Windows, Linux, Android, Switch", "the same idea, open for everybody"],
        ["<b>Metal</b>", "Apple", "modern and comparatively friendly"],
        ["<b>WebGPU</b>", "browsers, also native", "modern, one for all. In Chrome, Edge, Safari and Firefox (not yet on every system)"],
        ["<b>Direct3D 11, OpenGL, WebGL 2</b>", "nearly everywhere", "older, easier, the driver does a lot for you. Still alive and fine for learning"],
        ["PlayStation", "PlayStation", "its own secret language, only under contract"],
      ])}
      <p>Old APIs are an <b>automatic car</b>: comfortable, but the gearbox thinks for you. New ones are a <b>racing car</b>: faster, if you know how. That's why people use an engine: it has a layer (<b>RHI</b>, render hardware interface) that speaks all of them.</p>
    </div>
    <div class="block"><h3 class="block-title">🕸️ The render graph</h3>
      <p>A picture today is made in 30 to 100 steps: shadows, G-buffer, light, glass, bloom… Each needs results from others. Modern engines write that down as a <b>graph</b>: “bloom needs the lit picture”. Then the engine itself finds the best order, reuses memory and throws out steps that nobody needs.</p>
      ${flow([{ e: "👤", t: "Shadow maps", c: "var(--n-purple)" }, { e: "📋", t: "G-buffer", c: "var(--n-blue)" }, { e: "💡", t: "Lighting", c: "var(--n-yellow)" }, { e: "🪟", t: "Glass", c: "var(--n-teal)" }, { e: "✨", t: "Post", c: "var(--n-pink)" }, { e: "🔢", t: "UI", c: "var(--n-green)" }], "A simple render graph. Unreal: RDG · Unity: Render Graph · Frostbite made the idea famous in 2017.")}
    </div>
    <div class="block"><h3 class="block-title">📱 Phones are different</h3>
      <p>Phone GPUs paint in <b>small tiles</b> (say, 32 × 32 pixels) in a tiny fast memory, because fetching from the big memory eats battery. So: switch targets rarely, avoid reading back the picture, few layers of glass. And they get <b>hot</b>: after 10 minutes everything runs slower. Test long!</p>
    </div>
    ${quiz([
      { q: "5,000 identical trees. How many draw calls do you need with instancing?", opts: ["5,000", "About 1 per part of the tree", "0"], ok: 1, why: "“This one, 5,000 times, at these places.”" },
      { q: "Why do most people not write Vulkan directly?", opts: ["It's forbidden", "A single triangle needs hundreds of lines. The engine has done that already"], ok: 1, why: "Around a thousand lines for the first triangle, if you do it properly. Great for learning, slow for making games." },
    ])}
    ${deeper([["The GPU book", "../GPU/index.html"]])}
    ${recap(["Count the trips, not the pizzas: batching, instancing, atlas.", "D3D12, Vulkan, Metal, WebGPU: close to the hardware.", "A render graph sorts the steps of a frame.", "Phones paint in tiles and get hot."])}`,
  });
})();
