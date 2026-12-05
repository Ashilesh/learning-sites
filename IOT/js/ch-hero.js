/* Hero: a tiny smart neighbourhood that feels, talks, thinks and acts */
IOT.hero = {
  tag: 'a smart neighbourhood',
  scene(ctx) {
    const { C } = ctx;
    KIT.island(ctx, 6.2);
    const house = KIT.house(ctx, { x: -1.6, z: -0.8 });
    KIT.tree(ctx, { x: 2.8, z: -2.6 }); KIT.tree(ctx, { x: -4.4, z: 1.8, s: 0.8 });
    const router = KIT.router(ctx, { x: 1.2, z: 0.6 });
    const bulb = KIT.bulb(ctx, { x: -1.6, y: 3.65, z: -0.5, s: 0.9 });
    const pot = ctx.cyl(0.45, 0.35, 0.6, C.orange, { x: -3.8, y: 0.3, z: -2.6 });
    const plant = ctx.sphere(0.5, C.green, { x: -3.8, y: 0.95, z: -2.6 });
    const soil = KIT.module(ctx, { x: -3.2, y: 0.6, z: -2.2, w: 0.7, d: 0.5, pins: 3, pcb: C.red, part: 'chip', s: 0.9 });
    const car = KIT.car(ctx, { x: 3.4, z: 2.5, ry: -0.5 });
    const watch = KIT.watch(ctx, { x: 0.0, y: 0.0, z: 3.4, s: 0.9 });
    const cloud = ctx.cloud({ x: 0, y: 7.2, z: -1.5, s: 1.2 });
    const phone = ctx.phone({ x: 5.0, y: 3.2, z: 1.2, ry: -0.6, draw: (g, W, H) => drawPhone(g, W, H, 24, false) });
    const devs = [plant, house.children[0], car, watch];
    const toRouter = devs.map((d) => {
      const p = new THREE.Vector3(); d.getWorldPosition(p);
      return ctx.curve([[p.x, p.y + 0.8, p.z], [(p.x + 1.2) / 2, 2.4, (p.z + 0.6) / 2], [1.2, 0.9, 0.6]]);
    });
    const up = ctx.curve([[1.2, 1.0, 0.6], [1.6, 4.2, 0.2], [0.4, 6.6, -1.4]]);
    const toPhone = ctx.curve([[0.8, 7.0, -1.2], [4.0, 6.5, 0.2], [4.9, 4.2, 1.2]]);
    const toBulb = ctx.curve([[-0.5, 6.8, -1.4], [-1.6, 5.8, -0.9], [-1.6, 4.5, -0.5]]);
    const L = {
      plant: ctx.label(plant, 'soil sensor', { dy: 0.9, color: 'var(--green)' }),
      house: ctx.label([-1.6, 2.2, 0.4], 'door sensor', { color: 'var(--orange)' }),
      car: ctx.label(car, 'GPS tracker', { dy: 1.4, color: 'var(--blue)' }),
      watch: ctx.label(watch, 'heart-rate watch', { dy: 1.4, color: 'var(--purple)' }),
      router: ctx.label(router, 'Wi-Fi router', { dy: 1.3 }),
      cloud: ctx.label(cloud, '<b>the cloud</b><small>computers far away</small>', { dy: 1.4, cls: 'big', color: 'var(--blue)' }),
      phone: ctx.label(phone, 'your phone', { dy: 1.9, color: 'var(--pink)' }),
      bulb: ctx.label(bulb, 'smart bulb', { dy: 1.1, color: 'var(--yellow)' })
    };
    let mode = 0, acc = 0, temp = 24;
    function drawPhone(g, W, H, t, alert) {
      g.fillStyle = alert ? '#ffe0ec' : '#e9f6ff'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#1f2335'; g.font = 'bold 18px sans-serif'; g.textAlign = 'center';
      g.fillText('Home', W / 2, 30);
      g.font = 'bold 40px sans-serif'; g.fillStyle = alert ? '#e5383b' : '#2f6df6'; g.fillText(t + '°', W / 2, 95);
      g.font = '15px sans-serif'; g.fillStyle = '#1f2335'; g.fillText(alert ? 'Lights ON' : 'All good', W / 2, 130);
      g.fillStyle = alert ? '#ffc928' : '#c9ced6'; g.beginPath(); g.arc(W / 2, 180, 26, 0, 7); g.fill();
    }
    ctx.update((dt) => {
      acc += dt;
      if (mode >= 1 && acc > 0.9) {
        acc = 0;
        const k = Math.floor(Math.random() * toRouter.length);
        ctx.send(toRouter[k], { color: [C.green, C.orange, C.blue, C.purple][k], dur: 1.1, size: 0.12, onArrive: () => {
          if (mode >= 2) ctx.send(up, { color: C.yellow, dur: 1.2, onArrive: () => {
            if (mode >= 4) {
              temp = 22 + Math.round(Math.random() * 6);
              ctx.send(toPhone, { color: C.pink, dur: 1.0, onArrive: () => phone.screen.redraw((g, W, H) => drawPhone(g, W, H, temp, mode === 4)) });
              ctx.send(toBulb, { color: C.yellow, dur: 0.9, onArrive: () => bulb.set(true) });
            }
          } });
        } });
      }
      cloud.rotation.y += dt * (mode === 3 ? 1.2 : 0.15);
    });
    const only = (keys) => Object.entries(L).forEach(([k, l]) => l.show(keys.includes(k)));
    return {
      view: { target: [0, 2.4, 0], dist: 19, theta: 0.5, phi: 1.12 },
      steps: [
        { t: 'Things feel', chip: 'Feel', d: 'Everyday objects get tiny <b>sensors</b>: a plant knows its soil is dry, a door knows it opened, a watch counts heartbeats.', on() { mode = 0; bulb.set(false); only(['plant', 'house', 'car', 'watch']); } },
        { t: 'Things talk', chip: 'Talk', d: 'Each thing sends its news as small <b>data packets</b> over radio waves to the Wi-Fi router.', on() { mode = 1; only(['router', 'plant', 'car']); } },
        { t: 'The internet carries it', chip: 'Travel', d: 'The router passes the packets onto the internet, all the way to computers in a data centre — <b>the cloud</b>.', on() { mode = 2; only(['router', 'cloud']); }, view: { target: [0, 4, -0.5], dist: 18 } },
        { t: 'The cloud thinks', chip: 'Think', d: 'Software saves the numbers and follows rules like <i>“if it gets dark and someone is home, turn on the lights”</i>.', on() { mode = 3; only(['cloud']); } },
        { t: 'Something happens', chip: 'Act', d: 'A command flies back: the bulb switches on and your phone shows what is going on. <b>Feel → Talk → Think → Act.</b> That is IoT!', on() { mode = 4; only(['phone', 'bulb', 'cloud']); }, dur: 7 }
      ]
    };
  }
};
