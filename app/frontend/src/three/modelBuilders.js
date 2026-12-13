import * as THREE from 'three';

/**
 * Maps an Item's ModelCode & Category to a tailored procedural 3D archetype & visual variant.
 */
export function resolve3DProfile(item) {
  const code = String(item?.ModelCode || '').toUpperCase();
  const cat = String(item?.Category || '').toUpperCase();

  if (cat === 'AMMUNITION' || code.startsWith('AMMO')) {
    const isMissile = code.includes('AIM') || code.includes('GOK') || code.includes('OMT') || code.includes('MAM');
    return {
      archetype: 'ammunition',
      variant: isMissile ? 'missile' : 'crate',
      primaryColor: isMissile ? 0x3b4d3f : 0x4b5539,
      accentColor: isMissile ? 0xef4444 : 0xf59e0b
    };
  }

  if (code.includes('FIRTINA')) {
    return { archetype: 'howitzer', variant: 'sph', primaryColor: 0x525d42, accentColor: 0x22c55e };
  }
  if (code.includes('KIRPI') || code.includes('EJDER')) {
    return { archetype: 'mrap', variant: code.includes('EJDER') ? 'ejder' : 'kirpi', primaryColor: 0x5b634b, accentColor: 0x38bdf8 };
  }
  if (code.includes('PARS') || code.includes('ARMA') || code.includes('ZMA')) {
    return {
      archetype: 'ifv',
      variant: code.includes('6X6') ? '6x6' : code.includes('ZMA') ? 'tracked' : '8x8',
      primaryColor: 0x485643,
      accentColor: 0x34d399
    };
  }
  if (cat === 'TANK') {
    let color = 0x4a5840;
    if (code.includes('ABRAMS') || code.includes('MERKAVA')) color = 0x8c7b5c;
    else if (code.includes('LEO') || code.includes('CHALL')) color = 0x3f4e3d;
    else if (code.includes('K2') || code.includes('LECLERC')) color = 0x505a4d;
    else if (code.includes('TULPAR') || code.includes('KAPLAN')) color = 0x475447;
    return { archetype: 'mbt', variant: code, primaryColor: color, accentColor: 0x22c55e };
  }

  // AIRCRAFT
  if (code.includes('ATAK') || code.includes('GOKBEY') || code.includes('CH47')) {
    return {
      archetype: 'helicopter',
      variant: code.includes('CH47') ? 'chinook' : code.includes('GOKBEY') ? 'utility' : 'attack',
      primaryColor: code.includes('CH47') ? 0x4d5948 : 0x3c474f,
      accentColor: 0x2dd4bf
    };
  }
  if (code.includes('TB2') || code.includes('AKINCI') || code.includes('KIZILELMA')) {
    return {
      archetype: 'uav',
      variant: code.includes('KIZILELMA') ? 'jet_uav' : code.includes('AKINCI') ? 'twin_prop' : 'tb2',
      primaryColor: code.includes('KIZILELMA') ? 0x334155 : 0x64748b,
      accentColor: 0xa78bfa
    };
  }
  if (code.includes('A400M') || code.includes('C130') || code.includes('KC135') || code.includes('E7T')) {
    return {
      archetype: 'transport',
      variant: code.includes('E7T') ? 'awacs' : code.includes('KC135') ? 'tanker' : 'cargo',
      primaryColor: 0x5c6975,
      accentColor: 0x38bdf8
    };
  }

  // Fighter Jets (KAAN, F-16, F-4E, Typhoon, HURJET, HURKUS)
  return {
    archetype: 'fighter',
    variant: code.includes('KAAN') ? 'stealth' : code.includes('TYPHOON') ? 'delta' : code.includes('HURKUS') ? 'turboprop' : 'viper',
    primaryColor: code.includes('KAAN') ? 0x374151 : 0x4b5563,
    accentColor: 0x38bdf8
  };
}

function makeMaterial(color, renderMode, opts = {}) {
  if (renderMode === 'hologram') {
    return new THREE.MeshBasicMaterial({
      color: opts.holoColor || 0x0f4c31,
      wireframe: true,
      transparent: true,
      opacity: 0.78
    });
  }
  if (renderMode === 'nvg') {
    return new THREE.MeshStandardMaterial({
      color: opts.nvgColor || 0x22c55e,
      emissive: 0x064e3b,
      emissiveIntensity: 0.55,
      roughness: 0.45,
      metalness: 0.35
    });
  }
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.55,
    metalness: opts.metalness ?? 0.35,
    emissive: opts.emissive || 0x000000,
    emissiveIntensity: opts.emissiveIntensity || 0
  });
}

