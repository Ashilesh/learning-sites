/* World 4 · Painting the picture, first half — sprites, meshes, camera, pipeline, shaders */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, flow, sketch, lab, play, deeper, dodont, steps, stepper, tabs, comic } = GE;

  GE.add({
    id: "sprites", part: "paint", level: 1, minutes: 8,
    title: "Sprites & the 2D world", short: "Sprites & 2D",
    tag: "Paper figures on glass plates. Simple, beautiful, and far from old-fashioned.",
    html: () => `
    <div class="split">
      <div>
        <p>A <b>sprite</b> is a small picture that the engine can put anywhere: frog, star, cloud. A 2D game is a <b>paper theatre</b>: many flat figures on several layers, one behind the other.</p>
        <p>Who's drawn last is in front. That's called the <b>painter's algorithm</b>: <span class="hl">first the sky, then the hills, then the frog</span>. Just like on canvas.</p>
      </div>
      ${stage("sprites", "The paper theatre", "look behind it")}
    </div>
    ${eli5(`<p>Cut out a frog, glue it on a stick. Paint hills on one sheet, clouds on another. Hold them one behind the other and slide the front sheets faster than the back ones. Magic: it looks <b>deep</b>! That trick is called <b>parallax</b>. You know it from the train: the fence races by, the mountain hardly moves.</p>`, "🎭")}
    ${lab("tiles", "Paint with tiles", "One small box of tiles, a whole world. Draw your own!")}
    <div class="block"><h3 class="block-title">🧰 The 2D toolbox</h3>
      ${flips([
        { e: "🖼️", t: "Sprite atlas", c: "var(--n-yellow)", back: "<p>All small pictures on <b>one</b> big sheet. The graphics card hates changing pictures, so 500 sprites from one sheet can be drawn in one go ({{ch:gpu}}).</p>" },
        { e: "🧱", t: "Tilemap", c: "var(--n-orange)", back: "<p>A level made of small squares, like bathroom tiles. The whole world is just a table of numbers: tiny in memory, quick to build.</p>" },
        { e: "🎞️", t: "Flip-book animation", c: "var(--n-pink)", back: "<p>6 pictures of running legs, 12 per second. Done ({{ch:animation}}).</p>" },
        { e: "🏔️", t: "Parallax", c: "var(--n-blue)", back: "<p><code>layer.x = camera.x × 0.3</code><br>The further away, the smaller the factor.</p>" },
        { e: "9️⃣", t: "9-slice", c: "var(--n-green)", back: "<p>Cut a frame into 9 pieces. Corners stay, edges stretch. One small picture makes every button and window.</p>" },
        { e: "💡", t: "2D lights", c: "var(--n-purple)", back: "<p>With a <b>normal map</b> ({{ch:materials}}) even flat pictures can react to a torch.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">👾 Crisp pixel art: three settings</h3>
      ${table(["Problem", "Looks like", "Fix"], [
        ["Filter", "blurry mush", "texture filter: <b>nearest</b> (point), not linear"],
        ["Crooked scale", "some pixels fatter than others", "scale only by 2×, 3×, 4×…"],
        ["Half positions", "shimmering while scrolling", "snap the camera to whole pixels"],
        ["Neighbours bleed", "thin lines between tiles", "leave 1-2 pixels of space in the atlas"],
      ])}
    </div>
    ${quiz([
      { q: "The frog disappears behind the background. Why?", opts: ["It's too small", "The background was drawn after it", "It ran away"], ok: 1, why: "Painter's algorithm: last one drawn wins. Check sorting layers or z-index." },
      { q: "Clouds should look very far away. How fast do they move compared with the ground?", opts: ["Much slower", "The same", "Faster"], ok: 0, why: "Far things seem to move less. That's parallax." },
    ])}
    ${recap(["Sprites are flat pictures, drawn from back to front.", "Tilemaps + atlas = big worlds from small pictures.", "Parallax gives depth for the price of one multiplication.", "Pixel art: nearest filter, whole-number scaling."])}`,
  });

  GE.add({
    id: "meshes", part: "paint", level: 1, minutes: 8,
    title: "Everything is triangles", short: "Triangles & meshes",
    tag: "Dragons, faces, whole cities: look closely and it's triangles all the way down.",
    html: () => `
    <div class="split">
      <div>
        <p>How does a computer store a dragon? As a <b>net of triangles</b>, called a <b>mesh</b>. A list of corners (<b>vertices</b>) and a list of who's connected to whom.</p>
        <p>Why triangles? Because <span class="hl">three points always lie flat</span>. A four-legged table can wobble, a three-legged stool never does. Flat surfaces are easy and fast to paint, so graphics cards are built for exactly one shape.</p>
      </div>
      ${stage("meshes", "How many triangles make a frog?", "more, please")}
    </div>
    ${eli5(`<p>Make a ball from paper triangles. With 8 pieces it's a pointy diamond. With 80 it looks like a football. With 800 your fingers say: round! There are no real curves in a 3D game. Only <b>very many, very small, flat</b> pieces.</p>`, "⚽")}
    <div class="block"><h3 class="block-title">📋 What a corner knows</h3>
      ${GE.cells([
        { label: "vertex 0", cells: [{ v: "position", c: "var(--n-yellow)", s: "(0, 1, 0)", w: 2 }, { v: "normal", c: "var(--n-green)", s: "(0, 1, 0)", w: 2 }, { v: "UV", c: "var(--n-blue)", s: "(0.5, 1)", w: 1 }, { v: "colour, bones…", c: "var(--n-purple)", s: "optional", w: 1 }] },
        { label: "triangles", cells: [{ v: "0, 1, 2", c: "var(--n-pink)" }, { v: "0, 2, 3", c: "var(--n-pink)" }, { v: "0, 3, 4", c: "var(--n-pink)" }, { v: "…" }] },
      ], "Corners are shared: the triangle list only holds numbers. That saves a lot of memory.")}
      ${term([
        ["📍 Position", "Where is the corner?", "var(--n-yellow)"],
        ["🧭 Normal", "A little arrow that sticks out of the surface: “I face this way.” Light needs it ({{ch:lighting}}). Trick: give neighbours the same arrow and an edgy model <b>looks</b> smooth.", "var(--n-green)"],
        ["🗺️ UV", "Which point of the picture is glued here? Like the sewing pattern of a teddy bear: cut open, laid flat, painted.", "var(--n-blue)"],
        ["🔄 Winding", "Corners listed anticlockwise (usually) = front side. The back isn't drawn: half the work saved (<b>back-face culling</b>).", "var(--n-pink)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">📏 How many are enough?</h3>
      ${GE.bars([
        { label: "📦 crate", v: 5, text: "12", c: "var(--yellow)" },
        { label: "🦖 1996 hero", v: 14, text: "~230 (Lara Croft)", c: "var(--orange)" },
        { label: "📱 phone hero", v: 34, text: "5,000-15,000", c: "var(--green)" },
        { label: "🎮 console hero", v: 62, text: "50,000-150,000", c: "var(--blue)" },
        { label: "🎬 film model", v: 96, text: "millions", c: "var(--purple)" },
      ], "Not to scale. And far-away things get simpler stand-ins: level of detail ({{ch:big-worlds}}).")}
      <p>Modern engines can also take film models directly and swap triangles in little clusters: that's <b>Nanite</b> in Unreal.</p>
    </div>
    ${dodont(["Let the <b>silhouette</b> be round, fake the rest with normal maps", "Use simple boxes and capsules for collisions, not the beautiful mesh ({{ch:collision}})", "Apply scale and rotation before exporting from Blender"], ["Thousands of triangles smaller than a pixel (the GPU hates slivers)", "Flip normals and wonder about see-through heads", "Model the inside of a closed box"])}
    ${quiz([
      { q: "Why triangles and not squares?", opts: ["Three points are always flat", "They look cooler", "Squares are patented"], ok: 0, why: "Four corners can be bent. Three never are." },
      { q: "Your model has holes that you can look through, but only from one side. What's wrong?", opts: ["The triangles face the wrong way", "Too few colours", "The sun is too bright"], ok: 0, why: "Back sides aren't drawn. Flip the winding or the normals." },
    ])}
    ${recap(["Mesh = corners + triangles.", "Each corner knows position, normal and UV.", "Back sides are skipped.", "Spend triangles where you can see them."])}`,
  });

  GE.add({
    id: "camera", part: "paint", level: 2, minutes: 8,
    title: "The camera: flattening a world", short: "Cameras",
    tag: "Your screen is flat, the world isn't. One small division turns 3D into a picture.",
    html: () => `
    <div class="split">
      <div>
        <p>Hold up a window frame and trace what you see on the glass. That's it, that's a 3D camera! Each point of the world is drawn where its <b>line of sight</b> crosses the glass.</p>
        <p>And why do far things look small? Because the engine <b>divides by the distance</b>. Twice as far = half as big. The whole secret of perspective is <span class="hl">one division</span>.</p>
      </div>
      ${stage("camera", "Inside the camera's pyramid", "look through it")}
    </div>
    <div class="formula">screen x = x ÷ distance  ·  screen y = y ÷ distance</div>
    ${eli5(`<p>Close one eye and hide the moon behind your thumb. Is your thumb bigger than the moon? No, just <b>much closer</b>. Cameras think the same way.</p>`, "🌕")}
    <div class="block"><h3 class="block-title">🔺 The frustum: what the camera can see</h3>
      ${sketch(720, 240, `
        <path d="M60 120 L190 80 L190 160 Z" class="dash"/><path d="M190 80 L560 22 L560 218 L190 160 Z" class="ink f-blue" opacity=".55"/>
        <text x="40" y="112" style="font-size:34px">🎥</text><path d="M190 80 L190 160" class="ink s-accent"/><path d="M560 22 L560 218" class="ink s-accent"/>
        <text x="190" y="186" text-anchor="middle" class="small">near plane</text><text x="560" y="236" text-anchor="middle" class="small">far plane</text>
        <text x="300" y="130" style="font-size:30px">🐸</text><text x="450" y="100" style="font-size:30px">🌳</text><text x="620" y="130" style="font-size:30px">🏔️</text><text x="636" y="160" text-anchor="middle" class="small">too far</text><text x="330" y="32" style="font-size:26px">☁️</text><text x="390" y="28" class="small">outside</text>
      `, "A pyramid with its tip cut off. Anything outside isn't drawn at all: frustum culling, the cheapest speed-up there is.")}
      ${term([
        ["📐 Field of view (FOV)", "Small = telescope, big = fish eye. 60-75° for adventures, 90-110° for fast shooters on PC. <b>Let players change it</b>: too narrow makes some people sick.", "var(--n-yellow)"],
        ["🗜️ Near & far plane", "Where the picture starts and ends. Near too small (0.001) and far too big: walls flicker through each other (<b>z-fighting</b>).", "var(--n-pink)"],
        ["⬜ Orthographic", "No division: far things stay the same size. 2D games, strategy, building plans, isometric worlds.", "var(--n-green)"],
        ["📚 Depth buffer", "For every pixel the engine remembers how far away it is. Something new only wins if it's closer ({{ch:pipeline}}).", "var(--n-blue)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🎬 A camera is also an actor</h3>
      ${table(["Type", "Feels like", "Watch out"], [
        ["2D follow", "Mario", "look a bit <b>ahead</b> in running direction; a small zone in the middle where the camera rests"],
        ["Third person", "Zelda, Tomb Raider", "walls! Cast a ray from hero to camera, and slide closer if something is in the way"],
        ["First person", "Portal, Doom", "a tiny head bob is nice, a big one is seasickness"],
        ["Top-down / isometric", "strategy, Hades", "hide roofs when somebody goes inside"],
        ["Cinematic", "cut-scenes", "let players skip them!"],
      ])}
      <p>Good cameras are <b>boring</b>: nobody notices them. Follow softly ({{ch:curves}}), move after everything else ({{ch:game-loop}}), and never fight the player.</p>
    </div>
    ${quiz([
      { q: "A tree moves from 10 m to 20 m away. How tall does it look?", opts: ["Half", "A quarter", "The same"], ok: 0, why: "Divide by the distance: twice as far, half as tall." },
      { q: "What does frustum culling do?", opts: ["Makes colours nicer", "Skips everything the camera can't see", "Deletes the level"], ok: 1, why: "Why paint what nobody sees?" },
    ])}
    ${recap(["Perspective = divide by distance.", "The frustum is the visible pyramid. Outside → not drawn.", "FOV is taste, comfort and speed feeling.", "A good camera follows softly and stays out of walls."])}`,
  });

  GE.add({
    id: "pipeline", part: "paint", level: 2, minutes: 10,
    title: "The rendering pipeline", short: "Rendering pipeline",
    tag: "From a list of corners to a glowing picture: the assembly line inside your graphics card.",
    html: () => `
    <div class="split">
      <div>
        <p>A modern screen has <b>8 million pixels</b> (4K). At 60 pictures a second that's half a billion little decisions per second: “What colour are you?”</p>
        <p>No single brain can do that. So the <b>GPU</b> has thousands of small workers on an <span class="hl">assembly line</span>. Corners go in at one end, coloured pixels come out at the other.</p>
      </div>
      ${stage("pipeline", "The pixel factory", "send a triangle")}
    </div>
    ${eli5(`<p>The processor (CPU) is <b>one professor</b>: very clever, solves any problem, one after another. The graphics card (GPU) is <b>a stadium full of school children</b>: each can only do simple sums, but all 10,000 at once. Colouring 8 million squares? Take the stadium.</p>`, "🏟️")}
    <div class="block"><h3 class="block-title">🏭 The stations</h3>
      ${stepper({ title: "One triangle's journey", steps: [
        { note: "<b>1 · The order.</b> The CPU says: “Draw mesh <i>frog</i> with material <i>green skin</i>, here!” That's a <b>draw call</b>.", html: GE.flow([{ e: "🐸", t: "mesh", c: "var(--n-green)" }, { e: "🎨", t: "material", c: "var(--n-pink)" }, { e: "📍", t: "where?", c: "var(--n-yellow)" }]) },
        { note: "<b>2 · Vertex shader.</b> A small program runs for <b>each corner</b>: where does it land on the screen? (Three matrices: world, camera, projection.) Flags in the wind are bent here, too.", html: GE.flow([{ e: "📍", t: "corner in 3D", c: "var(--n-yellow)" }, { e: "✖️", t: "matrices", c: "var(--n-blue)" }, { e: "🖥️", t: "corner on screen", c: "var(--n-green)" }]) },
        { note: "<b>3 · Clip & cull.</b> Outside the picture? Away. Shows its back? Away.", html: GE.flow([{ e: "🔺🔺🔺🔺", t: "before", c: "var(--n-yellow)" }, { e: "✂️", t: "snip", c: "var(--n-red)" }, { e: "🔺🔺", t: "after", c: "var(--n-green)" }]) },
        { note: "<b>4 · Rasteriser.</b> Which pixels does the triangle cover? Built in hardware, unbelievably fast. Values from the three corners are blended smoothly across.", html: GE.flow([{ e: "🔺", t: "triangle", c: "var(--n-yellow)" }, { e: "🏁", t: "grid", c: "var(--n-blue)" }, { e: "🟦🟦🟦", t: "“fragments”", c: "var(--n-green)" }]) },
        { note: "<b>5 · Depth test.</b> Is something closer already painted here? Then forget it. So it doesn't matter if the tree or the frog is drawn first.", html: GE.flow([{ e: "📏", t: "my distance: 5", c: "var(--n-yellow)" }, { e: "❓", t: "stored: 3", c: "var(--n-red)" }, { e: "🚫", t: "hidden, skip", c: "var(--n-purple)" }]) },
        { note: "<b>6 · Fragment (pixel) shader.</b> The artist among the programs: runs for <b>every pixel</b>: texture, light, shadow, shine. Usually the most expensive station ({{ch:shaders}}).", html: GE.flow([{ e: "🖼️", t: "texture", c: "var(--n-orange)" }, { e: "💡", t: "light", c: "var(--n-yellow)" }, { e: "🎨", t: "one colour", c: "var(--n-pink)" }]) },
        { note: "<b>7 · Blend & finish.</b> Glass and smoke are mixed with what's behind them. Then post-processing ({{ch:post}}), menus on top, and off to the screen.", html: GE.flow([{ e: "🌫️", t: "see-through", c: "var(--n-blue)" }, { e: "✨", t: "effects", c: "var(--n-purple)" }, { e: "📺", t: "picture!", c: "var(--n-green)" }]) },
      ] })}
    </div>
    ${lab("raster", "Be the rasteriser", "Drag the three corners. Which squares belong to the triangle?")}
    <div class="block"><h3 class="block-title">🧭 Three ways to light a scene</h3>
      ${table(["", "How", "Good", "Not so good"], [
        ["➡️ <b>Forward</b>", "each object calculates its light while it's painted", "see-through things, smooth edges (MSAA), phones, VR", "many objects × many lights = slow"],
        ["📋 <b>Deferred</b>", "first paint facts (colour, normal, depth) into a <b>G-buffer</b>, then light every pixel once", "hundreds of lights", "lots of memory; glass needs an extra turn"],
        ["🧊 <b>Forward+ / clustered</b>", "cut the view into little boxes, each knows its lights", "many lights <b>and</b> glass", "a bit more complicated. Very common today"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🪟 The glass problem</h3>
      <p>Solid things can be drawn in any order, the depth test sorts it out. <b>See-through</b> things can't: glass must be mixed with what's <i>behind</i> it, so that has to be there already. Engines draw all solid things first, then glass, <b>from far to near</b>. When smoke looks strange in a game, it's usually this.</p>
    </div>
    ${quiz([
      { q: "How often does the fragment shader run?", opts: ["Once per object", "Once per corner", "For every covered pixel"], ok: 2, why: "That's why complicated shaders on big screens cost so much." },
      { q: "Two walls are in the same spot and flicker through each other. What's that?", opts: ["Z-fighting: the depth test can't decide", "A ghost", "A broken cable"], ok: 0, why: "Equal depth, so tiny rounding errors decide, differently in each frame. Move one a little." },
      { q: "Your night city has 400 street lamps. Which approach?", opts: ["Plain forward", "Deferred or clustered", "None, it's night"], ok: 1, why: "Both cope with many lights." },
    ])}
    ${deeper([["How a GPU works inside", "../GPU/index.html"], ["Shaderland", "../shaders/index.html"]])}
    ${recap(["Corner → vertex shader → raster → depth test → fragment shader → blend.", "The GPU is a stadium of simple workers.", "Depth buffer: closest wins.", "Solid first, glass last and from back to front."])}`,
  });

  GE.add({
    id: "shaders", part: "paint", level: 3, minutes: 9,
    title: "Shaders: tiny programs for pixels", short: "Shaders",
    tag: "Write a rule for one pixel. A million pixels obey at the same time.",
    html: () => `
    <div class="split">
      <div>
        <p>A <b>shader</b> is a little program that runs on the graphics card. Water, fire, glowing armour, cartoon outlines, grass in the wind: all shaders.</p>
        <p>What's unusual: you don't say “draw a circle”. You answer one question: <span class="hl">“I'm the pixel at (x, y). What colour am I?”</span> Everybody gets the same program, but everybody has a different x and y.</p>
      </div>
      ${stage("shaders", "The pixel choir", "change the rule")}
    </div>
    ${eli5(`<p>In a stadium, everybody holds a coloured card. Nobody sees the whole picture. The rule is: “If your seat number is closer than 20 to the middle: red. Otherwise: white.” Everybody lifts their card: <b>a huge red dot</b>! Nobody painted it. Everybody just followed one rule.</p>`, "🏟️")}
    ${lab("shader", "Live shader kitchen", "Real GPU code. Pick one, change a number, see it at once.")}
    <div class="block"><h3 class="block-title">🔍 Read one</h3>
      ${$glsl`
        uniform float time;            // same for everybody: the clock
        varying vec2 uv;               // different for everybody: where am I? (0…1)

        void main() {
          float d = distance(uv, vec2(0.5));          // how far from the middle?
          float ring = sin(d * 40.0 - time * 4.0);    // waves that run outwards
          vec3 color = mix(vec3(0.1, 0.1, 0.5), vec3(0.4, 1.0, 1.0), ring);
          gl_FragColor = vec4(color, 1.0);            // red, green, blue, solid
        }
      `}
      ${table(["Little helper", "Says", "Makes"], [
        ["<code>mix(a, b, k)</code>", "lerp!", "colour gradients"],
        ["<code>step(0.5, x)</code>", "0 or 1, hard edge", "cartoon light, stripes"],
        ["<code>smoothstep(a, b, x)</code>", "soft edge", "smooth circles, fog"],
        ["<code>fract(x * 10.)</code>", "only what's after the point", "repeats everything 10 times: tiles"],
        ["<code>sin(time)</code>", "back and forth", "everything that wobbles"],
        ["<code>dot(normal, light)</code>", "do they face each other?", "light and shade ({{ch:lighting}})"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">👨‍👩‍👧 The shader family</h3>
      ${term([
        ["📍 Vertex shader", "Once per corner: <b>where</b>? Waving grass, water waves.", "var(--n-yellow)"],
        ["🎨 Fragment shader", "Once per pixel: <b>which colour</b>?", "var(--n-pink)"],
        ["🧮 Compute shader", "Doesn't paint. Uses the stadium for any kind of sums: a million particles, cloth, culling.", "var(--n-blue)"],
        ["🕸️ Mesh shader", "Newer: builds small packs of triangles right on the GPU.", "var(--n-green)"],
        ["🧩 Shader graph", "Connect boxes instead of typing. Unity Shader Graph, Unreal Materials, Godot VisualShader.", "var(--n-purple)"],
      ])}
      <p>The languages: <b>HLSL</b> (DirectX, Unity, Unreal), <b>GLSL</b> (OpenGL, Vulkan; Godot's is very similar), <b>WGSL</b> (WebGPU), <b>MSL</b> (Apple). They look like siblings.</p>
    </div>
    ${dodont(["Start with a simple one and change <b>one</b> number at a time", "Use the shader to show you values: paint the normal as a colour", "Prepare (<b>precompile</b>) shaders before the level starts"], ["Compile shaders when an effect first appears: the famous <b>shader stutter</b>", "Do heavy sums per pixel that would also work per corner", "Create 5,000 slightly different variants"])}
    ${deeper([["Shaderland: a whole book about shaders", "../shaders/index.html"]])}
    ${quiz([
      { q: "How does a shader draw a circle?", opts: ["It moves a pen around", "Each pixel checks its distance to the middle", "It loads a circle picture"], ok: 1, why: "Everybody asks: am I inside? No pen anywhere." },
      { q: "A game jerks every time a new effect appears, but only the first time. Why?", opts: ["Shaders are compiled at that moment", "The effect is too beautiful", "The disk is full"], ok: 0, why: "Shader compilation stutter. Cure: compile in advance, behind the loading screen." },
    ])}
    ${recap(["A shader answers “what colour am I?” for one pixel, and a million run at once.", "Uniforms: same for all. Varyings: different for everybody.", "mix, step, smoothstep, sin, dot: five words for half of all effects.", "Compile before it's needed."])}`,
  });
})();