function addBox(parent, w, h, d, x, y, z, mat, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function addCyl(parent, rt, rb, h, seg, x, y, z, mat, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  parent.add(m);
  return m;
}

function buildMBT(profile, renderMode) {
  const root = new THREE.Group();
  const hullMat = makeMaterial(profile.primaryColor, renderMode);
  const darkMat = makeMaterial(0x1f2620, renderMode, { roughness: 0.8, metalness: 0.2 });
  const gunMat = makeMaterial(0x2c342e, renderMode, { roughness: 0.4, metalness: 0.7 });
  const glassMat = makeMaterial(0x38bdf8, renderMode, { emissive: 0x0ea5e9, emissiveIntensity: 0.45 });

  // Tracks & side skirts
  for (const side of [-1, 1]) {
    addBox(root, 4.4, 0.72, 0.56, 0, 0.42, side * 1.15, darkMat);
    addBox(root, 4.3, 0.38, 0.14, 0, 0.78, side * 1.44, hullMat);
    for (let i = -3; i <= 3; i++) {
      addCyl(root, 0.28, 0.28, 0.58, 14, i * 0.62, 0.34, side * 1.15, darkMat, Math.PI / 2);
    }
  }
  // Sloped lower & upper hull
  addBox(root, 4.2, 0.62, 2.05, 0, 0.78, 0, hullMat);
  addBox(root, 1.1, 0.42, 1.98, 2.05, 0.85, 0, hullMat, 0, 0, -0.35);
  addBox(root, 0.9, 0.32, 1.7, -1.75, 1.12, 0, darkMat); // engine deck grill

  // Turret
  const turret = new THREE.Group();
  turret.position.set(0.1, 1.34, 0);
  addBox(turret, 2.4, 0.58, 1.82, -0.15, 0, 0, hullMat);
  addBox(turret, 0.95, 0.52, 1.5, 1.12, -0.02, 0, hullMat, 0, 0, -0.22); // wedge cheek
  addBox(turret, 0.5, 0.46, 1.6, -1.45, 0.04, 0, darkMat); // bustle rack
  // Commander cupola + RWS
  addCyl(turret, 0.28, 0.32, 0.22, 12, -0.3, 0.38, 0.45, hullMat);
  addBox(turret, 0.38, 0.28, 0.28, 0.25, 0.42, -0.45, darkMat);
  addCyl(turret, 0.035, 0.035, 0.95, 8, 0.72, 0.45, -0.45, gunMat, 0, 0, Math.PI / 2);
  // Optics
  addBox(turret, 0.16, 0.16, 0.24, 0.85, 0.36, 0.36, glassMat);
  // Main 120mm cannon + bore evacuator
  addCyl(turret, 0.085, 0.11, 3.6, 14, 2.75, 0.02, 0, gunMat, 0, 0, Math.PI / 2);
  addCyl(turret, 0.145, 0.145, 0.65, 14, 2.55, 0.02, 0, hullMat, 0, 0, Math.PI / 2);
  root.add(turret);

  return { group: root, animate: (t) => { turret.rotation.y = Math.sin(t * 0.45) * 0.22; } };
}

function buildHowitzer(profile, renderMode) {
  const root = new THREE.Group();
  const hullMat = makeMaterial(profile.primaryColor, renderMode);
  const darkMat = makeMaterial(0x202721, renderMode);
  const gunMat = makeMaterial(0x2b322d, renderMode, { metalness: 0.7 });

  for (const side of [-1, 1]) {
    addBox(root, 4.6, 0.76, 0.58, 0, 0.42, side * 1.15, darkMat);
    for (let i = -3; i <= 3; i++) {
      addCyl(root, 0.29, 0.29, 0.6, 12, i * 0.65, 0.35, side * 1.15, darkMat, Math.PI / 2);
    }
  }
  addBox(root, 4.4, 0.72, 2.1, 0, 0.86, 0, hullMat);
  // Tall rear artillery turret
  const turret = new THREE.Group();
  turret.position.set(-0.55, 1.65, 0);
  addBox(turret, 2.6, 1.05, 1.95, 0, 0, 0, hullMat);
  // Elevated 155mm barrel + muzzle brake
  const barrel = new THREE.Group();
  barrel.position.set(1.1, 0.12, 0);
  barrel.rotation.z = 0.24;
  addCyl(barrel, 0.1, 0.14, 4.3, 14, 2.1, 0, 0, gunMat, 0, 0, Math.PI / 2);
  addBox(barrel, 0.42, 0.28, 0.28, 4.25, 0, 0, darkMat);
  turret.add(barrel);
  root.add(turret);

  return { group: root, animate: (t) => { barrel.rotation.z = 0.22 + Math.sin(t * 0.6) * 0.08; } };
}

function buildIFV(profile, renderMode) {
  const root = new THREE.Group();
  const hullMat = makeMaterial(profile.primaryColor, renderMode);
  const darkMat = makeMaterial(0x1b2024, renderMode, { roughness: 0.85 });
  const gunMat = makeMaterial(0x313a40, renderMode, { metalness: 0.7 });

  addBox(root, 4.2, 0.95, 1.9, 0, 1.08, 0, hullMat);
  addBox(root, 0.95, 0.68, 1.82, 2.1, 1.02, 0, hullMat, 0, 0, -0.45);
  if (profile.variant === 'tracked') {
    for (const side of [-1, 1]) addBox(root, 4.1, 0.62, 0.48, 0, 0.36, side * 1.05, darkMat);
  } else {
    const axles = profile.variant === '6x6' ? [-1.45, 0, 1.45] : [-1.55, -0.52, 0.52, 1.55];
    for (const x of axles) {
      for (const side of [-1, 1]) {
        addCyl(root, 0.44, 0.44, 0.36, 16, x, 0.44, side * 1.06, darkMat, Math.PI / 2);
      }
    }
  }
  const turret = new THREE.Group();
  turret.position.set(0.15, 1.78, 0);
  addBox(turret, 1.35, 0.48, 1.18, 0, 0, 0, hullMat);
  addCyl(turret, 0.055, 0.065, 2.1, 10, 1.55, 0.04, 0, gunMat, 0, 0, Math.PI / 2);
  addBox(turret, 0.72, 0.26, 0.28, 0, 0.08, 0.76, darkMat); // ATGM launcher pod
  root.add(turret);

  return { group: root, animate: (t) => { turret.rotation.y = Math.sin(t * 0.55) * 0.35; } };
}

function buildMRAP(profile, renderMode) {
  const root = new THREE.Group();
  const hullMat = makeMaterial(profile.primaryColor, renderMode);
  const darkMat = makeMaterial(0x1b2024, renderMode, { roughness: 0.85 });
  const glassMat = makeMaterial(0x38bdf8, renderMode, { emissive: 0x0284c7, emissiveIntensity: 0.35 });

  // Heavy V-hull + cab + hood
  addBox(root, 3.6, 1.2, 1.85, -0.35, 1.28, 0, hullMat);
  addBox(root, 1.35, 0.78, 1.65, 1.9, 1.05, 0, hullMat);
  addBox(root, 0.14, 0.46, 1.55, 1.44, 1.58, 0, glassMat);
  for (const x of [-1.35, 1.45]) {
    for (const side of [-1, 1]) {
      addCyl(root, 0.56, 0.56, 0.42, 16, x, 0.56, side * 1.05, darkMat, Math.PI / 2);
    }
  }
  // Roof SARP RWS
  const rws = new THREE.Group();
  rws.position.set(0.1, 2.08, 0);
  addBox(rws, 0.46, 0.34, 0.36, 0, 0, 0, darkMat);
  addCyl(rws, 0.035, 0.035, 1.05, 8, 0.62, 0.04, 0, darkMat, 0, 0, Math.PI / 2);
  root.add(rws);

  return { group: root, animate: (t) => { rws.rotation.y = Math.sin(t * 0.7) * 0.5; } };
}

function buildFighter(profile, renderMode) {
  const root = new THREE.Group();
  root.position.y = 1.25;
  const bodyMat = makeMaterial(profile.primaryColor, renderMode, { metalness: 0.55, roughness: 0.38 });
  const darkMat = makeMaterial(0x1e293b, renderMode, { metalness: 0.7 });
  const canopyMat = makeMaterial(0x38bdf8, renderMode, { emissive: 0x0ea5e9, emissiveIntensity: 0.4, metalness: 0.8, roughness: 0.15 });
  const glowMat = makeMaterial(0xf97316, renderMode, { emissive: 0xf97316, emissiveIntensity: 1.1 });

  // Fuselage + Nose cone
  addCyl(root, 0.38, 0.46, 4.4, 12, 0, 0, 0, bodyMat, 0, 0, Math.PI / 2);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.55, 12), bodyMat);
  nose.rotation.z = -Math.PI / 2;
  nose.position.set(2.96, 0, 0);
  root.add(nose);

  // Cockpit canopy
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 10), canopyMat);
  canopy.scale.set(2.2, 0.72, 0.85);
  canopy.position.set(1.25, 0.36, 0);
  root.add(canopy);

  // Swept / Delta main wings
  for (const side of [-1, 1]) {
    addBox(root, 1.95, 0.08, 2.35, -0.15, -0.04, side * 1.42, bodyMat, 0, side * -0.42, 0);
    // Wingtip missiles
    addCyl(root, 0.045, 0.045, 1.3, 8, -0.4, -0.06, side * 2.55, darkMat, 0, 0, Math.PI / 2);
    // Horizontal stabilizers
    addBox(root, 0.88, 0.06, 0.95, -1.95, 0, side * 0.78, bodyMat, 0, side * -0.35, 0);
  }

  // Twin canted stealth tails for KAAN / single tail for Viper
  if (profile.variant === 'stealth') {
    for (const side of [-1, 1]) {
      addBox(root, 1.05, 0.95, 0.07, -1.85, 0.54, side * 0.46, bodyMat, side * 0.32, 0, 0.25);
      addCyl(root, 0.22, 0.26, 0.55, 12, -2.35, 0, side * 0.26, darkMat, 0, 0, Math.PI / 2);
      addCyl(root, 0.16, 0.19, 0.2, 12, -2.62, 0, side * 0.26, glowMat, 0, 0, Math.PI / 2);
    }
  } else {
    addBox(root, 1.15, 1.15, 0.08, -1.85, 0.62, 0, bodyMat, 0, 0, 0.28);
    if (profile.variant === 'delta') {
      for (const side of [-1, 1]) addBox(root, 0.45, 0.06, 0.62, 1.45, 0.04, side * 0.55, bodyMat, 0, side * -0.3, 0);
    }
    addCyl(root, 0.28, 0.32, 0.58, 14, -2.38, 0, 0, darkMat, 0, 0, Math.PI / 2);
    addCyl(root, 0.22, 0.24, 0.22, 14, -2.66, 0, 0, glowMat, 0, 0, Math.PI / 2);
  }

  return { group: root, animate: (t) => { root.position.y = 1.25 + Math.sin(t * 1.4) * 0.09; root.rotation.x = Math.sin(t * 0.8) * 0.06; } };
}

function buildTransport(profile, renderMode) {
  const root = new THREE.Group();
  root.position.y = 1.3;
  const bodyMat = makeMaterial(profile.primaryColor, renderMode, { metalness: 0.45 });
  const darkMat = makeMaterial(0x1f2937, renderMode);
  const radarMat = makeMaterial(0x38bdf8, renderMode, { emissive: 0x0284c7, emissiveIntensity: 0.35 });

  // Heavy fuselage
  addCyl(root, 0.58, 0.58, 4.6, 16, 0, 0, 0, bodyMat, 0, 0, Math.PI / 2);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.58, 14, 10), bodyMat);
  nose.scale.set(1.5, 0.95, 0.95);
  nose.position.set(2.35, -0.05, 0);
  root.add(nose);
  // High wings + 4 engines
  addBox(root, 1.05, 0.12, 6.2, 0.2, 0.45, 0, bodyMat);
  const props = [];
  for (const z of [-2.2, -1.25, 1.25, 2.2]) {
    addCyl(root, 0.18, 0.18, 0.85, 10, 0.48, 0.24, z, darkMat, 0, 0, Math.PI / 2);
    const p = addBox(root, 0.05, 0.72, 0.08, 0.94, 0.24, z, radarMat);
    props.push(p);
  }
  // T-Tail
  addBox(root, 0.95, 1.55, 0.1, -2.1, 0.95, 0, bodyMat, 0, 0, 0.22);
  addBox(root, 0.65, 0.09, 2.2, -2.35, 1.65, 0, bodyMat);

  // E-7T AWACS MESA top radar array
  if (profile.variant === 'awacs') {
    addBox(root, 1.75, 0.18, 0.55, -0.2, 1.05, 0, radarMat);
    addBox(root, 0.45, 0.5, 0.18, -0.2, 0.72, 0, darkMat);
  }

  return {
    group: root,
    animate: (t) => {
      root.position.y = 1.3 + Math.sin(t * 1.1) * 0.07;
      for (const p of props) p.rotation.x = t * 14;
    }
  };
}

function buildHelicopter(profile, renderMode) {
  const root = new THREE.Group();
  root.position.y = 1.25;
  const bodyMat = makeMaterial(profile.primaryColor, renderMode);
  const darkMat = makeMaterial(0x182026, renderMode);
  const canopyMat = makeMaterial(0x2dd4bf, renderMode, { emissive: 0x0f766e, emissiveIntensity: 0.4 });
  const rotors = [];

  if (profile.variant === 'chinook') {
    addBox(root, 4.4, 1.05, 1.25, 0, 0, 0, bodyMat);
    addBox(root, 0.85, 0.75, 1.1, 2.35, -0.1, 0, canopyMat);
    for (const x of [-1.75, 1.65]) {
      addCyl(root, 0.14, 0.18, 0.65, 10, x, 0.72, 0, darkMat);
      const hub = new THREE.Group();
      hub.position.set(x, 1.05, 0);
      addBox(hub, 3.6, 0.04, 0.16, 0, 0, 0, darkMat);
      addBox(hub, 0.16, 0.04, 3.6, 0, 0, 0, darkMat);
      root.add(hub);
      rotors.push(hub);
    }
  } else {
    // Attack / Utility fuselage + tail boom
    addBox(root, 2.6, 0.88, 0.92, 0.45, 0, 0, bodyMat);
    addBox(root, 1.15, 0.52, 0.78, 1.55, 0.08, 0, canopyMat, 0, 0, -0.35);
    addBox(root, 2.6, 0.28, 0.24, -1.9, 0.18, 0, bodyMat);
    addBox(root, 0.45, 0.92, 0.1, -3.15, 0.45, 0, bodyMat, 0, 0, 0.25);
    // Stub weapon wings
    addBox(root, 0.65, 0.12, 2.4, 0.35, -0.06, 0, bodyMat);
    // Skids
    for (const side of [-1, 1]) {
      addCyl(root, 0.05, 0.05, 2.3, 8, 0.45, -0.78, side * 0.65, darkMat, 0, 0, Math.PI / 2);
    }
    // Main rotor
    const mainHub = new THREE.Group();
    mainHub.position.set(0.35, 0.88, 0);
    addBox(mainHub, 4.8, 0.04, 0.16, 0, 0, 0, darkMat);
    addBox(mainHub, 0.16, 0.04, 4.8, 0, 0, 0, darkMat);
    root.add(mainHub);
    rotors.push(mainHub);
  }

  return {
    group: root,
    animate: (t) => {
      root.position.y = 1.25 + Math.sin(t * 1.8) * 0.08;
      for (const r of rotors) r.rotation.y = t * 11;
    }
  };
}

function buildUAV(profile, renderMode) {
  const root = new THREE.Group();
  root.position.y = 1.3;
  const bodyMat = makeMaterial(profile.primaryColor, renderMode, { metalness: 0.4 });
  const darkMat = makeMaterial(0x1e293b, renderMode);
  const sensorMat = makeMaterial(0xa78bfa, renderMode, { emissive: 0x7c3aed, emissiveIntensity: 0.5 });

  if (profile.variant === 'jet_uav') {
    // KIZILELMA Stealth Jet UAV
    addCyl(root, 0.34, 0.42, 4.1, 10, 0, 0, 0, bodyMat, 0, 0, Math.PI / 2);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.4, 10), bodyMat);
    nose.rotation.z = -Math.PI / 2;
    nose.position.set(2.75, 0, 0);
    root.add(nose);
    for (const side of [-1, 1]) {
      addBox(root, 1.8, 0.07, 2.1, -0.35, 0, side * 1.25, bodyMat, 0, side * -0.45, 0);
      addBox(root, 0.5, 0.06, 0.72, 1.35, 0.06, side * 0.55, bodyMat, 0, side * -0.3, 0);
      addBox(root, 0.9, 0.78, 0.07, -1.8, 0.44, side * 0.42, bodyMat, side * 0.35, 0, 0.25);
    }
    return { group: root, animate: (t) => { root.position.y = 1.3 + Math.sin(t * 1.5) * 0.09; } };
  }

  // TB2 / AKINCI
  addCyl(root, 0.22, 0.24, 3.2, 12, 0.2, 0, 0, bodyMat, 0, 0, Math.PI / 2);
  addBox(root, 0.62, 0.06, 5.6, 0.25, 0.04, 0, bodyMat);
  // Inverted V-Tail booms
  for (const side of [-1, 1]) {
    addCyl(root, 0.05, 0.05, 2.4, 8, -0.95, 0.04, side * 0.7, bodyMat, 0, 0, Math.PI / 2);
    addBox(root, 0.45, 0.72, 0.06, -2.05, 0.38, side * 0.38, bodyMat, side * -0.58, 0, 0);
  }
  // EO/IR Gimbal underneath
  const gimbal = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), sensorMat);
  gimbal.position.set(1.1, -0.28, 0);
  root.add(gimbal);

  const props = [];
  if (profile.variant === 'twin_prop') {
    for (const side of [-1, 1]) {
      const p = addBox(root, 0.04, 0.85, 0.08, 0.72, 0.04, side * 1.1, darkMat);
      props.push(p);
    }
  } else {
    const p = addBox(root, 0.04, 0.78, 0.08, -1.45, 0, 0, darkMat);
    props.push(p);
  }

  return {
    group: root,
    animate: (t) => {
      root.position.y = 1.3 + Math.sin(t * 1.4) * 0.08;
      for (const p of props) p.rotation.x = t * 15;
    }
  };
}

function buildAmmunition(profile, renderMode) {
  const root = new THREE.Group();
  const crateMat = makeMaterial(profile.primaryColor, renderMode, { roughness: 0.7 });
  const accentMat = makeMaterial(profile.accentColor, renderMode, { emissive: profile.accentColor, emissiveIntensity: 0.35 });
  const metalMat = makeMaterial(0x334155, renderMode, { metalness: 0.75, roughness: 0.3 });

  if (profile.variant === 'missile') {
    // Guided missile pod & canisters
    addBox(root, 3.6, 0.85, 1.4, 0, 0.55, 0, crateMat);
    for (const z of [-0.36, 0.36]) {
      addCyl(root, 0.18, 0.18, 3.9, 14, 0, 1.28, z, metalMat, 0, 0, Math.PI / 2);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 14), accentMat);
      cone.rotation.z = -Math.PI / 2;
      cone.position.set(2.22, 1.28, z);
      root.add(cone);
    }
  } else {
    // Stacked NATO steel ordnance crates + shells
    addBox(root, 2.8, 1.0, 1.6, 0, 0.55, 0, crateMat);
    addBox(root, 2.9, 0.12, 1.68, 0, 1.06, 0, metalMat);
    addBox(root, 2.82, 0.14, 1.62, 0, 0.55, 0, accentMat);
    for (let i = -2; i <= 2; i++) {
      addCyl(root, 0.12, 0.13, 0.9, 12, i * 0.45, 1.56, 0, metalMat);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.32, 12), accentMat);
      tip.position.set(i * 0.45, 2.16, 0);
      root.add(tip);
    }
  }

  return { group: root, animate: () => {} };
}

export function createAssetModel(item, renderMode = 'tactical') {
  const profile = resolve3DProfile(item);
  switch (profile.archetype) {
    case 'howitzer':   return buildHowitzer(profile, renderMode);
    case 'ifv':        return buildIFV(profile, renderMode);
    case 'mrap':       return buildMRAP(profile, renderMode);
    case 'fighter':    return buildFighter(profile, renderMode);
    case 'transport':  return buildTransport(profile, renderMode);
    case 'helicopter': return buildHelicopter(profile, renderMode);
    case 'uav':        return buildUAV(profile, renderMode);
    case 'ammunition': return buildAmmunition(profile, renderMode);
    case 'mbt':
    default:           return buildMBT(profile, renderMode);
  }
}
