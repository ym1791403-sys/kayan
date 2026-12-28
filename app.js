
// ===== إعدادات قاعدة البيانات (Firebase) =====
// املأ القيم من: Firebase Console > Project settings (⚙️) > General > Your apps > Web app > SDK setup and configuration
window.KAYAN_CONFIG = {
  FIREBASE: {
    apiKey: "AIzaSyDJ5Bl1G-mYkzO9ovilFrsa7Z5OhcI0vO4",
    authDomain: "kyan-b9581.firebaseapp.com",
    projectId: "kyan-b9581",
    databaseURL: "https://kyan-b9581-default-rtdb.firebaseio.com/",
    storageBucket: "kyan-b9581.firebasestorage.app",
    messagingSenderId: "275317091922",
    appId: "1:275317091922:web:60e95ecb19caad26dd798b"
  },
  // إيميل داخلي ثابت لحساب المدير في Firebase Authentication (الدخول بكلمة مرور المدير المحددة في Firebase فقط).
  ADMIN_EMAIL: "admin@kayancity.com",
  // App Check: الصق Site key بتاع reCAPTCHA v3 هنا بعد تسجيله في Firebase Console.
  // سيبه فاضي لحد ما تسجّل التطبيق؛ تفعيل Enforce قبل وضع المفتاح واختبار الموقع هيقطع البيانات.
  APPCHECK_SITE_KEY: "6LeK8FIuAAAAANsGxJ46e3KJIIRguclO1wd2K9dC"
};

// ========================================================
// 1. SCROLL & 3D REALISTIC SCENE LOGIC
// ========================================================
(function(){
  const heroStage = document.getElementById("hero-stage");
  const slide1 = document.getElementById("slide-1");
  const slide2 = document.getElementById("slide-2");
  const slide3 = document.getElementById("slide-3");
  const scrollCue = document.getElementById("scroll-cue");
  let scrollProgress = 0;

  function updateScroll(){
    const rect = heroStage.getBoundingClientRect();
    const totalDist = rect.height - window.innerHeight;
    if(totalDist > 0){
      scrollProgress = Math.max(0, Math.min(1, -rect.top / totalDist));
    }

    if(scrollProgress < 0.25){
      slide1.className = "hero-slide active";
      slide2.className = "hero-slide inactive";
      slide3.className = "hero-slide inactive";
      scrollCue.style.opacity = "1";
    } else if(scrollProgress >= 0.25 && scrollProgress < 0.65){
      slide1.className = "hero-slide inactive";
      slide2.className = "hero-slide active";
      slide3.className = "hero-slide inactive";
      scrollCue.style.opacity = "0.5";
    } else {
      slide1.className = "hero-slide inactive";
      slide2.className = "hero-slide inactive";
      slide3.className = "hero-slide active";
      scrollCue.style.opacity = "0";
    }
  }

  let scrollTick = false;
  window.addEventListener("scroll", () => { if(scrollTick) return; scrollTick = true; requestAnimationFrame(() => { scrollTick = false; updateScroll(); }); }, {passive: true});
  updateScroll();

  // 3D Scene Initialization (lazy + light)
  function init3D(){
  const canvas = document.getElementById("canvas-3d");
  const lowEnd = (navigator.hardwareConcurrency || 4) <= 4 || window.innerWidth < 768;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({canvas: canvas, antialias: !lowEnd, alpha: false, powerPreference: "high-performance"}); } catch(e){ return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowEnd ? 1 : 1.5));
  renderer.shadowMap.enabled = !lowEnd;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x071120, 0.012);

  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 500);

  const ambientLight = new THREE.HemisphereLight(0x7694bf, 0x111e33, 0.7);
  scene.add(ambientLight);

  const sunLight = new THREE.DirectionalLight(0xffdfa9, 2.2);
  sunLight.position.set(-35, 45, 30);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const blueRimLight = new THREE.DirectionalLight(0x4080ff, 1.2);
  blueRimLight.position.set(30, 25, -25);
  scene.add(blueRimLight);

  // Ground Plaza
  const plazaMat = new THREE.MeshStandardMaterial({color: 0x0f1c2e, roughness: 0.25, metalness: 0.4});
  const ground = new THREE.Mesh(new THREE.CircleGeometry(160, 64), plazaMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Water Feature / Reflecting Pool
  const poolMat = new THREE.MeshStandardMaterial({color: 0x092644, roughness: 0.05, metalness: 0.9});
  const pool = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 0.2, 48), poolMat);
  pool.position.set(0, 0.1, 14);
  pool.receiveShadow = true;
  scene.add(pool);

  const poolLight = new THREE.PointLight(0x35e8c0, 1.5, 18);
  poolLight.position.set(0, 1.2, 14);
  scene.add(poolLight);

  // Road
  const roadMat = new THREE.MeshStandardMaterial({color: 0x080f1a, roughness: 0.8});
  const road = new THREE.Mesh(new THREE.RingGeometry(35, 45, 64), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.y = 0.02;
  scene.add(road);

  // Procedural Window Glass Texture
  function createGlassTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 512, 512);
    g.addColorStop(0, "#193554");
    g.addColorStop(1, "#0a192c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = "#324e70";
    ctx.lineWidth = 4;
    for(let x = 0; x <= 512; x += 64){
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
    }
    for(let y = 0; y <= 512; y += 128){
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    }
    
    ctx.fillStyle = "rgba(255, 222, 150, 0.85)";
    for(let x = 8; x < 512; x += 64){
      for(let y = 12; y < 512; y += 128){
        if(Math.random() > 0.42) ctx.fillRect(x + 4, y + 4, 48, 100);
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  const glassTex = createGlassTexture();
  glassTex.repeat.set(2, 4);

  const glassMaterial = new THREE.MeshStandardMaterial({map: glassTex, roughness: 0.15, metalness: 0.85});
  const champagneTrim = new THREE.MeshStandardMaterial({color: 0xcfb26d, roughness: 0.3, metalness: 0.8});
  const balconyGlass = new THREE.MeshStandardMaterial({color: 0x88d9ff, transparent: true, opacity: 0.45, roughness: 0.1, metalness: 0.6});

  // Building the Tower
  const tower = new THREE.Group();

  // Lobby
  const lobby = new THREE.Mesh(new THREE.BoxGeometry(16, 3.8, 12), glassMaterial);
  lobby.position.y = 1.9;
  lobby.castShadow = true;
  tower.add(lobby);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(10, 0.4, 6), champagneTrim);
  canopy.position.set(0, 3.2, 7.5);
  canopy.castShadow = true;
  tower.add(canopy);

  // Tower Shaft
  const floorCount = 14;
  const floorHeight = 1.45;

  for(let i = 0; i < floorCount; i++){
    const yPos = 3.8 + i * floorHeight;
    const scaleFactor = 1 - Math.pow(i / floorCount, 3) * 0.15;
    const w = 12 * scaleFactor;
    const d = 9 * scaleFactor;

    const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(w - 0.5, floorHeight * 0.95, d - 0.5), glassMaterial);
    floorMesh.position.set(0, yPos + floorHeight / 2, 0);
    floorMesh.castShadow = true;
    tower.add(floorMesh);

    const slab = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 0.18, d + 1.2), champagneTrim);
    slab.position.set(0, yPos, 0);
    slab.castShadow = true;
    tower.add(slab);

    const frontRail = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 0.55, 0.05), balconyGlass);
    frontRail.position.set(0, yPos + 0.35, (d + 1.2) / 2);
    const backRail = frontRail.clone();
    backRail.position.z = -(d + 1.2) / 2;
    const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.55, d + 1.2), balconyGlass);
    leftRail.position.set(-(w + 1.2) / 2, yPos + 0.35, 0);
    const rightRail = leftRail.clone();
    rightRail.position.x = (w + 1.2) / 2;

    tower.add(frontRail, backRail, leftRail, rightRail);
  }

  // Rooftop Sky-Lounge (No Crane)
  const roofY = 3.8 + floorCount * floorHeight;
  const penthouse = new THREE.Mesh(new THREE.BoxGeometry(8, 2.2, 6), glassMaterial);
  penthouse.position.set(0, roofY + 1.1, 0);
  tower.add(penthouse);

  const roofPergola = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.25, 7.4), champagneTrim);
  roofPergola.position.set(0, roofY + 2.3, 0);
  tower.add(roofPergola);

  const crownLight = new THREE.PointLight(0x35e8c0, 2.0, 15);
  crownLight.position.set(0, roofY + 1.8, 0);
  tower.add(crownLight);

  scene.add(tower);

  // Landscape Trees
  const treeTrunkMat = new THREE.MeshStandardMaterial({color: 0x2e1e14, roughness: 0.9});
  const treeLeafMat = new THREE.MeshStandardMaterial({color: 0x16533c, roughness: 0.8});

  for(let t = 0; t < 22; t++){
    const ang = (t / 22) * Math.PI * 2;
    const dist = 18 + Math.random() * 8;
    const tx = Math.cos(ang) * dist;
    const tz = Math.sin(ang) * dist;
    if(tz > 6 && Math.abs(tx) < 8) continue;

    const tg = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 2.2, 8), treeTrunkMat);
    trunk.position.y = 1.1;
    const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4, 1), treeLeafMat);
    foliage.position.y = 2.8;
    tg.add(trunk, foliage);
    tg.position.set(tx, 0, tz);
    scene.add(tg);
  }

  // Moving Cars
  const cars = [];
  const carColors = [0xd4af37, 0xeeeeee, 0x092644, 0x111111];
  function makeCar(c, r, spd, ang){
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.65, 1.1), new THREE.MeshStandardMaterial({color: c, metalness: 0.8, roughness: 0.2}));
    b.position.y = 0.5;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.45, 0.95), new THREE.MeshStandardMaterial({color: 0x07111e, roughness: 0.1, metalness: 0.9}));
    cabin.position.set(-0.2, 0.95, 0);
    g.add(b, cabin);
    scene.add(g);
    cars.push({g: g, r: r, spd: spd, a: ang});
  }
  makeCar(carColors[0], 39, 0.008, 0);
  makeCar(carColors[1], 41, -0.007, 1.8);
  makeCar(carColors[2], 39, 0.009, 3.4);

  // Mouse Drag Rotation (Safely checks targets to avoid freezing UI!)
  let isDragging = false;
  let previousMouseX = 0;
  let mouseSpinOffset = 0;

  function onPointerDown(e){
    isDragging = true;
    previousMouseX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
  }

  function onPointerMove(e){
    if(!isDragging) return;
    const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    const deltaX = clientX - previousMouseX;
    mouseSpinOffset += deltaX * 0.005;
    previousMouseX = clientX;
  }

  function onPointerUp(){
    isDragging = false;
  }

  canvas.addEventListener("mousedown", onPointerDown);
  window.addEventListener("mousemove", onPointerMove);
  window.addEventListener("mouseup", onPointerUp);
  canvas.addEventListener("touchstart", onPointerDown, {passive: true});
  window.addEventListener("touchmove", onPointerMove, {passive: true});
  window.addEventListener("touchend", onPointerUp, {passive: true});

  function resize(){
    const w = canvas.parentElement.clientWidth;
    const h = canvas.parentElement.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  resize();

  let smoothProgress = 0;
  let running = true, heroVisible = true;
  new IntersectionObserver(es => {
    heroVisible = es[0].isIntersecting;
    if(heroVisible && !running){ running = true; requestAnimationFrame(animate); }
  }).observe(heroStage);
  document.addEventListener("visibilitychange", () => {
    if(!document.hidden && heroVisible && !running){ running = true; requestAnimationFrame(animate); }
  });
  let lastFrame = 0;
  function animate(t){
    if(!heroVisible || document.hidden){ running = false; return; }
    requestAnimationFrame(animate);
    if(lowEnd && t - lastFrame < 32) return;
    lastFrame = t;
    smoothProgress += (scrollProgress - smoothProgress) * 0.08;

    const baseAngle = -0.6 + smoothProgress * 1.8 + mouseSpinOffset;
    const radius = 34 - smoothProgress * 6;
    const camY = 8 + smoothProgress * 16;
    const lookY = 7 + smoothProgress * 12;

    camera.position.x = Math.sin(baseAngle) * radius;
    camera.position.z = Math.cos(baseAngle) * radius;
    camera.position.y = camY;
    camera.lookAt(0, lookY, 0);

    cars.forEach(car => {
      car.a += car.spd;
      car.g.position.x = Math.sin(car.a) * car.r;
      car.g.position.z = Math.cos(car.a) * car.r;
      car.g.rotation.y = car.a + (car.spd > 0 ? Math.PI / 2 : -Math.PI / 2);
    });

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);
  }
  function loadThree(){
    const sc = document.createElement("script");
    sc.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
    sc.integrity = "sha384-CI3ELBVUz9XQO+97x6nwMDPosPR5XvsxW2ua7N1Xeygeh1IxtgqtCkGfQY9WWdHu";
    sc.crossOrigin = "anonymous";
    sc.referrerPolicy = "no-referrer";
    sc.onload = init3D;
    document.head.appendChild(sc);
  }
  if("requestIdleCallback" in window) requestIdleCallback(loadThree, {timeout: 1500}); else setTimeout(loadThree, 300);
})();

// ========================================================
// 2. REAL ESTATE DATA ENGINE & SYNCHRONIZATION
// ========================================================
(function(){
  const CFG = window.KAYAN_CONFIG || {};
  const FB = CFG.FIREBASE || {};
  const fbApp = (FB.apiKey && FB.projectId && window.firebase) ? firebase.initializeApp(FB) : null;
  // App Check (اختياري لحد ما يتحط Site key): من غير مفتاح الموقع يشتغل زي ما هو.
  let appCheck = null;
  try {
    if(fbApp && CFG.APPCHECK_SITE_KEY && firebase.appCheck){
      appCheck = firebase.appCheck();
      appCheck.activate(new firebase.appCheck.ReCaptchaEnterpriseProvider(CFG.APPCHECK_SITE_KEY), true);
    }
  } catch(e){ console.warn("App Check init failed", e); appCheck = null; }
  // طلبات RTDB REST لازم تحمل توكن App Check، وإلا Enforce هيمنعها حتى لو SDK شغال.
  async function firebaseRestFetch(url, options){
    const opts = Object.assign({}, options || {});
    if(appCheck){
      try {
        const result = await appCheck.getToken(false);
        if(result && result.token){
          opts.headers = Object.assign({}, opts.headers || {}, { "X-Firebase-AppCheck": result.token });
        }
      } catch(e){ console.warn("App Check token failed", e); }
    }
    return fetch(url, opts);
  }
  const db = fbApp ? firebase.database() : null;
  const auth = fbApp ? firebase.auth() : null;
  const created = { properties: new Map(), students: new Map(), requests: new Map() }; // وقت الإنشاء لترتيب الأحدث أولاً
  const EMPTY_AD = { enabled: false, text: "", tag: "", btnText: "" };
  const PH = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'><rect width='4' height='3' fill='%230d172a'/></svg>";
  const DEFAULT_PROPERTIES = [
    {
      id: "prop_makarem_rent_1",
      title: "شقة للإيجار بشارع محمد علي مكارم – سوبر لوكس",
      category: "rent",
      price: "6,000 ج.م (تفاوض بسيط)",
      status: "available",
      location: "شارع محمد علي مكارم – الدور الثاني",
      area: "غرفتين وصالة",
      rooms: "غرفتين وصالة",
      baths: "حمام ومطبخ – كهرباء ومياه وغاز",
      badge: "للإيجار - الدور الثاني - سوبر لوكس",
      image: "https://res.cloudinary.com/ucwp3lro/image/upload/v1798371493/cgauv9wrj2jlangztebs.jpg",
      video: "https://aukgffncivmphxfnocej.supabase.co/storage/v1/object/public/kayan-videos/makarem-rent-20261227.mp4"
    },
    {
      id: "prop_clinic_station_rent_1",
      title: "عيادة للإيجار أمام محطة القطار – سوبر لوكس",
      category: "rent",
      price: "15,000 ج.م",
      status: "available",
      location: "أمام محطة القطار – الدور السادس",
      area: "70 م²",
      rooms: "غرفتين كشف وريسبشن",
      baths: "تكييف مركزي – وحدة ريسبشن ستانلس – سرير كشف – مكتب وكراسي انتظار",
      badge: "عيادة للإيجار - أسانسير - عقد 3 سنوات وزيادة 10% في السنة الثانية والثالثة",
      image: "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798374405/fnmwzindishmhw3tu9z3.jpg",
      video: "https://res.cloudinary.com/ucwp3lro/video/upload/v1798374405/fnmwzindishmhw3tu9z3.mp4"
    },
    {
          "id": "prop_rent_sabeel_1",
          "title": "شقة للإيجار بالسبيل عمومي 110م",
          "category": "rent",
          "price": "5,000 ج.م شامل الخدمات",
          "status": "available",
          "location": "السبيل عمومي – الدور 11 (مش أخير)",
          "area": "110 م²",
          "rooms": "3 غرف",
          "baths": "أسانسير",
          "badge": "عقد سنتين والثالثة زيادة 10%",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375375/kayan-listings/rent_sabeel.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375375/kayan-listings/rent_sabeel.mp4"
    },
    {
          "id": "prop_rent_masnaa4_1",
          "title": "شقة للإيجار بمصنع سيد – مستودع الأنابيب",
          "category": "rent",
          "price": "4,500 ج.م (تفاوض)",
          "status": "available",
          "location": "مصنع سيد مستودع الأنابيب – الدور الرابع بلكونة",
          "area": "100 م²",
          "rooms": "3 غرف",
          "baths": "بلكونة",
          "badge": "عقد سنتين والثالثة زيادة 10%",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375389/kayan-listings/rent_masnaa4.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375389/kayan-listings/rent_masnaa4.mp4"
    },
    {
          "id": "prop_rent_masnaa5bal_1",
          "title": "شقة للإيجار بمصنع سيد – مستودع الأنابيب",
          "category": "rent",
          "price": "3,500 ج.م نهائي",
          "status": "available",
          "location": "مصنع سيد مستودع الأنابيب – الدور الخامس بلكونة",
          "area": "100 م²",
          "rooms": "3 غرف",
          "baths": "بلكونة",
          "badge": "عقد سنتين والثالثة زيادة 10%",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375399/kayan-listings/rent_masnaa5bal.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375399/kayan-listings/rent_masnaa5bal.mp4"
    },
    {
          "id": "prop_rent_masnaa5in_1",
          "title": "شقة للإيجار بمصنع سيد – مستودع الأنابيب (داخلية)",
          "category": "rent",
          "price": "3,500 ج.م (تفاوض)",
          "status": "available",
          "location": "مصنع سيد مستودع الأنابيب – الدور الخامس داخلية",
          "area": "100 م²",
          "rooms": "3 غرف",
          "baths": "داخلية",
          "badge": "عقد سنتين والثالثة زيادة 10%",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375407/kayan-listings/rent_masnaa5in.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375407/kayan-listings/rent_masnaa5in.mp4"
    },
    {
          "id": "prop_rent_safwa_1",
          "title": "شقة للإيجار بأبراج الصفوة عمومي بجوار خير زمان",
          "category": "rent",
          "price": "7,000 ج.م (تفاوض)",
          "status": "available",
          "location": "أبراج الصفوة عمومي بجوار خير زمان – الدور 11 أخير",
          "area": "90 م²",
          "rooms": "3 غرف",
          "baths": "أسانسير",
          "badge": "عقد 3 سنوات وزيادة 10% في الثانية والثالثة",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375425/kayan-listings/rent_safwa.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375425/kayan-listings/rent_safwa.mp4"
    },
    {
          "id": "prop_rent_chicorel_admin_1",
          "title": "شقة إداري للإيجار وسط البلد عمومي – شارع شيكوريل",
          "category": "rent",
          "price": "12,000 ج.م (تفاوض)",
          "status": "available",
          "location": "وسط البلد عمومي – شارع شيكوريل – الدور الثاني بلكونة",
          "area": "110 م² خارجية",
          "rooms": "3 غرف وصالة ومطبخ وحمام",
          "baths": "عدادات كهرباء ومياه – رخصة إداري – سوبر لوكس – تصلح أي نشاط",
          "badge": "شقة إداري للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375435/kayan-listings/rent_gomhoria_admin.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375435/kayan-listings/rent_gomhoria_admin.mp4"
    },
    {
          "id": "prop_rent_gomhoria225_admin_1",
          "title": "شقة إداري للإيجار بالجمهورية عمومي 225م",
          "category": "rent",
          "price": "30,000 ج.م",
          "status": "available",
          "location": "الجمهورية عمومي – الدور الرابع",
          "area": "225 م²",
          "rooms": "أسانسير – تصلح أي نشاط",
          "baths": "عقد 5 سنوات – زيادة 10%",
          "badge": "شقة إداري للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798376809/kayan-listings/rent_gomhoria225_admin.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798376809/kayan-listings/rent_gomhoria225_admin.mp4"
    },
    {
          "id": "prop_rent_city_admin_1",
          "title": "شقة إداري للإيجار بشارع سيتي عمومي – سوبر لوكس",
          "category": "rent",
          "price": "11,000 ج.م أول سنة / 12,000 ثاني سنة / 13,000 ثالث سنة (تفاوض)",
          "status": "available",
          "location": "شارع سيتي عمومي – أول بلكونة",
          "area": "130 م²",
          "rooms": "مشطبة سوبر لوكس",
          "baths": "بدون فرش",
          "badge": "مدة 3 سنوات",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375444/kayan-listings/rent_city_admin.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375444/kayan-listings/rent_city_admin.mp4"
    },
    {
          "id": "prop_own_azhar_128_1",
          "title": "شقة للبيع 128م بشارع الأزهر",
          "category": "ownership",
          "price": "4,300,000 ج.م (تفاوض)",
          "status": "available",
          "location": "شارع الأزهر – الدور الرابع",
          "area": "128 م²",
          "rooms": "أسانسير",
          "baths": "عدادات كاملة كهرباء ومياه وغاز – نسبة قانونية في الأرض – مباني رخصة",
          "badge": "شقة للبيع",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375451/kayan-listings/own_azhar.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375451/kayan-listings/own_azhar.mp4"
    },
    {
          "id": "prop_own_helaly2_1",
          "title": "شقة للبيع 88م بالهلالي أمام الدفاع المدني",
          "category": "ownership",
          "price": "2,500,000 ج.م – متاح دفع 1,500,000 والباقي على سنة",
          "status": "available",
          "location": "الهلالي أمام الدفاع المدني – الدور الثاني عمارة أهالي",
          "area": "88 م²",
          "rooms": "3 غرف وصالة ومطبخ وحمام – غرفة مفتوحة على الصالة",
          "baths": "نسبة 12 متر – مباني رخصة – عدادات قديمة كهرباء ومياه وغاز",
          "badge": "شقة للبيع",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375967/kayan-listings/own_helaly2.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375967/kayan-listings/own_helaly2.mp4"
    },
    {
          "id": "prop_own_helaly4_1",
          "title": "شقة للبيع 88م بالهلالي أمام الدفاع المدني",
          "category": "ownership",
          "price": "2,300,000 ج.م – متاح دفع 1,500,000 والباقي تقسيط على سنة",
          "status": "available",
          "location": "الهلالي أمام الدفاع المدني – الدور الرابع عمارة أهالي",
          "area": "88 م²",
          "rooms": "3 غرف وصالة ومطبخ وحمام – غرفة مفتوحة على الصالة",
          "baths": "نسبة 12 متر – مباني رخصة – عدادات قديمة كهرباء ومياه وغاز",
          "badge": "شقة للبيع",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375750/kayan-listings/own_helaly4.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375750/kayan-listings/own_helaly4.mp4"
    },
    {
          "id": "prop_fur_mahatta5b_1",
          "title": "شقة مفروشة بشارع المحطة خلف بي تك – الدور الخامس",
          "category": "furnished",
          "price": "1,200 ج.م / اليوم يبدأ من",
          "status": "available",
          "location": "شارع المحطة خلف بي تك – الدور الخامس",
          "area": "3 غرف وصالة",
          "rooms": "3 غرف وصالة ومطبخ وحمام",
          "baths": "تكييفات – أسانسير",
          "badge": "مفروش – يومي/أسبوعي/شهري/سنوي",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375767/kayan-listings/fur_mahatta5b.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375767/kayan-listings/fur_mahatta5b.mp4"
    },
    {
          "id": "prop_fur_mahatta6_1",
          "title": "شقة مفروشة بشارع المحطة خلف بي تك – الدور السادس",
          "category": "furnished",
          "price": "1,200 ج.م / اليوم يبدأ من",
          "status": "available",
          "location": "شارع المحطة خلف بي تك – الدور السادس",
          "area": "3 غرف وصالة",
          "rooms": "3 غرف وصالة ومطبخ وحمام",
          "baths": "تكييفات – أسانسير",
          "badge": "مفروش – يومي/أسبوعي/شهري/سنوي",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375751/xrvxuefurtldaxuumptg.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375751/xrvxuefurtldaxuumptg.mp4"
    },
    {
          "id": "prop_fur_mahatta3_1",
          "title": "شقة مفروشة بشارع المحطة خلف بي تك – الدور الثالث",
          "category": "furnished",
          "price": "1,200 ج.م / اليوم يبدأ من",
          "status": "available",
          "location": "شارع المحطة خلف بي تك – الدور الثالث",
          "area": "3 غرف وصالة",
          "rooms": "3 غرف وصالة ومطبخ وحمام",
          "baths": "تكييفات – أسانسير",
          "badge": "مفروش – يومي/أسبوعي/شهري/سنوي",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375768/nnjhxkh2whzg3r1ty1eb.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375768/nnjhxkh2whzg3r1ty1eb.mp4"
    },
    {
          "id": "prop_fur_mahatta5a_1",
          "title": "شقة مفروشة بشارع المحطة خلف بي تك – الدور الخامس",
          "category": "furnished",
          "price": "1,400 ج.م / اليوم يبدأ من",
          "status": "available",
          "location": "شارع المحطة خلف بي تك – الدور الخامس",
          "area": "3 غرف وصالة",
          "rooms": "3 غرف وصالة ومطبخ وحمام",
          "baths": "تكييفات – أسانسير",
          "badge": "مفروش – يومي/أسبوعي/شهري/سنوي",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375782/yc91e9y3ljvhktagq3ys.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375782/yc91e9y3ljvhktagq3ys.mp4"
    },
    {
          "id": "prop_fur_gomhoria7_1",
          "title": "شقة مفروشة بالجمهورية شارع المهندسين – الدور السابع",
          "category": "furnished",
          "price": "1,700-2,000-2,200 ج.م / اليوم يبدأ من",
          "status": "available",
          "location": "الجمهورية شارع المهندسين – الدور السابع (متاح من الأول للسابع)",
          "area": "3 غرف وصالة",
          "rooms": "3 غرف وصالة ومطبخ وحمام",
          "baths": "تكييفات – أسانسير",
          "badge": "مفروش – يومي/أسبوعي/شهري/سنوي",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375778/kayan-listings/fur_gomhoria7.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375778/kayan-listings/fur_gomhoria7.mp4"
    },
    {
          "id": "prop_fur_gomhoria2_1",
          "title": "شقة مفروشة بالجمهورية شارع المهندسين – الدور الثاني",
          "category": "furnished",
          "price": "1,700-2,000-2,200 ج.م / اليوم يبدأ من",
          "status": "available",
          "location": "الجمهورية شارع المهندسين – الدور الثاني (متاح من الأول للسابع)",
          "area": "3 غرف وصالة",
          "rooms": "3 غرف وصالة ومطبخ وحمام",
          "baths": "تكييفات – أسانسير",
          "badge": "مفروش – يومي/أسبوعي/شهري/سنوي",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375791/kayan-listings/fur_gomhoria2.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375791/kayan-listings/fur_gomhoria2.mp4"
    },
    {
          "id": "prop_fur_corniche_x1",
          "title": "شقة مفروشة بالكورنيش خلف مديرية الأمن – الدور السابع",
          "category": "furnished",
          "price": "1,700-2,000-2,200 ج.م / اليوم يبدأ من",
          "status": "available",
          "location": "الكورنيش خلف مديرية الأمن – الدور السابع",
          "area": "3 غرف وصالة",
          "rooms": "3 غرف وصالة ومطبخ و2 حمام",
          "baths": "تكييفات – أسانسير",
          "badge": "مفروش – يومي/أسبوعي/شهري/سنوي",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375813/kayan-listings/fur_corniche_extra1.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375813/kayan-listings/fur_corniche_extra1.mp4"
    },
    {
          "id": "prop_fur_corniche6_1",
          "title": "شقة مفروشة بالكورنيش خلف مديرية الأمن – الدور السادس",
          "category": "furnished",
          "price": "1,700-2,000-2,200 ج.م / اليوم يبدأ من",
          "status": "available",
          "location": "الكورنيش خلف مديرية الأمن – الدور السادس",
          "area": "3 غرف وصالة",
          "rooms": "3 غرف وصالة ومطبخ وحمام",
          "baths": "تكييفات – أسانسير",
          "badge": "مفروش – يومي/أسبوعي/شهري/سنوي",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375829/kayan-listings/fur_corniche6.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375829/kayan-listings/fur_corniche6.mp4"
    },
    {
          "id": "prop_fur_corniche7_1",
          "title": "شقة مفروشة بالكورنيش خلف مديرية الأمن – الدور السابع",
          "category": "furnished",
          "price": "1,700-2,000-2,200 ج.م / اليوم يبدأ من",
          "status": "available",
          "location": "الكورنيش خلف مديرية الأمن – الدور السابع",
          "area": "3 غرف وصالة",
          "rooms": "3 غرف وصالة ومطبخ وحمام",
          "baths": "تكييفات – أسانسير",
          "badge": "مفروش – يومي/أسبوعي/شهري/سنوي",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375853/kayan-listings/fur_corniche7.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375853/kayan-listings/fur_corniche7.mp4"
    },
    {
          "id": "prop_fur_yousry9_1",
          "title": "شقة مفروشة بيسري راغب – الدور التاسع",
          "category": "furnished",
          "price": "1,700 ج.م / اليوم يبدأ من",
          "status": "available",
          "location": "يسري راغب – الدور التاسع",
          "area": "3 غرف وصالة",
          "rooms": "3 غرف وصالة ومطبخ وحمام",
          "baths": "تكييفات – أسانسير",
          "badge": "مفروش – يومي/أسبوعي/شهري/سنوي",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375874/kayan-listings/fur_yousry9.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375874/kayan-listings/fur_yousry9.mp4"
    },
    {
          "id": "prop_fur_corniche_x2",
          "title": "شقة مفروشة بشارع المهندسين – الدور الثاني",
          "category": "furnished",
          "price": "1,700 ج.م / اليوم يبدأ من",
          "status": "available",
          "location": "شارع المهندسين – الدور الثاني",
          "area": "3 غرف وصالة",
          "rooms": "3 غرف وصالة ومطبخ وحمام",
          "baths": "تكييفات – أسانسير",
          "badge": "مفروش – يومي/أسبوعي/شهري/سنوي",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375883/kayan-listings/fur_corniche_extra2.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375883/kayan-listings/fur_corniche_extra2.mp4"
    },
    {
          "id": "prop_fur_studio10_1",
          "title": "استوديو مفروش بالكورنيش خلف مديرية الأمن – الدور العاشر",
          "category": "furnished",
          "price": "800 ج.م / اليوم يبدأ من",
          "status": "available",
          "location": "الكورنيش خلف مديرية الأمن – الدور العاشر",
          "area": "غرفة وصالة",
          "rooms": "غرفة وصالة ومطبخ وحمام",
          "baths": "تكييف – أسانسير",
          "badge": "استوديو مفروش – يومي/أسبوعي/شهري/سنوي",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1,f_jpg/v1798375926/kayan-listings/fur_studio10.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/v1798375926/kayan-listings/fur_studio10.mp4"
    },
    {
      id: "prop_galaa_st_1",
      title: "شقة للبيع 120م بشارع الجلاء أمام مستشفى العقاد – سوبر لوكس",
      category: "ownership",
      price: "سعر مميز كاش / تواصل للمعرفة",
      status: "available",
      location: "شارع الجلاء – أمام مستشفى العقاد (الدور الرابع)",
      area: "120 م² (100م صافي)",
      rooms: "غرفتين + ريسبشن قطعتين",
      baths: "عدادات قديمة + 20م بالأرض",
      badge: "شقة للبيع - شقتين فقط بالدور",
      image: "galaa_apartment.jpg",
      images: ["galaa_apartment.jpg", "galaa_bedroom.jpg", "galaa_kitchen.jpg"],
      video: "",
      whatsapp: "201091048919"
    },
    {
      id: "prop_motranya_128m",
      title: "شقة للبيع 128م امتداد الكنيسة المطرانية – شارع عمومي",
      category: "ownership",
      price: "2,200,000 ج.م",
      status: "available",
      location: "امتداد الكنيسة المطرانية – شارع عمومي (الدور الثاني)",
      area: "128 م²",
      rooms: "الدور الثاني – بلكونة",
      baths: "جميع العدادات موجودة – برج بأسانسير",
      badge: "الدور الثاني - برج به أسانسير",
      image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
      video: "",
      whatsapp: "201091048919"
    },
    {
      id: "prop_taminaat_sayarat_65m",
      title: "شقة للبيع 65م بتأمينات السيارات – بالفرش ومتأجرة لطالبة",
      category: "ownership",
      price: "1,050,000 ج.م",
      status: "available",
      location: "تأمينات السيارات – الدور الخامس والأخير",
      area: "65 م²",
      rooms: "أوضتين وصالة",
      baths: "مطبخ وحمام",
      badge: "البيع بالفرش - متأجرة لطالبة",
      image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
      video: "",
      whatsapp: "201091048919"
    },
    {
      id: "prop_shoheib_st_1",
      title: "شقة للبيع 95م مرخصة بشارع شهيب – تشطيب كامل",
      category: "ownership",
      price: "2,200,000 ج.م",
      status: "available",
      location: "شارع شهيب - عمارة مرخصة الدور الثالث",
      area: "95 م²",
      rooms: "3 غرف وصالة",
      baths: "مطبخ وحمام",
      badge: "الدور الثالث - عمارة مرخصة",
      image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
      video: ""
    },
    {
      id: "prop_farouk_kaddis_1",
      title: "شقة سوبر لوكس 75م بشارع فاروق قديس",
      category: "ownership",
      price: "1,300,000 ج.م",
      status: "available",
      location: "شارع فاروق قديس - دور أرضي سوبر لوكس",
      area: "75 م²",
      rooms: "غرفتين وصالة",
      baths: "مطبخ وحمام",
      badge: "دور أرضي - سوبر لوكس",
      image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
      video: ""
    },
    {
      id: "prop_city_branches_1",
      title: "شقة للبيع 65م عمارة مباني جديدة بتفرعات سيتي",
      category: "ownership",
      price: "1,350,000 ج.م",
      status: "available",
      location: "تفرعات سيتي - عمارة مباني جديدة",
      area: "65 م²",
      rooms: "غرفتين وصالة",
      baths: "مطبخ وحمام",
      badge: "الدور الرابع - مباني جديدة",
      image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
      video: ""
    },
    {
      id: "prop_masnaa_sayed_1",
      title: "شقة للبيع 65م بمصنع سيد – تقسيم الحقوقيين",
      category: "ownership",
      price: "850,000 ج.م",
      status: "available",
      location: "مصنع سيد – شارع تقسيم الحقوقيين",
      area: "65 م²",
      rooms: "غرفتين وصالة",
      baths: "مطبخ وحمام",
      badge: "الدور الرابع - للبيع",
      image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
      video: ""
    },
    {
      id: "prop_tawba_mosque_1",
      title: "شقة للبيع 80م عند مسجد التوبة",
      category: "ownership",
      price: "2,500,000 ج.م",
      status: "available",
      location: "عند مسجد التوبة - الدور الأول بلكونة",
      area: "80 م²",
      rooms: "3 غرف وصالة",
      baths: "حمام ومطبخ",
      badge: "أول بلكونة - للبيع",
      image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
      video: ""
    }
,
    {
          "id": "prop_shop_01",
          "title": "محل للإيجار 35 م² – شارع جوده الاسدي فريال",
          "category": "shops",
          "price": "20,000 ج.م",
          "status": "available",
          "location": "شارع جوده الاسدي فريال",
          "area": "35 م²",
          "rooms": "عداد كهرباء، مشطب، يصلح أي نشاط",
          "baths": "محل تجاري",
          "badge": "محل للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/image/upload/kayan-shops/shop-00.jpg",
          "video": ""
    },
    {
          "id": "prop_shop_02",
          "title": "محل للإيجار 30 م² – الحقوقين مستشفى السلامة",
          "category": "shops",
          "price": "6,000 ج.م",
          "status": "available",
          "location": "الحقوقين مستشفى السلامة",
          "area": "30 م²",
          "rooms": "عداد كهرباء، مشطب، يصلح أي نشاط",
          "baths": "محل تجاري",
          "badge": "محل للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/image/upload/kayan-shops/shop-01.jpg",
          "video": ""
    },
    {
          "id": "prop_shop_03",
          "title": "محل للإيجار 80 م² – فريال عمومي",
          "category": "shops",
          "price": "50,000 ج.م",
          "status": "available",
          "location": "فريال عمومي",
          "area": "80 م²",
          "rooms": "عداد كهرباء، مشطب، يصلح براند، ممنوع كافيه ومطعم",
          "baths": "محل تجاري",
          "badge": "محل للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/image/upload/kayan-shops/shop-02.jpg",
          "video": ""
    },
    {
          "id": "prop_shop_04",
          "title": "محل للإيجار 12 م² – تاني نمرة شارع محمود رشوان",
          "category": "shops",
          "price": "5,000 ج.م",
          "status": "available",
          "location": "تاني نمرة شارع محمود رشوان",
          "area": "12 م²",
          "rooms": "عداد كهرباء، مشطب، يصلح أي نشاط",
          "baths": "محل تجاري",
          "badge": "محل للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1/kayan-shops/shop-03.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/kayan-shops/shop-03.mp4"
    },
    {
          "id": "prop_shop_05",
          "title": "محل للإيجار 18 م² – شارع سيتي أول شارع المكتبات",
          "category": "shops",
          "price": "8,000 ج.م",
          "status": "available",
          "location": "شارع سيتي أول شارع المكتبات",
          "area": "18 م²",
          "rooms": "عداد كهرباء، مشطب، يصلح أي نشاط",
          "baths": "محل تجاري",
          "badge": "محل للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1/kayan-shops/shop-04.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/kayan-shops/shop-04.mp4"
    },
    {
          "id": "prop_shop_06",
          "title": "محل للإيجار 45 م² – شارع المحطة عمومي",
          "category": "shops",
          "price": "55,000 ج.م",
          "status": "available",
          "location": "شارع المحطة عمومي",
          "area": "45 م²",
          "rooms": "عداد كهرباء، مشطب، يصلح أي نشاط",
          "baths": "محل تجاري",
          "badge": "محل للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/image/upload/kayan-shops/shop-05.jpg",
          "video": ""
    },
    {
          "id": "prop_shop_07",
          "title": "محل للإيجار 51 م² – شارع الأزهر عمومي",
          "category": "shops",
          "price": "55,000 ج.م",
          "status": "available",
          "location": "شارع الأزهر عمومي",
          "area": "51 م²",
          "rooms": "على شارعين وجهة كبيرة، عداد مياه وكهرباء، مشطب، يصلح أي نشاط، ممنوع كافيه ومطعم",
          "baths": "محل تجاري",
          "badge": "محل للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/image/upload/kayan-shops/shop-06.jpg",
          "video": ""
    },
    {
          "id": "prop_shop_08",
          "title": "محل للإيجار 20 م² – شارع المحافظة عمومي",
          "category": "shops",
          "price": "12,000 ج.م",
          "status": "available",
          "location": "شارع المحافظة عمومي",
          "area": "20 م²",
          "rooms": "عداد كهرباء، مشطب، يصلح أي نشاط",
          "baths": "محل تجاري",
          "badge": "محل للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/image/upload/kayan-shops/shop-07.jpg",
          "video": ""
    },
    {
          "id": "prop_shop_09",
          "title": "محل للإيجار 40 م² – شارع السادات عمومي",
          "category": "shops",
          "price": "35,000 ج.م",
          "status": "available",
          "location": "شارع السادات عمومي",
          "area": "40 م²",
          "rooms": "عداد كهرباء، مشطب، يصلح أي نشاط",
          "baths": "محل تجاري",
          "badge": "محل للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/image/upload/kayan-shops/shop-08.jpg",
          "video": ""
    },
    {
          "id": "prop_shop_10",
          "title": "محل للإيجار 10 م² – شارع الجلاء عمومي",
          "category": "shops",
          "price": "5,000 ج.م",
          "status": "available",
          "location": "شارع الجلاء عمومي",
          "area": "10 م²",
          "rooms": "عداد كهرباء، مشطب، يصلح أي نشاط",
          "baths": "محل تجاري",
          "badge": "محل للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/image/upload/kayan-shops/shop-09.jpg",
          "video": ""
    },
    {
          "id": "prop_shop_11",
          "title": "محل للإيجار 12 م² – فريال شارع جوده الاسدي",
          "category": "shops",
          "price": "7,000 ج.م نهائي",
          "status": "available",
          "location": "فريال شارع جوده الاسدي",
          "area": "12 م²",
          "rooms": "مشطب، عداد كهرباء ومياه، يصلح أي نشاط بدون نار، ممنوع كافيه ومطعم، سنتين والثالثة زيادة 15%",
          "baths": "محل تجاري",
          "badge": "محل للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/image/upload/kayan-shops/shop-10.jpg",
          "video": ""
    },
    {
          "id": "prop_shop_12",
          "title": "محل للإيجار 35 م² – العتبة الزرقة",
          "category": "shops",
          "price": "12,000 ج.م (تفاوض)",
          "status": "available",
          "location": "العتبة الزرقة",
          "area": "35 م²",
          "rooms": "عداد كهرباء، مشطب، يصلح أي نشاط، ممنوع مطعم",
          "baths": "محل تجاري",
          "badge": "محل للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/image/upload/kayan-shops/shop-11.jpg",
          "video": ""
    },
    {
          "id": "prop_shop_13",
          "title": "محل للإيجار 15 م² – معهد الأورام",
          "category": "shops",
          "price": "8,000 ج.م",
          "status": "available",
          "location": "معهد الأورام",
          "area": "15 م²",
          "rooms": "عداد كهرباء، مشطب، يصلح أي نشاط",
          "baths": "محل تجاري",
          "badge": "محل للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/image/upload/kayan-shops/shop-12.jpg",
          "video": ""
    },
    {
          "id": "prop_shop_14",
          "title": "محل للإيجار 32 م² – تفرعات المحافظة",
          "category": "shops",
          "price": "15,000 ج.م",
          "status": "available",
          "location": "تفرعات المحافظة",
          "area": "32 م²",
          "rooms": "عداد كهرباء، مشطب سوبر لوكس، يصلح أي نشاط، ممنوع مطعم",
          "baths": "محل تجاري",
          "badge": "محل للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/image/upload/kayan-shops/shop-13.jpg",
          "video": ""
    },
    {
          "id": "prop_shop_15",
          "title": "محل للإيجار 200 م² – النميس / الكورنيش",
          "category": "shops",
          "price": "50,000 ج.م",
          "status": "available",
          "location": "النميس / الكورنيش",
          "area": "200 م²",
          "rooms": "عداد كهرباء، مشطب، يصلح أي نشاط",
          "baths": "محل تجاري",
          "badge": "محل للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/image/upload/kayan-shops/shop-14.jpg",
          "video": ""
    },
    {
          "id": "prop_shop_16",
          "title": "محل للإيجار 25 م² – الهلالي / رياض",
          "category": "shops",
          "price": "5,000 ج.م",
          "status": "available",
          "location": "الهلالي / رياض",
          "area": "25 م²",
          "rooms": "عداد كهرباء، مشطب، يصلح أي نشاط",
          "baths": "محل تجاري",
          "badge": "محل للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/image/upload/kayan-shops/shop-15.jpg",
          "video": ""
    },
    {
          "id": "prop_shop_17",
          "title": "محل للإيجار 45 م² صافي – المول التجاري وسط البلد – الدور الثاني",
          "category": "shops",
          "price": "20,000 ج.م (تفاوض)",
          "status": "available",
          "location": "المول التجاري وسط البلد – الدور الثاني",
          "area": "45 م² صافي",
          "rooms": "عداد كهرباء، مشطب سوبر لوكس، يصلح أي نشاط",
          "baths": "محل تجاري",
          "badge": "محل للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/image/upload/kayan-shops/shop-16.jpg",
          "video": ""
    },
    {
          "id": "prop_shop_18",
          "title": "محل للإيجار 25 م² – شارع الأزهر مربع دار المناسبات",
          "category": "shops",
          "price": "10,000 ج.م وشهرين تأمين",
          "status": "available",
          "location": "شارع الأزهر مربع دار المناسبات",
          "area": "25 م²",
          "rooms": "حيوي جدًا، عداد كهرباء، مشطب وجاهز",
          "baths": "محل تجاري",
          "badge": "محل للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/video/upload/so_1/kayan-shops/shop-17.jpg",
          "video": "https://res.cloudinary.com/ucwp3lro/video/upload/kayan-shops/shop-17.mp4"
    },
    {
          "id": "prop_shop_19",
          "title": "محل للإيجار 17 م² – تفرعات النميس",
          "category": "shops",
          "price": "15,000 ج.م نهائي",
          "status": "available",
          "location": "تفرعات النميس",
          "area": "17 م²",
          "rooms": "حيوي جدًا، عداد كهرباء، يصلح أي نشاط، مشطب وجاهز",
          "baths": "محل تجاري",
          "badge": "محل للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/image/upload/kayan-shops/shop-18.jpg",
          "video": ""
    },
    {
          "id": "prop_shop_20",
          "title": "محل للإيجار 25 م² – شارع الأزهر عمومي",
          "category": "shops",
          "price": "10,000 ج.م نهائي",
          "status": "available",
          "location": "شارع الأزهر عمومي",
          "area": "25 م²",
          "rooms": "عداد كهرباء ومياه، يصلح أي نشاط",
          "baths": "محل تجاري",
          "badge": "محل للإيجار",
          "image": "https://res.cloudinary.com/ucwp3lro/image/upload/kayan-shops/shop-19.jpg",
          "video": ""
    }
  ];

  // أقسام القنوات الأربعة: تمليك / إيجار / مفروش وطلاب / محلات
  const PROPERTY_CATEGORIES = {
    ownership: "تمليك",
    rent: "إيجار",
    furnished: "مفروش وطلاب",
    shops: "محلات"
  };
  function normalizeCategory(p){
    const raw = String((p && p.category) || "").trim();
    if(PROPERTY_CATEGORIES[raw]) return raw;
    // سجلات محفوظة بقواعد Firebase القديمة (family) تحمل علامة القسم في الشارة
    const badgeText = String((p && p.badge) || "");
    if(raw === "family" && /تمليك/.test(badgeText)) return "ownership";
    if(raw === "family" && /للإيجار/.test(badgeText)) return "rent";
    if(raw === "family" && /محل/.test(badgeText)) return "shops";
    const text = [p && p.title, p && p.badge, p && p.location].filter(Boolean).join(" ");
    if(/محل|محلات|تجاري/.test(text)) return "shops";
    if(raw === "hotel" || raw === "student" || /مفروش|فرش|طالب|طلاب|فندقي/.test(text)) return "furnished";
    if(/للإيجار|لايجار|إيجار|ايجار/.test(text) && !/للبيع|تمليك/.test(text)) return "rent";
    return "ownership";
  }
  function categoryLabel(p){ return PROPERTY_CATEGORIES[normalizeCategory(p)] || "تمليك"; }
  let PROPS = DEFAULT_PROPERTIES.slice(), STUDENTS = [], REQUESTS = [], AD = EMPTY_AD;
  let loaded = false, isAdmin = false;
  const snaps = { properties: new Map(), students: new Map(), requests: new Map() };
  let queue = Promise.resolve();

  // تحسين دالة الهروب للوقاية الشاملة من ثغرات XSS
  function esc(v){
    if(v == null) return "";
    return String(v).replace(/[&<>"'`=\/]/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
      "`": "&#96;",
      "=": "&#61;",
      "/": "&#47;"
    }[c] || c));
  }

  function csvCell(v){
    let text = String(v == null ? "" : v);
    if(/^[\s]*[=+\-@\t\r]/.test(text)) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
  }

  // تعقيم وفحص المدخلات لمنع ثغرات XSS وحقن الأكواد والوسوم
  function sanitizeInput(str, maxLen){
    if(str == null) return "";
    let s = String(str).trim();
    // إزالة أي وسوم HTML نهائياً
    s = s.replace(/<[^>]*>?/gm, "");
    // إزالة بروتوكولات الاستدعاء البرمجية
    s = s.replace(/javascript\s*:/gi, "");
    s = s.replace(/vbscript\s*:/gi, "");
    s = s.replace(/on\w+\s*=/gi, "");
    if(maxLen && s.length > maxLen){
      s = s.slice(0, maxLen).trim();
    }
    return s;
  }

  function safeUrl(u){
    if(!u || typeof u !== "string") return "";
    const trimmed = u.trim();
    if(/^https:\/\//i.test(trimmed)) return trimmed;
    if(/^data:image\/(png|jpe?g|gif|webp);base64,/i.test(trimmed)) return trimmed;
    return "";
  }

  function safeImg(url){
    if(!url || typeof url !== "string") return PH;
    const trimmed = url.trim();
    if(/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(trimmed)) return trimmed;
    if(/^https:\/\//i.test(trimmed)) return trimmed;
    if(/^[a-zA-Z0-9_\-\.\/]+\.(png|jpe?g|webp|gif)$/i.test(trimmed) && !trimmed.includes("..")) return trimmed;
    return PH;
  }

  // A signed-in Firebase user is not automatically an administrator. The
  // `admin` custom claim is assigned only by a trusted Admin SDK process.
  async function refreshAdminState(user){
    if(!user){ isAdmin = false; return false; }
    try {
      let token = await user.getIdTokenResult();
      if(!(token.claims && token.claims.admin === true)){
        try { token = await user.getIdTokenResult(true); } catch(e){}
      }
      const email = (user.email || "").toLowerCase();
      const adminEmail = (CFG.ADMIN_EMAIL || "").toLowerCase();
      isAdmin = Boolean((token.claims && token.claims.admin === true) || (adminEmail && email === adminEmail && user.emailVerified === true));
    } catch(e) {
      console.warn("Unable to verify administrator authorization", e);
      isAdmin = false;
    }
    return isAdmin;
  }

  async function fetchAll(table){
    const snapshot = await db.ref(table).get();
    const val = snapshot.val() || {};
    created[table] = new Map();
    const rows = Object.keys(val).map(id => {
      if(!/^[a-zA-Z0-9_-]{1,128}$/.test(id) || !val[id] || typeof val[id] !== "object" || Array.isArray(val[id])) return null;
      const r = Object.assign({}, val[id]);
      r.id = id;
      if(table === "students"){
        const mo = {};
        if(r.months) Object.keys(r.months).forEach(k => { if(r.months[k] != null) mo[k] = r.months[k]; });
        r.months = mo;
      }
      created[table].set(id, r.createdAt || 0);
      if(table !== "requests"){
        delete r.createdAt;
      }
      return r;
    });
    const validRows = rows.filter(Boolean);
    validRows.sort((a, b) => (created[table].get(b.id) - created[table].get(a.id)) || String(a.id).localeCompare(String(b.id)));
    return validRows;

  }

  function setSnap(table, list){
    snaps[table] = new Map(list.map(i => [i.id, JSON.stringify(i)]));
  }

  // قواعد Firebase المنشورة قد تكون أقدم من الريبو: تقبل family/hotel/student فقط
  // ولا تعرف description/gallery/whatsapp. عند الرفض نعيد الحفظ بصيغة قديمة مكافئة
  // تحمل علامة القسم في الشارة، فيظهر العقار في قسمه الصحيح رغم القواعد القديمة.
  function legacyPropertyData(data){
    const keep = ["title","price","status","location","area","rooms","baths","badge","image","video","createdAt"];
    const out = {};
    keep.forEach(k => { if(data[k] !== undefined) out[k] = data[k]; });
    const cat = normalizeCategory(data);
    out.category = cat === "furnished" ? "student" : "family";
    const text = [data.title, data.badge, data.location].filter(Boolean).join(" ");
    const badge = String(out.badge || "");
    const mark = (word) => { out.badge = (badge ? badge + " - " : "") + word; };
    if(cat === "rent" && !(/إيجار|ايجار/.test(text) && !/للبيع|تمليك/.test(text))) mark("للإيجار");
    else if(cat === "shops" && !/محل|محلات|تجاري/.test(text)) mark("محل");
    else if(cat === "ownership" && /محل|محلات|تجاري|مفروش|فرش|طالب|طلاب|فندقي|إيجار|ايجار/.test(text) && !/تمليك/.test(badge)) mark("تمليك");
    return out;
  }

  // الحفظ المباشر أولاً بمهلة محددة: اتصال SDK قد يعلّق ويترك زر الحفظ بلا نتيجة
  async function writeTableUpdates(table, rows){
    const base = (FB.databaseURL || "").replace(/\/$/, "");
    const user = auth && auth.currentUser;
    const isDenied = (e) => e && (e.status === 401 || e.status === 403 || /PERMISSION_DENIED|permission/i.test(e.message || ""));
    if(base && user){
      const restWrite = async (force) => {
        const tok = await user.getIdToken(force);
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 15000);
        try {
          const r = await firebaseRestFetch(base + "/" + table + ".json?auth=" + encodeURIComponent(tok), {
            method: "PATCH", headers: { "Content-Type": "application/json" },
            body: JSON.stringify(rows), signal: ctrl.signal
          });
          if(!r.ok){
            let detail = "";
            try {
              const body = await r.json();
              detail = (body && (body.error || body.message)) ? (": " + (body.error || body.message)) : "";
            } catch(_){}
            const err = new Error("rest " + r.status + detail);
            err.status = r.status;
            throw err;
          }
        } finally { clearTimeout(timer); }
      };
      try { await restWrite(false); return; }
      catch(e){
        if(isDenied(e)){
          try { await restWrite(true); return; }
          catch(e2){ if(isDenied(e2)) throw e2; console.warn("REST write failed, SDK fallback", e2); }
        } else {
          console.warn("REST write failed, SDK fallback", e);
        }
      }
    }
    if(!db) throw new Error("database-unavailable");
    const updates = {};
    Object.keys(rows).forEach(id => { updates[table + "/" + id] = rows[id]; });
    await Promise.race([
      db.ref().update(updates),
      new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 20000))
    ]);
  }

  // قراءة سجل واحد من القاعدة للتأكد أن الحفظ/الحذف تم فعلاً قبل إعلان النجاح
  async function readDbRecord(table, id){
    const base = (FB.databaseURL || "").replace(/\/$/, "");
    if(!base) return undefined;
    const user = auth && auth.currentUser;
    const tok = user ? await user.getIdToken().catch(() => "") : "";
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    try {
      const r = await firebaseRestFetch(base + "/" + table + "/" + encodeURIComponent(id) + ".json" + (tok ? "?auth=" + encodeURIComponent(tok) : ""), { signal: ctrl.signal });
      if(!r.ok) throw new Error("rest " + r.status);
      return await r.json();
    } finally { clearTimeout(timer); }
  }

  // حذف شقة نهائياً: علامة حذف في القاعدة تمنع رجوعها من قائمة الكود بعد الريفريش
  async function deletePropertyForever(id){
    await queue.catch(() => {});
    const tombstone = {
      title: "محذوف", category: "family", price: "", status: "sold",
      location: "", area: "", rooms: "", baths: "", badge: "__deleted__",
      image: "", video: "", createdAt: Date.now()
    };
    await writeTableUpdates("properties", { [id]: tombstone });
    const saved = await readDbRecord("properties", id);
    if(!saved || saved.badge !== "__deleted__") throw new Error("delete-not-confirmed");
    snaps.properties.delete(id);
    created.properties.delete(id);
    PROPS = PROPS.filter(p => p.id !== id);
  }

  // يقارن القائمة الحالية بآخر نسخة محفوظة ويرسل الفروقات فقط (إضافة/تعديل/حذف)
  function syncTable(table, list){
    if(!isAdmin) return Promise.reject(new Error("admin-required"));
    const snap = snaps[table], keep = new Set(), up = [], del = [];
    list.forEach(it => {
      keep.add(it.id);
      if(snap.get(it.id) !== JSON.stringify(it)) up.push(it);
    });
    snap.forEach((_, id) => { if(!keep.has(id)) del.push(id); });
    if(!up.length && !del.length) return Promise.resolve();
    if(!db) return Promise.reject(new Error("database-unavailable"));
    const stamps = created[table];
    up.forEach(it => { const curTs = stamps.get(it.id); if(!(curTs > 0)) stamps.set(it.id, Date.now()); });
    const run = queue.then(async () => {
      const rows = {};
      up.forEach(it => {
        const { id, ...data } = it;
        rows[id] = JSON.parse(JSON.stringify({ ...data, createdAt: stamps.get(id) }));
      });
      del.forEach(id => { rows[id] = null; });
      try {
        await writeTableUpdates(table, rows);
      } catch(err) {
        const denied = err && (err.status === 401 || err.status === 403 || /PERMISSION_DENIED|permission/i.test(err.message || ""));
        if(table !== "properties" || !denied) throw err;
        // القواعد المنشورة أقدم من أقسام العقارات الجديدة: احفظ بالصيغة القديمة المكافئة
        const legacyRows = {};
        Object.keys(rows).forEach(id => {
          legacyRows[id] = rows[id] === null ? null : legacyPropertyData(rows[id]);
        });
        await writeTableUpdates(table, legacyRows);
      }
      // لا نحدّث النسخة المحفوظة إلا بعد نجاح الحفظ فعلياً، عشان أي فشل يتعاد في الحفظ اللي بعده
      up.forEach(it => snap.set(it.id, JSON.stringify(it)));
      del.forEach(id => { snap.delete(id); stamps.delete(id); });
    });
    queue = run.catch(err => {
      console.error("syncTable error:", err);
      const msg = err ? (err.message || String(err)) : "";
      if(msg.includes("exceeds maximum") || msg.includes("too large") || msg.includes("maximum allowed size")){
        showToast("⚠️ فشل الحفظ: مساحة البيانات كبيرة على قاعدة البيانات (تأكد من عدم رفع ملف فيديو كبير مباشرة)");
      } else {
        showToast("⚠️ فشل الحفظ في قاعدة البيانات: " + msg);
      }
    });
    return run;
  }

  function getProps(){ return PROPS.map(p => ({...p, category: normalizeCategory(p)})); }
  function saveProps(p){ PROPS = p; return syncTable("properties", p); }
  function getAd(){ return AD || EMPTY_AD; }
  function saveAd(a){
    if(!isAdmin) return Promise.reject(new Error("admin-required"));
    AD = a;
    try { localStorage.setItem("kayan_ad_banner", JSON.stringify(a)); } catch(e){}
    renderPublicAd();
    if(isAdmin) loadAdminAd();
    if(!db) return Promise.reject(new Error("database-unavailable"));
    const run = queue.then(async () => {
      await Promise.race([
        db.ref("settings/ad_banner").set({ value: JSON.parse(JSON.stringify(a)) }),
        new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 15000))
      ]);
    });
    queue = run.catch(() => {});
    return run;
  }

  async function loadPublic(){
    if(!db) return;
    try {
      const restProps = (async () => {
        try {
          const r = await firebaseRestFetch(FB.databaseURL.replace(/\/$/, "") + "/properties.json", { cache: "no-store" });
          if(!r.ok) throw new Error("rest " + r.status);
          const val = await r.json() || {};
          created.properties = new Map();
          return Object.keys(val).filter(id => /^[a-zA-Z0-9_-]{1,128}$/.test(id) && val[id] && typeof val[id] === "object" && !Array.isArray(val[id]))
            .map(id => {
              const row = Object.assign({}, val[id]);
              row.id = id;
              const ts = Number(row.createdAt);
              if(ts > 0) created.properties.set(id, ts);
              delete row.createdAt;
              return row;
            })
            .sort((a, b) => ((created.properties.get(b.id) || 0) - (created.properties.get(a.id) || 0)) || String(a.id).localeCompare(String(b.id)));
        } catch(e){ return fetchAll("properties"); }
      })();
      const [props, ad] = await Promise.all([
        restProps,
        db.ref("settings/ad_banner").get().catch(() => ({ val: () => null }))
      ]);
      // علامات الحذف: شقة محذوفة من الأدمن تترك سجلاً بشارة __deleted__ في القاعدة،
      // وإلا رجعت بعد الريفريش لأن أغلب الشقق مكتوبة أصلاً في الكود وتُدمج عند كل تحميل
      const dbProps = props || [];
      const deletedIds = new Set(dbProps.filter(p => p.badge === "__deleted__").map(p => p.id));
      const visibleProps = dbProps.filter(p => p.badge !== "__deleted__");
      const existingIds = new Set(visibleProps.map(p => p.id));
      const missingDefaults = DEFAULT_PROPERTIES.filter(dp => !existingIds.has(dp.id) && !deletedIds.has(dp.id));
      // عرض الوحدات المضافة أو المعدلة من لوحة التحكم في المقدمة حتى لا تختفي خلف "عرض المزيد"
      PROPS = [...visibleProps, ...missingDefaults];
      setSnap("properties", PROPS);
      const adVal = ad.val();
      if(adVal){
        AD = (adVal.value && typeof adVal.value === "object") ? adVal.value : (adVal.text !== undefined ? adVal : EMPTY_AD);
      } else {
        const localAd = localStorage.getItem("kayan_ad_banner");
        AD = localAd ? JSON.parse(localAd) : EMPTY_AD;
      }
    } catch(e){
      console.error("loadPublic error:", e);
      const localAd = localStorage.getItem("kayan_ad_banner");
      if(localAd) try { AD = JSON.parse(localAd); } catch(_){}
    }
    loaded = true;
    renderPublicAd();
    renderPublicProperties();
  }

  async function loadStudents(){
    if(!db) return;
    try {
      const user = auth && auth.currentUser;
      if(!user) throw new Error("no-auth");
      const tok = await user.getIdToken(true);
      const r = await firebaseRestFetch(FB.databaseURL.replace(/\/$/, "") + "/students.json?auth=" + encodeURIComponent(tok));
      if(!r.ok) throw new Error("rest " + r.status);
      const val = await r.json() || {};
      STUDENTS = Object.keys(val).filter(id => val[id] && typeof val[id] === "object" && !Array.isArray(val[id]))
        .map(id => { const row = Object.assign({}, val[id]); row.id = id; delete row.createdAt;
          const mo = {}; if(row.months) Object.keys(row.months).forEach(k => { if(row.months[k] != null) mo[k] = row.months[k]; }); row.months = mo; return row; });
    } catch(e){
      console.warn("students REST load failed, SDK fallback", e);
      STUDENTS = await fetchAll("students");
    }
    setSnap("students", STUDENTS);
  }

  async function reloadAll(){
    await loadPublic();
    if(isAdmin){
      try { await loadStudents(); } catch(e){ console.error(e); }
      renderAdminTable(); renderStudentsTable(); loadAdminAd();
    }
  }

  function showToast(msg){
    const t = document.getElementById("toast");
    if(!t) return;
    t.innerText = msg;
    t.style.display = "block";
    setTimeout(() => { t.style.display = "none"; }, 3000);
  }

  // 1. Render Public Announcement Bar (شريط الإعلانات العام في أعلى الموقع)
  function renderPublicAd(){
    const ad = getAd();
    const adBar = document.getElementById("ad-announcement-bar");
    if(!adBar) return;
    const isEnabled = ad && (ad.enabled === true || ad.enabled === "true") && ad.text && ad.text.trim() !== "";
    if(isEnabled){
      adBar.style.display = "flex";
      const txtEl = document.getElementById("ad-text-content");
      if(txtEl) txtEl.innerText = ad.text.trim();

      const pillEl = document.getElementById("ad-pill");
      if(pillEl){
        const tag = (ad.tag || "").trim();
        if(tag){
          pillEl.innerText = tag;
          pillEl.style.display = "inline-block";
        } else {
          pillEl.style.display = "none";
        }
      }

      const btnEl = document.getElementById("ad-action-btn");
      if(btnEl){
        const btnTxt = (ad.btnText || "").trim();
        btnEl.innerText = btnTxt || "احجز الآن";
        btnEl.style.display = "inline-flex";
      }
    } else {
      adBar.style.display = "none";
    }
  }

  // 2. Render Public Properties
  let publicFilter = "all", publicLocation = "", publicLimit = 24;
  function updateFilterTabs(){
    const props = getProps();
    document.querySelectorAll(".tab-btn").forEach(btn => {
      const f = btn.getAttribute("data-filter");
      const count = f === "all" ? props.length : props.filter(x => x.category === f).length;
      btn.hidden = false; // الأقسام الأربعة ظاهرة دائماً حتى قبل وصول وحداتها
      btn.title = count ? `${count} وحدة` : "لا توجد وحدات بعد";
      btn.classList.toggle("active", f === publicFilter);
      btn.setAttribute("aria-pressed", f === publicFilter ? "true" : "false");
    });
    if(publicFilter !== "all" && !props.some(x => x.category === publicFilter)){
      // Keep an explicitly searched empty category visible as an honest empty state;
      // only its tab is hidden until inventory exists.
    }
  }
  function applyPublicFilter(filter, location){
    publicFilter = filter || "all";
    publicLocation = (location || "").trim();
    publicLimit = 24;
    updateFilterTabs();
    renderPublicProperties();
  }
  function renderPublicProperties(filter){
    if(filter && filter !== publicFilter) publicLimit = 24;
    publicFilter = filter || publicFilter;
    updateFilterTabs();
    const props = getProps();
    const filtered = props.filter(p =>
      (publicFilter === "all" || p.category === publicFilter) &&
      (!publicLocation || String(p.location || "").includes(publicLocation) || String(p.title || "").includes(publicLocation))
    );
    const grid = document.getElementById("properties-grid");
    if(!grid) return;
    // الوحدات الافتراضية تظهر فوراً، وتتحدث من قاعدة البيانات أول ما توصل
    grid.innerHTML = "";

    if(filtered.length === 0){
      grid.innerHTML = `
        <div class="empty-state-box">
          <h3 style="color:#fff; font-size:1.4rem; margin-bottom:8px;">لا توجد وحدات معروضة حالياً</h3>
          <p style="color:var(--text-muted); font-size:0.95rem; margin-bottom:16px;">يرجى التواصل معنا للاستفسار عن أحدث الوحدات المتاحة ومواعيد التسليم.</p>
          <button type="button" class="btn-outline" id="clear-property-filter">عرض كل الوحدات</button>
          <a href="#contact" class="btn-primary" style="display:inline-flex; text-decoration:none;">تواصل مع فريق المبيعات</a>
        </div>
      `;
      document.getElementById("clear-property-filter")?.addEventListener("click", () => {
        const cat = document.getElementById("hero-search-cat"); if(cat) cat.value = "all";
        const loc = document.getElementById("hero-search-location"); if(loc) loc.value = "";
        applyPublicFilter("all", "");
      });
      return;
    }

    const shown = filtered.slice(0, publicLimit);
    shown.forEach(p => {
      const isSold = p.status === "sold";
      const isReserved = p.status === "reserved";

      const card = document.createElement("div");
      card.className = "property-card" + (isSold ? " sold-card" : "");
      card.dataset.openProp = p.id || "";
      card.style.cursor = "pointer";
      card.title = "افتح الشقة";

      card.innerHTML = `
        <div class="card-img-wrap">
          ${(() => { const vs = p.video ? parseVideoSource(p.video.trim()) : null;
            const imgSrc = safeImg(p.image);
            const hasImg = imgSrc && imgSrc !== PH;
            return (vs && vs.type === "html5" && vs.src)
              ? (() => {
                  const previewUrl = (!hasImg && /^https:\/\//i.test(vs.src) && !vs.src.includes("#")) ? (vs.src + "#t=0.5") : vs.src;
                  return `<video src="${esc(previewUrl)}"${hasImg ? ` poster="${esc(imgSrc)}" preload="none"` : ` preload="metadata" muted`} playsinline title="اضغط لتشغيل فيديو الشقة" style="width:100%;height:100%;min-height:210px;object-fit:cover;display:block;background:#000;"></video>`;
                })()
              : (p.video && !hasImg)
                ? `<button type="button" data-video-prop-id="${esc(p.id)}" title="مشاهدة فيديو الشقة" style="width:100%;height:100%;min-height:210px;border:0;cursor:pointer;background:linear-gradient(135deg,#0d172a,#1e293b);color:var(--gold);font-family:inherit;font-size:1rem;font-weight:700;">🎥<br>شاهد فيديو الشقة</button>`
                : `<img src="${esc(imgSrc)}" alt="${esc(p.title)}" loading="lazy" decoding="async">`;
          })()}
          ${isSold ? '<div class="sold-ribbon">تم البيع</div>' : ''}
          <div class="card-badge ${isSold ? 'sold' : (isReserved ? 'reserved' : '')}">
            ${isSold ? 'تم البيع / Sold Out' : (isReserved ? 'محجوز مؤقتاً' : esc(p.badge || 'متاح للحجز'))}
          </div>
          <div class="card-img-bottom">
            ${p.video ? `<button type="button" class="video-play-badge" data-video-prop-id="${esc(p.id)}" title="مشاهدة فيديو الشقة">🎥 فيديو الشقة</button>` : '<span></span>'}
            <div class="card-price">${esc(p.price || "السعر عند التواصل")}</div>
          </div>
        </div>
        <div class="card-body">
          <h3>${esc(p.title)}</h3>
          <div class="card-location">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="3"/></svg>
            <span>${esc(p.location)}</span>
          </div>
          <div class="card-features">
            <div class="card-feature-item">
              <svg viewBox="0 0 24 24" fill="none" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>
              <span>${esc(p.area)}</span>
            </div>
            <div class="card-feature-item">
              <svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10H2M2 17h20M6 8v9"/></svg>
              <span>${esc(p.rooms)}</span>
            </div>
            <div class="card-feature-item">
              <svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M2 12h20M7 12V7a5 5 0 0 1 10 0v5"/></svg>
              <span>${esc(p.baths)}</span>
            </div>
          </div>
          <div class="card-foot">
            ${isSold ? 
              '<span class="btn-sold">تم البيع بالكامل</span>' : 
              `<button type="button" class="btn-primary" data-open-prop-btn="${esc(p.id || "")}" style="flex:1; justify-content:center; display:inline-flex; align-items:center; gap:6px; cursor:pointer; font-family:inherit;"><span>${p.video ? 'افتح الشقة والفيديو' : 'افتح الشقة'}</span></button>`
            }
            ${isSold ? '' : `<button type="button" class="btn-outline" data-book-property="${esc(p.id || "")}">طلب معاينة</button>`}
          </div>
        </div>
      `;
      grid.appendChild(card);
    });
    if(filtered.length > shown.length){
      const m = document.createElement("div");
      m.style.cssText = "grid-column:1/-1;text-align:center";
      m.innerHTML = `<button type="button" class="btn-outline">عرض المزيد (${filtered.length - shown.length})</button>`;
      m.firstChild.onclick = () => { publicLimit += 24; renderPublicProperties(); };
      grid.appendChild(m);
    }
  }

  // Filter Buttons on Public Site
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => applyPublicFilter(btn.getAttribute("data-filter"), publicLocation));
  });
  document.getElementById("hero-search-btn")?.addEventListener("click", () => {
    applyPublicFilter(
      document.getElementById("hero-search-cat")?.value || "all",
      document.getElementById("hero-search-location")?.value || ""
    );
    document.getElementById("properties")?.scrollIntoView({behavior:"smooth"});
  });
  document.querySelectorAll("[data-category-link]").forEach(link => {
    link.addEventListener("click", () => applyPublicFilter(link.getAttribute("data-category-link"), ""));
  });
  document.getElementById("properties-grid")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-book-property]");
    if(!btn) return;
    e.preventDefault();
    e.stopPropagation();
    const propId = btn.getAttribute("data-book-property") || "";
    const bookedProp = getProps().find(x => x.id === propId) || getProps().find(x => (x.title || "") === propId);
    if(bookedProp) setBookingTab(bookedProp.category === "ownership" ? "own" : "rent");
    const apartment = document.getElementById("booking-apartment");
    if(apartment) apartment.value = bookedProp ? (bookedProp.title || "") : propId;
    const form = document.getElementById("booking-request-form");
    (form || document.getElementById("contact"))?.scrollIntoView({behavior:"smooth", block:"center"});
    setTimeout(() => document.getElementById("booking-name")?.focus({preventScroll:true}), 600);
  });

  // 3. Render Admin Properties Table
  function renderAdminTable(){
    const props = getProps();
    const tbody = document.getElementById("admin-props-tbody");
    if(!tbody) return;
    tbody.innerHTML = "";

    let total = props.length;
    let avail = 0;
    let res = 0;
    let sold = 0;
    let ownershipVal = 0;
    let rentVal = 0;
    let soldVal = 0;

    if(props.length === 0){
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:32px; color:var(--text-muted);">لا توجد أي شقق مسجلة حالياً. اضغط على زر "إضافة شقة جديدة" بالأعلى لإضافة شققك الحقيقية.</td></tr>`;
    }

    props.forEach(p => {
      if(p.status === "available") avail++;
      else if(p.status === "reserved") res++;
      else if(p.status === "sold") sold++;

      const num = parseInt((String(p.price || "").replace(/,/g, "").match(/\d+/) || ["0"])[0], 10) || 0;
      // التمليك سعر بيع إجمالي، والإيجار/المفروش/المحلات قيمة إيجارية؛ ما يتجمعوش في رقم واحد.
      if(p.category === "ownership") ownershipVal += num;
      else rentVal += num;
      if(p.status === "sold" || p.status === "reserved") soldVal += num;

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><img src="${esc(safeImg(p.image))}" class="property-thumb" alt="${esc(p.title)}" loading="lazy" decoding="async"></td>
        <td>
          <strong style="color:#fff; display:block;">${esc(p.title)}</strong>
          <div style="display:flex; align-items:center; gap:6px; margin-top:2px; flex-wrap:wrap;">
            <span style="font-size:0.78rem; color:var(--gold);">${esc(p.badge || "")}</span>
            ${p.video ? `<button type="button" class="btn-video-admin-badge" data-video-prop-id="${esc(p.id)}" title="تشغيل فيديو الشقة" style="background:rgba(212,175,55,0.15); border:1px solid rgba(212,175,55,0.4); color:var(--gold); font-size:0.72rem; padding:1px 6px; border-radius:4px; cursor:pointer; font-family:inherit;">🎥 فيديو</button>` : ''}
          </div>
        </td>
        <td>
          <span style="color:var(--text-muted); font-size:0.85rem;">
            ${esc(categoryLabel(p))}
          </span>
        </td>
        <td><strong style="color:var(--gold-light); font-size:0.95rem;">${esc(p.price)}</strong></td>
        <td><span style="font-size:0.85rem; color:#b7c7db;">${esc(p.location)}</span></td>
        <td><span style="font-size:0.85rem;">${esc(p.area)} • ${esc(p.rooms)}</span></td>
        <td>
          <select class="status-select" data-admin-action="change-property-status" data-property-id="${esc(p.id)}">
            <option value="available" ${p.status === 'available' ? 'selected' : ''}>🟢 متاح للحجز</option>
            <option value="reserved" ${p.status === 'reserved' ? 'selected' : ''}>🟡 محجوز مؤقتاً</option>
            <option value="sold" ${p.status === 'sold' ? 'selected' : ''}>🔴 تم البيع (Sold)</option>
          </select>
        </td>
        <td>
          <div class="action-group">
            <button class="btn-icon" type="button" data-admin-action="edit-property" data-property-id="${esc(p.id)}" title="تعديل تفاصيل الشقة">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="btn-icon delete" type="button" data-admin-action="delete-property" data-property-id="${esc(p.id)}" title="حذف الشقة نهائياً">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });

    document.getElementById("kpi-total-units").innerText = total;
    document.getElementById("kpi-avail-units").innerText = avail;
    document.getElementById("kpi-res-units").innerText = res;
    document.getElementById("kpi-sold-units").innerText = sold;

    const statsRentEl = document.getElementById("stats-rent-val");
    const statsOwnershipEl = document.getElementById("stats-ownership-val");
    if(statsRentEl) statsRentEl.innerText = rentVal.toLocaleString() + " ج.م";
    if(statsOwnershipEl) statsOwnershipEl.innerText = ownershipVal.toLocaleString() + " ج.م";
    document.getElementById("stats-sold-val").innerText = soldVal.toLocaleString() + " ج.م";
    const occ = total > 0 ? Math.round(((res + sold) / total) * 100) : 0;
    document.getElementById("stats-occupancy").innerText = occ + "%";
  }

  // Admin: Change Status directly
  window.adminChangeStatus = async function(id, newStatus){
    const before = PROPS;
    const props = PROPS.map(p => ({...p}));
    const item = props.find(p => p.id === id);
    if(item){
      item.status = newStatus;
      if(newStatus === "sold") item.badge = "تم البيع";
      else if(newStatus === "available") item.badge = "متاح للحجز الفوري";
      else if(newStatus === "reserved") item.badge = "محجوز مؤقتاً";
      try {
        await saveProps(props);
      } catch(err){
        console.error("status save error:", err);
        PROPS = before;
        renderAdminTable();
        renderPublicProperties();
        showToast("⚠️ حالة الشقة ما اتحفظتش. جرّب تاني.");
        return;
      }
      renderAdminTable();
      renderPublicProperties();
      showToast("تم تحديث حالة الشقة فوراً في الموقع!");
    }
  };

  // Admin: Delete Unit (مؤمن بكلمة سر لوحة التحكم في فايربيس)
  window.adminDeleteProp = function(id){
    const prop = getProps().find(p => p.id === id);
    const title = prop && prop.title ? `الشقة "${prop.title}"` : "هذه الشقة";
    requestDeleteWithPassword(`هل أنت متأكد من رغبتك في حذف ${title} نهائياً؟`, async () => {
      try {
        await deletePropertyForever(id);
      } catch(err){
        console.error("property delete error:", err);
        showToast("⚠️ الشقة لسه ما اتحذفتش. جرّب تاني، ولو فضلت كده ابعت صورة للرسالة دي.");
        return;
      }
      if(prop && prop.video) deleteRtdbVideo(prop.video);
      renderAdminTable();
      renderPublicProperties();
      showToast("تم حذف الشقة نهائياً بعد التحقق من كلمة السر!");
    });
  };

  // Admin: Clear All Units (Start from Scratch)
  document.getElementById("btn-clear-all-units")?.addEventListener("click", () => {
    requestDeleteWithPassword("تحذير أمني شديد: هل أنت متأكد من رغبتك في مسح كافة الشقق المسجلة من الصفر؟", async () => {
      try {
        const ids = PROPS.map(p => p.id);
        for(const pid of ids) await deletePropertyForever(pid);
      } catch(err){
        console.error("clear properties error:", err);
        renderAdminTable();
        renderPublicProperties();
        showToast("⚠️ المسح ما كملش. جرّب تاني.");
        return;
      }
      renderAdminTable();
      renderPublicProperties();
      showToast("تم مسح كافة الوحدات نهائياً بعد التحقق من كلمة السر!");
    });
  });


  // Admin: Edit Modal
  window.adminEditProp = function(id){
    const props = getProps();
    const item = props.find(p => p.id === id);
    if(!item) return;

    document.getElementById("admin-modal-title").innerText = "تعديل بيانات الشقة";
    document.getElementById("form-prop-id").value = item.id;
    document.getElementById("form-prop-title").value = item.title;
    document.getElementById("form-prop-category").value = normalizeCategory(item);
    document.getElementById("form-prop-price").value = item.price;
    document.getElementById("form-prop-status").value = item.status;
    document.getElementById("form-prop-location").value = item.location;
    document.getElementById("form-prop-area").value = item.area;
    document.getElementById("form-prop-rooms").value = item.rooms;
    document.getElementById("form-prop-baths").value = item.baths;
    document.getElementById("form-prop-badge").value = item.badge || "";
        resetVideoUploadState();
        setPropImage(item.image || "");
        setPropVideo(item.video || "");

    document.getElementById("admin-property-modal").classList.add("open");
  };
  // ===== رفع صورة الشقة من الجهاز (ضغط تلقائي ثم حفظ داخل قاعدة البيانات) =====
  function okImg(u){
    u = String(u || "").trim();
    return /^(https:\/\/|data:image\/(png|jpe?g|webp|gif);base64,)/i.test(u) ? u : "";
  }

  function setPropImage(v){
    v = v || "";
    document.getElementById("form-prop-image").value = v;
    const prev = document.getElementById("form-prop-image-preview");
    const ok = okImg(v);
    if(ok){ prev.src = ok; prev.style.display = "block"; }
    else { prev.removeAttribute("src"); prev.style.display = "none"; }
    document.getElementById("form-prop-image-url").value = (v && !/^data:/i.test(v)) ? v : "";
  }

  function compressImage(file){
    return new Promise((resolve, reject) => {
      if(!/^image\/(png|jpe?g|webp|gif)$/i.test(file.type)) return reject(new Error("نوع الملف غير مدعوم (استخدم JPG أو PNG أو WEBP)"));
      if(file.size > 20 * 1024 * 1024) return reject(new Error("حجم الصورة كبير جداً (الحد الأقصى 20 ميجا)"));
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        const MAX = 900;
        const k = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * k));
        const h = Math.max(1, Math.round(img.naturalHeight * k));
        const c = document.createElement("canvas");
        c.width = w; c.height = h;
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        let q = 0.8, out = c.toDataURL("image/jpeg", q);
        while(out.length > 250000 && q > 0.4){ q -= 0.1; out = c.toDataURL("image/jpeg", q); }
        if(out.length > 380000) return reject(new Error("الصورة معقدة جداً، جرّب صورة أصغر"));
        resolve(out);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("تعذر قراءة الصورة")); };
      img.src = url;
    });
  }

  document.getElementById("form-prop-file").addEventListener("change", async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if(!f) return;
    showToast("جاري تجهيز الصورة...");
    try { setPropImage(await compressImage(f)); showToast("تم اختيار الصورة ✔"); }
    catch(err){ showToast("⚠️ " + (err && err.message ? err.message : "تعذر رفع الصورة")); }
  });
  document.getElementById("form-prop-image-url").addEventListener("input", (e) => {
    const v = e.target.value.trim();
    if(!v) return;
    document.getElementById("form-prop-image").value = v;
    const prev = document.getElementById("form-prop-image-preview");
    const ok = okImg(v);
    if(ok){ prev.src = ok; prev.style.display = "block"; } else { prev.style.display = "none"; }
  });
  document.getElementById("form-prop-image-clear").addEventListener("click", () => setPropImage(""));

  // ===== إدارة وفحص وعرض فيديو الشقة =====

  const RTDB_VIDEO_PREFIX = "rtdb-video:";
  const RTDB_VIDEO_MAX_BYTES = 10 * 1024 * 1024;
  // Supabase Storage لفيديوهات الشقق (مفتاح publishable عام، الرفع محمي بسياسات الـ bucket)
  const SUPABASE_PROJECTS = [
    { url: "https://aukgffncivmphxfnocej.supabase.co", key: "sb_publishable_hN6I63wsMsckjbOmDnx6eQ_gZSQB-rO" },
    { url: "https://moerhnrfwknjmpycwqaz.supabase.co", key: "sb_publishable_9n4KoAdoOVfOmWiwbBns9A_GdolqyQV" }
  ];
  const SUPABASE_VIDEO_BUCKET = "kayan-videos";
  const SUPABASE_VIDEO_MAX_BYTES = 50 * 1024 * 1024;
  // Cloudinary للفيديوهات الأكبر (unsigned preset، بدون أي secret في المتصفح)
  const CLOUDINARY_CLOUD_NAME = "ucwp3lro";
  const CLOUDINARY_UPLOAD_PRESET = "kayan-videos";
  const CLOUDINARY_VIDEO_MAX_BYTES = 100 * 1024 * 1024;
  let videoUploadToken = 0;
  let videoUploadInProgress = false;
  let activeVideoPreviewObjectUrl = "";
  let firebaseStorageUnavailable = false;
  function revokeVideoPreviewObjectUrl(){
    if(activeVideoPreviewObjectUrl){
      try { URL.revokeObjectURL(activeVideoPreviewObjectUrl); } catch(_){}
      activeVideoPreviewObjectUrl = "";
    }
  }
  function resetVideoUploadState(){
    videoUploadToken++;
    videoUploadInProgress = false;
    revokeVideoPreviewObjectUrl();
    const fileIn = document.getElementById("form-prop-video-file");
    if(fileIn) fileIn.value = "";
    const msgEl = document.getElementById("form-prop-video-msg");
    if(msgEl){ msgEl.innerHTML = ""; msgEl.style.display = "none"; }
  }
  function normalizeVideoFileInfo(file){
    const sig = ((file && file.type) || "") + " " + ((file && file.name) || "");
    if(/webm/i.test(sig)) return { ext: "webm", mime: "video/webm" };
    if(/quicktime|\.mov\b/i.test(sig)) return { ext: "mov", mime: "video/quicktime" };
    return { ext: "mp4", mime: "video/mp4" };
  }
  function extractHttpError(text){
    if(!text) return "";
    try {
      const data = JSON.parse(text);
      const msg = (data && data.error && (typeof data.error === "string" ? data.error : data.error.message))
        || (data && (data.message || data.msg));
      return msg ? String(msg).slice(0, 140) : "";
    } catch(_){
      return String(text).replace(/\s+/g, " ").trim().slice(0, 100);
    }
  }
  function uploadVideoToCloudinary(file, onProgress){
    return new Promise((resolve, reject) => {
      if(!isAdmin) return reject(new Error("admin-required"));
      if(file.size > CLOUDINARY_VIDEO_MAX_BYTES) return reject(new Error("video-too-large"));
      const form = new FormData();
      form.append("file", file);
      form.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "https://api.cloudinary.com/v1_1/" + CLOUDINARY_CLOUD_NAME + "/video/upload");
      xhr.upload.onprogress = (ev) => {
        if(onProgress && ev.lengthComputable) onProgress(Math.round(ev.loaded / ev.total * 100));
      };
      xhr.onload = () => {
        let data = null;
        try { data = JSON.parse(xhr.responseText || "{}"); } catch(e){}
        if(xhr.status >= 200 && xhr.status < 300 && data && data.secure_url){
          resolve(data.secure_url);
        } else {
          const detail = extractHttpError(xhr.responseText);
          reject(new Error("cloudinary-upload-" + xhr.status + (detail ? ": " + detail : "")));
        }
      };
      xhr.onerror = () => reject(new Error("cloudinary-upload-network"));
      xhr.timeout = 10 * 60 * 1000;
      xhr.ontimeout = () => reject(new Error("cloudinary-upload-timeout"));
      xhr.send(form);
    });
  }
  function uploadVideoToSupabaseProject(project, file, onProgress){
    return new Promise((resolve, reject) => {
      if(!isAdmin) return reject(new Error("admin-required"));
      if(file.size > SUPABASE_VIDEO_MAX_BYTES) return reject(new Error("video-too-large"));
      const info = normalizeVideoFileInfo(file);
      const path = "apartments/" + Date.now() + "_" + Math.random().toString(36).slice(2, 10) + "." + info.ext;
      const xhr = new XMLHttpRequest();
      xhr.open("POST", project.url + "/storage/v1/object/" + SUPABASE_VIDEO_BUCKET + "/" + path);
      xhr.setRequestHeader("apikey", project.key);
      // Supabase publishable keys (sb_publishable_...) are NOT JWTs and must NOT be sent as Bearer tokens
      if(!/^sb_/i.test(project.key)){
        xhr.setRequestHeader("Authorization", "Bearer " + project.key);
      }
      xhr.setRequestHeader("Content-Type", info.mime);
      xhr.setRequestHeader("x-upsert", "false");
      xhr.upload.onprogress = (ev) => {
        if(onProgress && ev.lengthComputable) onProgress(Math.round(ev.loaded / ev.total * 100));
      };
      xhr.onload = () => {
        if(xhr.status >= 200 && xhr.status < 300){
          resolve(project.url + "/storage/v1/object/public/" + SUPABASE_VIDEO_BUCKET + "/" + path);
        } else {
          const detail = extractHttpError(xhr.responseText);
          reject(new Error("supabase-upload-" + xhr.status + (detail ? ": " + detail : "")));
        }
      };
      xhr.onerror = () => reject(new Error("supabase-upload-network"));
      xhr.timeout = 10 * 60 * 1000;
      xhr.ontimeout = () => reject(new Error("supabase-upload-timeout"));
      xhr.send(file);
    });
  }
  async function uploadVideoToSupabase(file, onProgress, errs){
    let lastErr;
    for(let i = 0; i < SUPABASE_PROJECTS.length; i++){
      const project = SUPABASE_PROJECTS[i];
      try { return await uploadVideoToSupabaseProject(project, file, onProgress); }
      catch(err){
        lastErr = err;
        if(errs) errs.push("Supabase-" + (i + 1) + ": " + (err && err.message ? err.message : "failed"));
        console.warn("Supabase project upload failed, trying next:", project.url, err);
      }
    }
    throw lastErr || new Error("supabase-upload-failed");
  }
  const rtdbVideoUrlCache = new Map();
  function rtdbVideoId(v){
    v = String(v || "").trim();
    if(!v.startsWith(RTDB_VIDEO_PREFIX)) return "";
    const id = v.slice(RTDB_VIDEO_PREFIX.length);
    return /^[a-zA-Z0-9_-]{8,80}$/.test(id) ? id : "";
  }
  function bytesToBase64(bytes){
    let bin = "";
    const step = 0x8000;
    for(let i = 0; i < bytes.length; i += step){
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + step));
    }
    return btoa(bin);
  }
  async function rtdbRestPut(path, data, method){
    const base = (FB.databaseURL || "").replace(/\/$/, "");
    const user = auth && auth.currentUser;
    if(!base || !user) return false;
    const tok = await user.getIdToken(false).catch(() => "");
    if(!tok) return false;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const r = await firebaseRestFetch(base + "/" + path + ".json?auth=" + encodeURIComponent(tok), {
        method: method || "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: ctrl.signal
      });
      if(!r.ok){
        const detail = extractHttpError(await r.text().catch(() => ""));
        const err = new Error("rtdb-rest-" + r.status + (detail ? ": " + detail : ""));
        err.status = r.status;
        throw err;
      }
      return true;
    } finally { clearTimeout(timer); }
  }
  async function uploadVideoToRtdb(file, onProgress, token){
    if(!db || !isAdmin) throw new Error("admin-required");
    if(file.size > RTDB_VIDEO_MAX_BYTES) throw new Error("video-too-large");
    const info = normalizeVideoFileInfo(file);
    const id = "vid_" + Date.now() + "_" + Math.random().toString(36).slice(2, 10);
    const buf = new Uint8Array(await file.arrayBuffer());
    const chunkBytes = 180 * 1024;
    const chunkCount = Math.ceil(buf.length / chunkBytes);
    const base = "property_videos/" + id;
    try {
      for(let i = 0; i < chunkCount; i++){
        if(token != null && token !== videoUploadToken) throw new Error("upload-cancelled");
        const b64 = bytesToBase64(buf.subarray(i * chunkBytes, (i + 1) * chunkBytes));
        const chunkPath = base + "/chunks/" + i;
        let wrote = false;
        try { wrote = await rtdbRestPut(chunkPath, b64, "PUT"); }
        catch(e){
          if(e && (e.status === 401 || e.status === 403)) throw e;
          console.warn("RTDB chunk REST failed, SDK fallback:", e);
        }
        if(!wrote){
          await Promise.race([
            db.ref(chunkPath).set(b64),
            new Promise((_, rej) => setTimeout(() => rej(new Error("rtdb-chunk-timeout")), 15000))
          ]);
        }
        if(onProgress) onProgress(Math.round(((i + 1) / chunkCount) * 100));
      }
      if(token != null && token !== videoUploadToken) throw new Error("upload-cancelled");
      const meta = {
        mime: info.mime,
        size: file.size,
        chunkCount: chunkCount,
        createdAt: Date.now()
      };
      let wroteMeta = false;
      try { wroteMeta = await rtdbRestPut(base, meta, "PATCH"); }
      catch(e){
        if(e && (e.status === 401 || e.status === 403)) throw e;
        console.warn("RTDB meta REST failed, SDK fallback:", e);
      }
      if(!wroteMeta){
        await Promise.race([
          db.ref(base).update(meta),
          new Promise((_, rej) => setTimeout(() => rej(new Error("rtdb-meta-timeout")), 15000))
        ]);
      }
    } catch(err){
      try { await db.ref(base).remove(); } catch(e){}
      throw err;
    }
    return RTDB_VIDEO_PREFIX + id;
  }
  async function loadRtdbVideoUrl(v){
    const id = rtdbVideoId(v);
    if(!id || !db) throw new Error("video-not-found");
    if(rtdbVideoUrlCache.has(id)) return rtdbVideoUrlCache.get(id);
    const snap = await db.ref("property_videos/" + id).get();
    const data = snap.val();
    if(!data || !data.chunks || !data.chunkCount) throw new Error("video-not-found");
    const parts = [];
    for(let i = 0; i < data.chunkCount; i++){
      const b64 = data.chunks[i] || data.chunks[String(i)];
      if(!b64) throw new Error("video-incomplete");
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for(let j = 0; j < bin.length; j++) bytes[j] = bin.charCodeAt(j);
      parts.push(bytes);
    }
    const url = URL.createObjectURL(new Blob(parts, { type: data.mime || "video/mp4" }));
    rtdbVideoUrlCache.set(id, url);
    return url;
  }
  async function deleteRtdbVideo(v){
    const id = rtdbVideoId(v);
    if(!id || !db || !isAdmin) return;
    if(rtdbVideoUrlCache.has(id)){ URL.revokeObjectURL(rtdbVideoUrlCache.get(id)); rtdbVideoUrlCache.delete(id); }
    try { await db.ref("property_videos/" + id).remove(); } catch(e){ console.warn("video cleanup failed", e); }
  }

  function parseVideoSource(rawUrl){
    if(!rawUrl || typeof rawUrl !== "string") return { type: "html5", src: "" };
    const u = rawUrl.trim();
    if(rtdbVideoId(u)) return { type: "rtdb", src: u };
    // 1. YouTube (Watch, Share, Shorts, Embed)
    const ytMatch = u.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/|youtube\.com\/shorts\/)([^"&?\/\s]{11})/i);
    if(ytMatch && ytMatch[1]){
      return { type: "iframe", src: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?autoplay=1&rel=0` };
    }
    // 2. Google Drive (All link variations: /file/d/ID/..., open?id=ID, uc?id=ID)
    const driveMatch = u.match(/drive\.google\.com\/(?:file\/d\/([a-zA-Z0-9_-]+)|open\?id=([a-zA-Z0-9_-]+)|uc\?id=([a-zA-Z0-9_-]+))/i);
    const driveId = driveMatch ? (driveMatch[1] || driveMatch[2] || driveMatch[3]) : null;
    if(driveId){
      return { type: "iframe", src: `https://drive.google.com/file/d/${driveId}/preview` };
    }
    // 3. Vimeo
    const vimeoMatch = u.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^\/]*)\/videos\/|album\/(\d+)\/video\/|)(\d+)/i);
    if(vimeoMatch && vimeoMatch[3]){
      return { type: "iframe", src: `https://player.vimeo.com/video/${vimeoMatch[3]}?autoplay=1` };
    }
    // 4. Direct video URL: HTTPS or an inline video data URL only.
    if(/^https:\/\//i.test(u) || /^data:video\/(mp4|webm|ogg);base64,/i.test(u)) return { type: "html5", src: u };
    return { type: "html5", src: "" };
  }

  function setPropVideo(v, previewSrc){
    v = (v || "").trim();
    const hiddenIn = document.getElementById("form-prop-video");
    const urlIn = document.getElementById("form-prop-video-url");
    const clearBtn = document.getElementById("form-prop-video-clear");
    const wrap = document.getElementById("form-prop-video-preview-wrap");
    const vidPrev = document.getElementById("form-prop-video-preview");
    const ifrPrev = document.getElementById("form-prop-video-iframe");
    const msgEl = document.getElementById("form-prop-video-msg");

    if(hiddenIn) hiddenIn.value = v;
    if(urlIn && urlIn !== document.activeElement) {
      urlIn.value = (v && !/^data:/i.test(v) && !rtdbVideoId(v)) ? v : "";
    }

    if(v){
      if(clearBtn) clearBtn.style.display = "inline-flex";
      if(wrap) wrap.style.display = "block";
      const parsed = parseVideoSource(v);
      if(parsed.type === "iframe"){
        if(vidPrev){ vidPrev.pause(); vidPrev.removeAttribute("src"); vidPrev.style.display = "none"; }
        if(ifrPrev){ ifrPrev.src = parsed.src; ifrPrev.style.display = "block"; }
      } else {
        if(ifrPrev){ ifrPrev.removeAttribute("src"); ifrPrev.style.display = "none"; }
        if(vidPrev){
          vidPrev.style.display = "block";
          if(previewSrc){ vidPrev.src = previewSrc; }
          else if(parsed.type === "rtdb"){
            vidPrev.removeAttribute("src");
            loadRtdbVideoUrl(v).then(url => {
              if(hiddenIn && hiddenIn.value === v) vidPrev.src = url;
            }).catch(() => showToast("⚠️ تعذر تحميل معاينة الفيديو"));
          } else { vidPrev.src = parsed.src; }
        }
      }
    } else {
      if(clearBtn) clearBtn.style.display = "none";
      if(wrap) wrap.style.display = "none";
      if(vidPrev){ vidPrev.pause(); vidPrev.removeAttribute("src"); vidPrev.style.display = "none"; }
      if(ifrPrev){ ifrPrev.removeAttribute("src"); ifrPrev.style.display = "none"; }
      if(msgEl) msgEl.style.display = "none";
    }
  }

  // فحص توفر خدمة التخزين السحابي Firebase Storage بسرعة وبدون تجميد
  async function checkStorageBucketExists(bucket){
    try {
      const ctrl = new AbortController();
      const tid = setTimeout(() => ctrl.abort(), 1500);
      const res = await firebaseRestFetch("https://firebasestorage.googleapis.com/v0/b/" + bucket + "/o?maxResults=1", {
        method: "GET",
        signal: ctrl.signal
      });
      clearTimeout(tid);
      if(res.status === 404) return false;
      const data = await res.json().catch(() => null);
      if(data && data.error && (data.error.code === 404 || (data.error.message && data.error.message.includes("Not Found")))) {
        return false;
      }
      return res.ok;
    } catch(e) {
      return false;
    }
  }

  // دالة الرفع السحابي عبر Firebase Storage
  async function uploadFileToFirebaseStorage(file, onProgress){
    if(firebaseStorageUnavailable){
      throw new Error("storage-not-configured");
    }
    if(!window.firebase || !firebase.storage){
      throw new Error("storage-sdk-missing");
    }
    const bucketCandidates = [
      (CFG.FIREBASE && CFG.FIREBASE.storageBucket) || "kyan-b9581.firebasestorage.app",
      "kyan-b9581.appspot.com",
      "kyan-b9581.firebasestorage.app"
    ].filter((v, i, a) => a.indexOf(v) === i);

    let foundAny = false;
    for(const b of bucketCandidates){
      // فحص سريع: هل الباكت موجود أصلاً لتفادي التجميد؟
      const available = await checkStorageBucketExists(b);
      if(!available) continue;
      foundAny = true;

      try {
        const storage = firebase.app().storage("gs://" + b);
        storage.setMaxUploadRetryTime(8000);
        storage.setMaxOperationRetryTime(8000);
        const safeName = Date.now() + "_" + (file.name || "video.mp4").replace(/[^\w\.\-]/g, "_");
        const vRef = storage.ref("properties_videos/" + safeName);
        const task = vRef.put(file);

        const downloadUrl = await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => {
            try { task.cancel(); } catch(e){}
            reject(new Error("upload-timeout"));
          }, 45000);

          task.on("state_changed",
            (snap) => {
              const pct = snap.totalBytes ? Math.round((snap.bytesTransferred / snap.totalBytes) * 100) : 0;
              if(onProgress) onProgress(pct);
            },
            (err) => { clearTimeout(timeout); reject(err); },
            async () => {
              clearTimeout(timeout);
              try {
                const u = await vRef.getDownloadURL();
                resolve(u);
              } catch(e) {
                reject(e);
              }
            }
          );
        });

        if(downloadUrl) return downloadUrl;
      } catch(err){
        console.warn("Storage upload failed on bucket " + b + ":", err);
      }
    }
    if(!foundAny) firebaseStorageUnavailable = true;
    throw new Error("storage-not-configured");
  }

  // مستمعات رفع الفيديو في لوحة التحكم (دعم الرفع السحابي والمباشر من الجهاز)
  document.getElementById("form-prop-video-file")?.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if(!file) return;
    const okVideoType = /^video\/(mp4|webm|quicktime|x-m4v)$/i.test(file.type || "") || /\.(mp4|webm|mov|m4v)$/i.test(file.name || "");
    if(!okVideoType || file.size > CLOUDINARY_VIDEO_MAX_BYTES){
      showToast("⚠️ الفيديو لازم يكون MP4 أو WebM أو MOV وبحد أقصى 100 ميجا");
      return;
    }
    const msgEl = document.getElementById("form-prop-video-msg");
    const showMsg = (html) => {
      if(!msgEl) return;
      msgEl.innerHTML = html;
      msgEl.style.display = "block";
    };
    const setStatusLabel = (text, pct) => {
      const lbl = document.getElementById("prop-upload-label");
      const el = document.getElementById("prop-upload-pct");
      if(lbl && text) lbl.textContent = text;
      if(el && pct != null) el.textContent = pct + "%";
    };

    const token = ++videoUploadToken;
    videoUploadInProgress = true;
    const isStale = () => token !== videoUploadToken;
    const errors = [];
    const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
    const localPreviewUrl = URL.createObjectURL(file);
    revokeVideoPreviewObjectUrl();
    activeVideoPreviewObjectUrl = localPreviewUrl;

    showMsg(`
      <div style="color:var(--gold); display:flex; align-items:center; gap:8px;">
        <span style="display:inline-block; width:14px; height:14px; border:2px solid var(--gold); border-top-color:transparent; border-radius:50%; animation:spin 0.8s linear infinite;"></span>
        <span><span id="prop-upload-label">جارٍ رفع الفيديو (${sizeMB} ميجا)...</span> <b id="prop-upload-pct">0%</b></span>
      </div>
    `);

  function captureVideoThumbnail(src){
    return new Promise((resolve) => {
      let done = false;
      const finish = (val) => { if(!done){ done = true; clearTimeout(tid); try { v.pause(); v.removeAttribute("src"); v.load(); } catch(_){} resolve(val || ""); } };
      const v = document.createElement("video");
      v.muted = true;
      v.playsInline = true;
      v.preload = "auto";
      const tid = setTimeout(() => finish(""), 5000);
      v.onerror = () => finish("");
      v.onloadeddata = () => {
        try {
          const target = (v.duration && isFinite(v.duration) && v.duration > 0.8) ? Math.min(1.0, v.duration / 3) : 0.1;
          v.currentTime = target;
        } catch(_){ finish(""); }
      };
      v.onseeked = () => {
        try {
          if(!v.videoWidth || !v.videoHeight) return finish("");
          const MAX = 800;
          const k = Math.min(1, MAX / Math.max(v.videoWidth, v.videoHeight));
          const c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(v.videoWidth * k));
          c.height = Math.max(1, Math.round(v.videoHeight * k));
          const ctx = c.getContext("2d");
          ctx.drawImage(v, 0, 0, c.width, c.height);
          let q = 0.75, out = c.toDataURL("image/jpeg", q);
          while(out.length > 220000 && q > 0.35){ q -= 0.1; out = c.toDataURL("image/jpeg", q); }
          finish(out.length <= 360000 ? out : "");
        } catch(_){ finish(""); }
      };
      v.src = src;
    });
  }

    const finishSuccess = (url, msg) => {
      if(isStale()) return;
      videoUploadInProgress = false;
      setPropVideo(url, localPreviewUrl);
      const curImg = (document.getElementById("form-prop-image")?.value || "").trim();
      if(!curImg || curImg === PH){
        captureVideoThumbnail(localPreviewUrl).then(thumb => {
          if(thumb && !isStale()){
            const nowImg = (document.getElementById("form-prop-image")?.value || "").trim();
            if(!nowImg || nowImg === PH) setPropImage(thumb);
          }
        });
      }
      showMsg(`<div style="color:#10b981; font-weight:bold; margin-top:4px;">${msg}</div>`);
      showToast("تم رفع الفيديو بنجاح! اضغط حفظ ونشر الشقة 🎥");
    };

    try {
      // 1. الرفع على Supabase Storage (لحد 50 ميجا)
      if(file.size <= SUPABASE_VIDEO_MAX_BYTES){
        try {
          setStatusLabel(`جارٍ رفع الفيديو (${sizeMB} ميجا) — السيرفر 1...`, 0);
          const url = await uploadVideoToSupabase(file, (pct) => {
            if(!isStale()) setStatusLabel(null, pct);
          }, errors);
          finishSuccess(url, `✓ تم رفع الفيديو (${sizeMB} ميجا). اضغط "حفظ ونشر الشقة" عشان يظهر بره 🎥`);
          return;
        } catch(err){
          if(isStale()) return;
          console.warn("Supabase video upload failed, trying Cloudinary:", err);
        }
      }

      // 2. Cloudinary للفيديو الأكبر من 50 ميجا (لحد 100) أو لو Supabase فشل
      try {
        setStatusLabel(`جارٍ رفع الفيديو (${sizeMB} ميجا) — السيرفر البديل...`, 0);
        const url = await uploadVideoToCloudinary(file, (pct) => {
          if(!isStale()) setStatusLabel(null, pct);
        });
        finishSuccess(url, `✓ تم رفع الفيديو (${sizeMB} ميجا). اضغط "حفظ ونشر الشقة" عشان يظهر بره 🎥`);
        return;
      } catch(err){
        if(isStale()) return;
        errors.push("Cloudinary: " + (err && err.message ? err.message : "failed"));
        console.warn("Cloudinary video upload failed, falling back to Firebase:", err);
      }

      // 3. محاولة الرفع السحابي (إذا كانت الخدمة مفعلة في المشروع)
      try {
        setStatusLabel(`جارٍ تجربة Firebase Storage (${sizeMB} ميجا)...`, 0);
        const url = await uploadFileToFirebaseStorage(file, (pct) => {
          if(!isStale()) setStatusLabel(null, pct);
        });
        finishSuccess(url, `✓ تم رفع الفيديو (${sizeMB} ميجا). اضغط "حفظ ونشر الشقة" عشان يظهر بره 🎥`);
        return;
      } catch(err){
        if(isStale()) return;
        errors.push("FirebaseStorage: " + (err && err.message ? err.message : "failed"));
        console.warn("Storage upload not available, processing direct file attach:", err);
      }

      // 4. Firebase Storage غير مفعّل: الرفع المباشر على قاعدة البيانات الحالية (لحد 10 ميجا)
      if(file.size <= RTDB_VIDEO_MAX_BYTES){
        try {
          setStatusLabel(`جارٍ حفظ الفيديو مباشرة في قاعدة البيانات (${sizeMB} ميجا)...`, 0);
          const ref = await uploadVideoToRtdb(file, (pct) => {
            if(!isStale()) setStatusLabel(null, pct);
          }, token);
          finishSuccess(ref, `✓ تم رفع الفيديو من الموقع (${sizeMB} ميجا). اضغط "حفظ ونشر الشقة" عشان يظهر بره 🎥`);
          return;
        } catch(err){
          if(isStale()) return;
          errors.push("RTDB: " + (err && err.message ? err.message : "failed"));
          console.warn("RTDB video upload failed:", err);
        }
      } else {
        errors.push("RTDB: أكبر من 10 ميجا");
      }

      if(isStale()) return;
      videoUploadInProgress = false;
      revokeVideoPreviewObjectUrl();
      setPropVideo("");
      const diag = errors.length ? errors.map(x => esc(x)).join("<br>") : "خطأ غير معروف";
      showMsg(`
        <div style="background:rgba(239, 68, 68, 0.12); border:1px solid rgba(239, 68, 68, 0.45); border-radius:10px; padding:14px; margin-top:8px; text-align:right; line-height:1.75; color:#fff;">
          <div style="font-weight:700; color:#f87171;">⚠️ تعذّر رفع الفيديو (${esc(sizeMB)} ميجا)</div>
          <div style="font-size:0.84rem; color:#cbd5e1; margin-top:4px;">كل سيرفرات الرفع رفضت الملف. مؤقتاً تقدر تلصق رابط YouTube أو Google Drive في خانة الرابط فوق.</div>
          <div style="font-size:0.74rem; color:#fca5a5; margin-top:8px; direction:ltr; text-align:left; font-family:monospace; word-break:break-word;">${diag}</div>
        </div>
      `);
      showToast("⚠️ تعذّر رفع الفيديو — شوف سبب الخطأ أسفل زر الرفع");
    } finally {
      if(!isStale()) videoUploadInProgress = false;
    }
  });

  document.getElementById("form-prop-video-url")?.addEventListener("input", (e) => {
    const v = e.target.value.trim();
    const msgEl = document.getElementById("form-prop-video-msg");
    if(videoUploadInProgress){
      videoUploadToken++;
      videoUploadInProgress = false;
    }
    revokeVideoPreviewObjectUrl();
    if(!v){
      if(msgEl) msgEl.style.display = "none";
      setPropVideo("");
      return;
    }
    const parsed = parseVideoSource(v);
    setPropVideo(v);
    if(msgEl){
      if(!parsed.src){
        msgEl.innerHTML = `<div style="color:#fbbf24; font-size:0.8rem;">⚠️ الرابط ده غير مدعوم للتشغيل المباشر. استخدم رابط YouTube أو Shorts أو Google Drive أو Vimeo أو رابط MP4/WebM مباشر يبدأ بـ https://</div>`;
        msgEl.style.display = "block";
      } else {
        msgEl.style.display = "none";
      }
    }
  });

  document.getElementById("form-prop-video-clear")?.addEventListener("click", () => {
    resetVideoUploadState();
    setPropVideo("");
    showToast("تم حذف الفيديو المرفق");
  });


  // نافذة الشقة نفسها: الضغط على الكارت يفتح الشقة وفيديوها إن وجد
  async function openPropertyDetail(idOrTitle){
    const props = getProps();
    const p = props.find(x => x.id === idOrTitle) || props.find(x => (x.title || "") === idOrTitle);
    const modal = document.getElementById("property-detail-modal");
    const body = document.getElementById("property-detail-body");
    if(!p || !modal || !body) return;
    const wa = p.whatsapp || "201035418443";
    const meta = [categoryLabel(p), p.location ? "📍 " + p.location : "", p.area, p.rooms, p.baths].filter(Boolean);
    body.innerHTML = `
      <div id="property-detail-media" class="prop-media${p.video ? "" : " no-video"}">
        <img src="${esc(safeImg(p.image))}" alt="${esc(p.title)}">
      </div>
      ${(() => { const imgs=[...new Set([p.image, ...((Array.isArray(p.images)?p.images:[])), ...((Array.isArray(p.gallery)?p.gallery:[]))].map(x=>safeImg(x)).filter(x=>x && x!==PH))];
        return imgs.length ? `<div class="prop-gallery"><h4>صور الشقة</h4><img id="property-detail-photo" class="prop-gallery-main" src="${esc(imgs[0])}" alt="${esc(p.title)}">${imgs.length>1?`<div class="prop-thumbs">${imgs.map((src,i)=>`<button type="button" data-detail-photo="${esc(src)}" class="${i===0?"active":""}"><img src="${esc(src)}" alt="" loading="lazy"></button>`).join("")}</div>`:""}</div>` : ""; })()}
      <div class="prop-info">
        <h3>${esc(p.title)}</h3>
        <span class="prop-price">${esc(p.price || "السعر عند التواصل")}</span>
        ${meta.length ? `<div class="prop-meta">${meta.map(m=>`<span>${esc(m)}</span>`).join("")}</div>` : ""}
        ${p.description ? `<p class="prop-desc">${esc(p.description)}</p>` : ""}
        ${p.video ? "" : '<p class="prop-desc">فيديو الشقة هيتضاف قريب، ودي صورة وتفاصيل الشقة.</p>'}
      </div>
      <div class="prop-actions">
        <button type="button" class="btn-primary" data-detail-book="${esc(p.id || "")}">احجز المعاينة</button>
        <a class="btn-outline" target="_blank" rel="noopener noreferrer" href="https://wa.me/${esc(wa)}?text=${encodeURIComponent('السلام عليكم، بخصوص ' + (p.title || 'الوحدة') + ' المعروضة في كيان سيتي')}">واتساب</a>
      </div>`;
    modal.classList.add("show");
    if(p.video){
      const media = document.getElementById("property-detail-media");
      let parsed = parseVideoSource((p.video || "").trim());
      if(parsed.type === "rtdb"){
        media.innerHTML = '<div class="prop-media-msg">جارٍ تحميل فيديو الشقة...</div>';
        try { parsed = { type: "html5", src: await loadRtdbVideoUrl(p.video.trim()) }; }
        catch(e){ media.innerHTML = '<div class="prop-media-msg">تعذر تحميل الفيديو، حاول تاني.</div>'; return; }
      }
      media.innerHTML = "";
      if(parsed.type === "iframe"){
        const ifr = document.createElement("iframe");
        ifr.src = parsed.src; media.classList.add("landscape");
        ifr.setAttribute("allowfullscreen", "true");
        ifr.setAttribute("allow", "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture");
        ifr.setAttribute("sandbox", "allow-scripts allow-same-origin allow-presentation");
        media.appendChild(ifr);
      } else if(!parsed.src){
        media.innerHTML = '<div class="prop-media-msg">رابط الفيديو غير مدعوم للتشغيل المباشر.</div>';
      } else {
        const vid = document.createElement("video");
        vid.src = parsed.src; vid.controls = true; vid.autoplay = true; vid.playsInline = true;
        if(safeImg(p.image) && safeImg(p.image) !== PH) vid.poster = safeImg(p.image);
        vid.addEventListener("loadedmetadata", () => { if(vid.videoWidth >= vid.videoHeight) media.classList.add("landscape"); });
        vid.addEventListener("error", () => { media.innerHTML = '<div class="prop-media-msg">تعذر تشغيل الفيديو، تحقق من الرابط أو صيغة الملف.</div>'; });
        media.appendChild(vid);
        vid.play?.().catch(() => {});
      }
    }
  }
  function closePropertyDetail(){
    const modal = document.getElementById("property-detail-modal");
    if(!modal) return;
    modal.classList.remove("show");
    const body = document.getElementById("property-detail-body");
    if(body){ const v = body.querySelector("video"); if(v) v.pause(); body.innerHTML = ""; }
  }
  document.getElementById("properties-grid")?.addEventListener("click", (e) => {
    const openBtn = e.target.closest("[data-open-prop-btn]");
    if(openBtn){ e.preventDefault(); openPropertyDetail(openBtn.dataset.openPropBtn); return; }
    if(e.target.closest("a,button")) return;
    const card = e.target.closest("[data-open-prop]");
    if(card) openPropertyDetail(card.dataset.openProp);
  });
  document.body.addEventListener("click", (e) => {
    const thumb = e.target.closest("[data-detail-photo]");
    if(thumb){ const main=document.getElementById("property-detail-photo"); if(main) main.src=thumb.dataset.detailPhoto; thumb.parentElement?.querySelectorAll("button").forEach(b=>b.classList.toggle("active", b===thumb)); return; }
    const book = e.target.closest("[data-detail-book]");
    if(!book) return;
    const bookedProp = getProps().find(x => x.id === book.dataset.detailBook) || getProps().find(x => (x.title || "") === book.dataset.detailBook);
    if(bookedProp) setBookingTab(bookedProp.category === "ownership" ? "own" : "rent");
    closePropertyDetail();
    const apartment = document.getElementById("booking-apartment");
    if(apartment) apartment.value = bookedProp ? (bookedProp.title || "") : book.dataset.detailBook;
    const form = document.getElementById("booking-request-form");
    (form || document.getElementById("contact"))?.scrollIntoView({behavior:"smooth", block:"center"});
    setTimeout(() => document.getElementById("booking-name")?.focus({preventScroll:true}), 600);
  });
  document.getElementById("property-detail-close")?.addEventListener("click", closePropertyDetail);
  document.getElementById("property-detail-modal")?.addEventListener("click", (e) => {
    if(e.target === document.getElementById("property-detail-modal")) closePropertyDetail();
  });

  // نافذة تشغيل الفيديو
  async function openVideoModal(propId){
    const props = getProps();
    const p = props.find(x => x.id === propId);
    if(!p || !p.video) return;

    const modal = document.getElementById("property-video-modal");
    const heading = document.getElementById("video-modal-heading");
    const container = document.getElementById("video-modal-player-container");
    if(!modal || !container) return;

    if(heading) heading.textContent = `فيديو: ${p.title}`;
    container.innerHTML = "";

    const vUrl = (p.video || "").trim();
    let parsed = parseVideoSource(vUrl);
    if(parsed.type === "rtdb"){
      container.innerHTML = '<div class="prop-media-msg">جارٍ تحميل الفيديو...</div>';
      modal.classList.add("show");
      try {
        parsed = { type: "html5", src: await loadRtdbVideoUrl(vUrl) };
        container.innerHTML = "";
      } catch(e){
        container.innerHTML = '<div class="prop-media-msg">تعذر تحميل الفيديو، حاول تاني.</div>';
        return;
      }
    }

    if(parsed.type === "iframe"){
      const ifr = document.createElement("iframe");
      ifr.src = parsed.src;
      container.classList.add("landscape");
      ifr.setAttribute("allowfullscreen", "true");
      ifr.setAttribute("allow", "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture");
      ifr.setAttribute("sandbox", "allow-scripts allow-same-origin allow-presentation");
      ifr.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
      container.appendChild(ifr);
    } else if(!parsed.src){
      container.innerHTML = '<div class="prop-media-msg">رابط الفيديو غير مدعوم للتشغيل المباشر.</div>';
    } else {
      const vid = document.createElement("video");
      const imgSrc = safeImg(p.image);
      const hasImg = imgSrc && imgSrc !== PH;
      const vidSrc = (!hasImg && /^https:\/\//i.test(parsed.src) && !parsed.src.includes("#")) ? (parsed.src + "#t=0.001") : parsed.src;
      vid.src = vidSrc;
      vid.controls = true;
      vid.autoplay = true;
      vid.playsInline = true;
      vid.preload = "metadata";
      if(hasImg) vid.poster = imgSrc;
      container.classList.remove("landscape");
      vid.addEventListener("loadedmetadata", () => { if(vid.videoWidth >= vid.videoHeight) container.classList.add("landscape"); });
      vid.addEventListener("error", () => { container.innerHTML = '<div class="prop-media-msg">تعذر تشغيل الفيديو، تحقق من الرابط أو صيغة الملف.</div>'; });
      container.appendChild(vid);
      vid.play?.().catch(() => {});
    }

    modal.classList.add("show");
  }

  function closeVideoModal(){
    const modal = document.getElementById("property-video-modal");
    if(!modal) return;
    modal.classList.remove("show");
    const container = document.getElementById("video-modal-player-container");
    if(container){
      const vid = container.querySelector("video");
      if(vid) vid.pause();
      container.innerHTML = "";
    }
  }

  document.body.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-video-prop-id]");
    if(btn){
      e.preventDefault();
      openVideoModal(btn.dataset.videoPropId);
    }
  });

  document.getElementById("video-modal-close")?.addEventListener("click", closeVideoModal);
  document.getElementById("property-video-modal")?.addEventListener("click", (e) => {
    if(e.target === document.getElementById("property-video-modal")) closeVideoModal();
  });

  document.addEventListener("keydown", (e) => {
    if(e.key === "Escape"){
      closeVideoModal();
      closePropertyDetail();
    }
  });

  // Admin: Add Unit Modal
  const addModal = document.getElementById("admin-property-modal");
  const addForm = document.getElementById("admin-property-form");
  const openAddBtn = document.getElementById("btn-open-add-unit");
  const closeAddBtn = document.getElementById("admin-modal-close");
  const cancelAddBtn = document.getElementById("admin-modal-cancel");

  openAddBtn.addEventListener("click", () => {
    document.getElementById("admin-modal-title").innerText = "إضافة شقة / وحدة جديدة";
    addForm.reset();
    document.getElementById("form-prop-id").value = "";
        resetVideoUploadState();
        setPropImage("");
        setPropVideo("");
    addModal.classList.add("open");
  });

  const closeAddModal = () => {
    resetVideoUploadState();
    addModal.classList.remove("open");
  };
  closeAddBtn.addEventListener("click", closeAddModal);
  cancelAddBtn.addEventListener("click", closeAddModal);

  // Presets selector
  document.querySelectorAll(".preset-thumb").forEach(thumb => {
    thumb.addEventListener("click", () => {
            setPropImage(thumb.src);
      document.querySelectorAll(".preset-thumb").forEach(t => t.classList.remove("active"));
      thumb.classList.add("active");
    });
  });

  addForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if(!isAdmin){
      showToast("⚠️ سجّل دخول الأدمن الأول قبل حفظ الشقة.");
      return;
    }
    if(videoUploadInProgress){
      showToast("⏳ استنى لحظة، الفيديو لسه بيترفع — أول ما يخلص دوس حفظ ونشر.");
      document.getElementById("form-prop-video-msg")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const vidVal = (document.getElementById("form-prop-video").value || "").trim();
    if(vidVal.startsWith("data:") && vidVal.length > 2 * 1024 * 1024){
      showToast("⚠️ مساحة الفيديو المرفق كبيرة على قاعدة البيانات. يرجى وضع رابط الفيديو من YouTube أو Google Drive.");
      return;
    }
    const id = document.getElementById("form-prop-id").value;
    const beforeProps = PROPS;
    const props = PROPS.map(p => ({...p}));
    let replacedVideo = "";

    const rawImg = document.getElementById("form-prop-image").value.trim();
    const safeImgVal = (rawImg && rawImg !== PH) ? (safeUrl(rawImg) || safeImg(rawImg)) : "";
    const newObj = {
      id: id || "prop_" + Date.now(),
      title: sanitizeInput(document.getElementById("form-prop-title").value, 120),
      category: document.getElementById("form-prop-category").value,
      price: sanitizeInput(document.getElementById("form-prop-price").value, 60),
      status: document.getElementById("form-prop-status").value,
      location: sanitizeInput(document.getElementById("form-prop-location").value, 150),
      area: sanitizeInput(document.getElementById("form-prop-area").value, 40),
      rooms: sanitizeInput(document.getElementById("form-prop-rooms").value, 60),
      baths: sanitizeInput(document.getElementById("form-prop-baths").value, 60),
      badge: sanitizeInput(document.getElementById("form-prop-badge").value, 60) || (document.getElementById("form-prop-status").value === "sold" ? "تم البيع" : "متاح للحجز"),
      image: safeImgVal === PH ? "" : safeImgVal,
      video: vidVal
    };

    if(id){
      const idx = props.findIndex(p => p.id === id);
      if(idx !== -1){
        replacedVideo = props[idx].video || "";
        // الحفاظ على الحقول الإضافية (صور المعرض/واتساب/وصف) عند التعديل
        const keep = {};
        ["images","gallery","whatsapp","description"].forEach(k => { if(props[idx][k] !== undefined) keep[k] = props[idx][k]; });
        props[idx] = { ...keep, ...newObj };
        // وضع الشقة المعدلة في المقدمة حتى تظهر فوراً بره وبعد تحديث الصفحة
        const [moved] = props.splice(idx, 1);
        props.unshift(moved);
      } else {
        props.unshift(newObj);
      }
    } else {
      props.unshift(newObj);
    }

    const prevCreatedAt = created.properties.get(newObj.id);
    created.properties.set(newObj.id, Date.now());
    const submitBtn = addForm.querySelector('button[type="submit"]');
    const submitLabel = submitBtn ? submitBtn.textContent : "";
    if(submitBtn){ submitBtn.disabled = true; submitBtn.textContent = "جارٍ الحفظ والنشر..."; }
    try {
      await saveProps(props);
      // تأكيد النشر بقراءة السجل من القاعدة (بدون كاش) والتأكد من حفظ رابط الفيديو
      const base = (FB.databaseURL || "").replace(/\/$/, "");
      if(base){
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 10000);
        try {
          const r = await firebaseRestFetch(base + "/properties/" + encodeURIComponent(newObj.id) + ".json", { signal: ctrl.signal, cache: "no-store" });
          const saved = r.ok ? await r.json() : null;
          if(!saved) throw new Error("publish-not-confirmed");
          if(newObj.video && String(saved.video || "").trim() !== newObj.video){
            throw new Error("video-not-saved");
          }
        } finally { clearTimeout(timer); }
      }
    } catch(err){
      console.error("property save error:", err);
      PROPS = beforeProps;
      if(prevCreatedAt === undefined) created.properties.delete(newObj.id);
      else created.properties.set(newObj.id, prevCreatedAt);
      renderAdminTable();
      renderPublicProperties();
      const reason = err && err.message ? (" (" + err.message + ")") : "";
      showToast("⚠️ الشقة أو الفيديو ما اتحفظش" + reason);
      return;
    } finally {
      if(submitBtn){ submitBtn.disabled = false; submitBtn.textContent = submitLabel; }
    }
    if(replacedVideo && replacedVideo !== newObj.video) deleteRtdbVideo(replacedVideo);
    resetVideoUploadState();
    renderAdminTable();
    renderPublicProperties();
    addModal.classList.remove("open");
    showToast(id ? "تم تعديل الشقة والفيديو بنجاح!" : "تمت إضافة الشقة الجديدة ونشرها في الموقع فوراً!");
  });

  // ========================================================
  // 3. STUDENT HOUSING SYSTEM (سجل الطلاب والسكن الجامعي — بدون حد أقصى)
  // ========================================================
    const MONTH_KEYS = ["10", "11", "12", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
  const MONTH_LABELS = {
    "10": "ش 10",
    "11": "ش 11",
    "12": "ش 12",
    "1": "ش 1",
    "2": "ش 2",
    "3": "ش 3",
    "4": "ش 4",
    "5": "ش 5",
    "6": "ش 6",
    "7": "ش 7",
    "8": "ش 8",
    "9": "ش 9"
  };

  // تحويل أي قيمة رقمية (سواء كُتبت بأرقام عربية أو فواصل أو نصوص) إلى رقم نظيف
  function parseNum(val){
    if(val == null) return 0;
    if(typeof val === "number") return isNaN(val) ? 0 : val;
    const s = String(val)
      .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
      .replace(/[,،]/g, "")
      .replace(/[^\d.-]/g, "");
    const n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  }

  function getStudents(){ return STUDENTS; }
  function saveStudents(s){ STUDENTS = s; return syncTable("students", s); }

  const STUDENT_PAGE = 50;
  let studentPage = 0;
  function renderPager(total, pages){
    const el = document.getElementById("students-pager");
    if(!el) return;
    if(!total){ el.innerHTML = ""; return; }
    if(total <= STUDENT_PAGE){ el.innerHTML = `<span class="pager-info">${total} طالب</span>`; return; }
    el.innerHTML = `<button type="button" class="btn-outline" data-pg="prev" ${studentPage === 0 ? "disabled" : ""}>السابق</button>
      <span class="pager-info">صفحة ${studentPage + 1} من ${pages} — ${total} طالب</span>
      <button type="button" class="btn-outline" data-pg="next" ${studentPage >= pages - 1 ? "disabled" : ""}>التالي</button>`;
  }
  document.getElementById("students-pager")?.addEventListener("click", e => {
    const b = e.target.closest("[data-pg]");
    if(!b || b.disabled) return;
    studentPage += b.dataset.pg === "next" ? 1 : -1;
    renderStudentsTable();
    document.getElementById("student-search-box")?.scrollIntoView({block: "center"});
  });

  // Toggle Month Payment on click
  window.adminToggleStudentMonth = async function(studentId, monthKey){
    const list = getStudents();
    const st = list.find(s => s.id === studentId);
    if(!st) return;
    if(!st.months) st.months = {};
    const was = !!st.months[monthKey];
    st.months[monthKey] = !was;
    renderStudentsTable();
    try {
      await saveStudents(list);
    } catch(err){
      console.error("student month save error:", err);
      st.months[monthKey] = was;
      renderStudentsTable();
      showToast("⚠️ السداد ما اتحفظش. جرّب تاني.");
      return;
    }
    const statusText = st.months[monthKey] ? "تم تسجيل سداد" : "تم إلغاء سداد";
    showToast(`${statusText} شهر ${monthKey} للطالب: ${st.name}`);
  };

  // Render Students Table
  function renderStudentsTable(){
    const list = getStudents();
    const tbody = document.getElementById("admin-students-tbody");
    if(!tbody) return;
    tbody.innerHTML = "";

    const searchKeyword = (document.getElementById("student-search-box")?.value || "").trim().toLowerCase();
    const supervisorFilter = document.getElementById("student-supervisor-filter")?.value || "all";
    const buildingFilter = document.getElementById("student-building-filter")?.value || "all";

    const fillOpts = (sel, vals, allLabel) => {
      if(!sel) return;
      const cur = sel.value;
      sel.innerHTML = `<option value="all">${allLabel}</option>` + vals.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join("");
      sel.value = vals.includes(cur) ? cur : "all";
    };
    const uniq = k => Array.from(new Set(list.map(x => String(x[k] != null ? x[k] : "")).filter(Boolean))).sort((a, b) => a.localeCompare(b, "ar"));
    const bList = uniq("building"), sList = uniq("supervisor");
    fillOpts(document.getElementById("student-building-filter"), bList, "جميع العمارات");
    fillOpts(document.getElementById("student-supervisor-filter"), sList, "جميع المشرفين المسؤولين");
    const dl = document.getElementById("supervisor-list");
    if(dl) dl.innerHTML = sList.map(v => `<option value="${esc(v)}">`).join("");

    // Filter list
    const filtered = list.filter(st => {
      if(supervisorFilter !== "all" && st.supervisor !== supervisorFilter) return false;
      if(buildingFilter !== "all" && st.building !== buildingFilter) return false;
      if(searchKeyword){
        const matchName = (st.name || "").toLowerCase().includes(searchKeyword);
        const matchPhone = (st.phone || "").toLowerCase().includes(searchKeyword);
        const matchCity = (st.city || "").toLowerCase().includes(searchKeyword);
        const matchCollege = (st.college || "").toLowerCase().includes(searchKeyword);
        const matchBuilding = (st.building || "").toLowerCase().includes(searchKeyword);
        const matchOwner = (st.owner || "").toLowerCase().includes(searchKeyword);
        if(!matchName && !matchPhone && !matchCity && !matchCollege && !matchBuilding && !matchOwner) return false;
      }
      return true;
    });

    // Update KPIs (based on all students)
    let totalStudents = list.length;
    let totalRent = 0;
    let totalInsurance = 0;
    let totalNotesNum = 0;

    list.forEach(st => {
      const r = parseNum(st.rent);
      const ins = parseNum(st.insurance);
      totalRent += r;
      totalInsurance += ins;
      const noteNum = parseNum(st.notes);
      totalNotesNum += noteNum;
    });

    const elTotal = document.getElementById("kpi-students-total");
    const elRent = document.getElementById("kpi-students-rent");
    const elIns = document.getElementById("kpi-students-insurance");
    const elNotes = document.getElementById("kpi-students-notes-total");
    if(elTotal) elTotal.innerText = totalStudents;
    if(elRent) elRent.innerText = totalRent.toLocaleString() + " ج.م";
    if(elIns) elIns.innerText = totalInsurance.toLocaleString() + " ج.م";
    if(elNotes) elNotes.innerText = totalNotesNum.toLocaleString() + " ج.م";

    const pages = Math.max(1, Math.ceil(filtered.length / STUDENT_PAGE));
    if(studentPage >= pages) studentPage = pages - 1;
    const start = studentPage * STUDENT_PAGE;
    const pageItems = filtered.slice(start, start + STUDENT_PAGE);
    renderPager(filtered.length, pages);

    if(filtered.length === 0){
      tbody.innerHTML = `<tr><td colspan="10" style="text-align:center; padding:32px; color:var(--text-muted);">لا يوجد طلاب مطابقين للبحث. اضغط على "+ إضافة طالب جديد" لإدخال طلابك.</td></tr>`;
      return;
    }

    pageItems.forEach((st, i) => {
      const idx = start + i;
      const tr = document.createElement("tr");

      // Build month badges HTML
      let monthsHtml = '<div class="month-badges-grid">';
      MONTH_KEYS.forEach(m => {
        const isPaid = st.months && st.months[m];
        monthsHtml += `
          <button type="button" class="month-badge-item ${isPaid ? 'paid' : 'unpaid'}" 
                data-admin-action="toggle-student-month" data-student-id="${esc(st.id)}" data-month="${m}"
                title="اضغط لتغيير السداد">
            ${isPaid ? '✓' : '✗'} ${MONTH_LABELS[m]}
          </button>
        `;
      });
      monthsHtml += '</div>';

      const cleanPhone = (st.phone || "").replace(/[^\d]/g, "");
      const waPhone = cleanPhone.startsWith("0") ? "2" + cleanPhone : cleanPhone;

      tr.innerHTML = `
        <td style="font-weight:700; color:var(--text-muted);">${idx + 1}</td>
        <td>
          <strong style="color:#fff; font-size:1.02rem; display:block;">${esc(st.name)}</strong>
          <span style="font-size:0.82rem; color:var(--gold-light); font-family:monospace;">${esc(st.phone)}</span>
        </td>
        <td>
          <div style="font-size:0.9rem; color:#fff;">${esc(st.college || "—")}</div>
          <div style="font-size:0.8rem; color:var(--text-muted);">${esc(st.city || "—")}</div>
        </td>
        <td>
          <strong style="color:var(--gold); display:block;">${esc(st.building || "—")}</strong>
          <span style="font-size:0.85rem; color:#cbd7e6;">${esc(st.apartment || "—")}</span>
        </td>
        <td>
          <div style="font-size:0.85rem; color:#cbd7e6;">${esc(st.address || "—")}</div>
        </td>
        <td>
          <div style="font-size:0.88rem; color:#fff; margin-bottom:4px;">المالك: <b>${esc(st.owner || "—")}</b></div>
          <span class="supervisor-pill">${esc(st.supervisor || "غير محدد")}</span>
        </td>
        <td>
          <div style="font-size:0.95rem; font-weight:700; color:var(--cyan);">${parseNum(st.rent).toLocaleString()} ج.م / شهر</div>
          <div style="font-size:0.8rem; color:var(--text-muted);">تأمين: ${parseNum(st.insurance).toLocaleString()} ج.م</div>
        </td>
        <td>
          ${st.notes ? `<span class="notes-pill">${esc(st.notes)}</span>` : '<span style="color:var(--text-muted); font-size:0.8rem;">—</span>'}
        </td>
        <td>
          ${monthsHtml}
        </td>
        <td>
          <div class="action-group">
            <a href="https://wa.me/${waPhone}" target="_blank" rel="noopener" class="btn-wa-sm" title="محادثة واتساب سريعة">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
            </a>
            <a href="tel:${cleanPhone}" class="btn-tel-sm" title="اتصال هاتفي">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            </a>
            <button class="btn-icon" type="button" data-admin-action="edit-student" data-student-id="${esc(st.id)}" title="تعديل بيانات الطالب">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="btn-icon delete" type="button" data-admin-action="delete-student" data-student-id="${esc(st.id)}" title="حذف الطالب">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  // Edit Student
  window.adminEditStudent = function(id){
    const list = getStudents();
    const st = list.find(s => s.id === id);
    if(!st) return;

    document.getElementById("admin-student-modal-title").innerText = "تعديل بيانات الطالب";
    document.getElementById("form-student-id").value = st.id;
    document.getElementById("form-student-name").value = st.name;
    document.getElementById("form-student-phone").value = st.phone;
    document.getElementById("form-student-city").value = st.city || "";
    document.getElementById("form-student-college").value = st.college || "";
    document.getElementById("form-student-building").value = st.building;
    document.getElementById("form-student-apartment").value = st.apartment;
    document.getElementById("form-student-address").value = st.address || "";
    document.getElementById("form-student-owner").value = st.owner || "";
    document.getElementById("form-student-supervisor").value = st.supervisor || "";
    document.getElementById("form-student-rent").value = st.rent;
    document.getElementById("form-student-insurance").value = st.insurance || "";
    document.getElementById("form-student-notes").value = st.notes || "";

    document.getElementById("admin-student-modal").classList.add("open");
  };

  // Delete Student (مؤمن بكلمة سر لوحة التحكم في فايربيس)
  window.adminDeleteStudent = function(id){
    const st = getStudents().find(s => s.id === id);
    const name = st && st.name ? `الطالب "${st.name}"` : "هذا الطالب";
    requestDeleteWithPassword(`هل أنت متأكد من رغبتك في حذف ${name} من السجل نهائياً؟`, async () => {
      const before = getStudents().slice();
      let list = getStudents().filter(s => s.id !== id);
      try {
        await saveStudents(list);
        const stillThere = await readDbRecord("students", id);
        if(stillThere) throw new Error("delete-not-confirmed");
      } catch(err){
        console.error("student delete error:", err);
        STUDENTS = before;
        renderStudentsTable();
        showToast("⚠️ الطالب لسه ما اتحذفش. جرّب تاني.");
        return;
      }
      renderStudentsTable();
      showToast("تم حذف الطالب من السجل نهائياً بعد التحقق من كلمة السر!");
    });
  };

  // Student Search and Filter listeners
  let searchT;
  const resetRender = () => { studentPage = 0; renderStudentsTable(); };
  document.getElementById("student-search-box")?.addEventListener("input", () => { clearTimeout(searchT); searchT = setTimeout(resetRender, 200); });
  document.getElementById("student-supervisor-filter")?.addEventListener("change", resetRender);
  document.getElementById("student-building-filter")?.addEventListener("change", resetRender);

  // Student Modal Elements & Event Listeners
  const studentModal = document.getElementById("admin-student-modal");
  const studentForm = document.getElementById("admin-student-form");
  const openAddStudentBtn = document.getElementById("btn-open-add-student");
  const closeStudentBtn = document.getElementById("admin-student-modal-close");
  const cancelStudentBtn = document.getElementById("admin-student-modal-cancel");

  if(openAddStudentBtn){
    openAddStudentBtn.addEventListener("click", () => {
      document.getElementById("admin-student-modal-title").innerText = "إضافة طالب / ساكن جديد";
      studentForm.reset();
      document.getElementById("form-student-id").value = "";
      studentModal.classList.add("open");
    });
  }

  if(closeStudentBtn) closeStudentBtn.addEventListener("click", () => studentModal.classList.remove("open"));
  if(cancelStudentBtn) cancelStudentBtn.addEventListener("click", () => studentModal.classList.remove("open"));

  // Student Form Submit
  if(studentForm){
    studentForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = document.getElementById("form-student-id").value;
      const before = getStudents().map(s => ({...s, months: {...(s.months || {})}}));
      const list = getStudents();

      const newStudent = {
        id: id || "std_" + Date.now(),
        name: sanitizeInput(document.getElementById("form-student-name").value, 80),
        phone: sanitizeInput(document.getElementById("form-student-phone").value, 25),
        city: sanitizeInput(document.getElementById("form-student-city").value, 60),
        college: sanitizeInput(document.getElementById("form-student-college").value, 60),
        building: sanitizeInput(document.getElementById("form-student-building").value, 80),
        apartment: sanitizeInput(document.getElementById("form-student-apartment").value, 80),
        address: sanitizeInput(document.getElementById("form-student-address").value, 150),
        owner: sanitizeInput(document.getElementById("form-student-owner").value, 80),
        supervisor: sanitizeInput(document.getElementById("form-student-supervisor").value, 60),
        rent: parseNum(document.getElementById("form-student-rent").value),
        insurance: parseNum(document.getElementById("form-student-insurance").value),
        notes: sanitizeInput(document.getElementById("form-student-notes").value, 300),
        months: {}
      };

      if(id){
        const idx = list.findIndex(s => s.id === id);
        if(idx !== -1){
          newStudent.months = list[idx].months || {};
          list[idx] = newStudent;
        } else {
          MONTH_KEYS.forEach(m => { newStudent.months[m] = false; });
          list.unshift(newStudent);
        }
      } else {
        MONTH_KEYS.forEach(m => { newStudent.months[m] = false; });
        list.unshift(newStudent);
      }

      try {
        await saveStudents(list);
        const saved = await readDbRecord("students", newStudent.id);
        if(!saved) throw new Error("save-not-confirmed");
      } catch(err){
        console.error("student save error:", err);
        STUDENTS = before;
        renderStudentsTable();
        showToast("⚠️ بيانات الطالب ما اتحفظتش. جرّب تاني.");
        return;
      }
      renderStudentsTable();
      studentModal.classList.remove("open");
      showToast(id ? "تم حفظ وتعديل بيانات الطالب بنجاح!" : "تمت إضافة الطالب الجديد إلى السجل بنجاح!");
    });
  }

  // Clear All Students (مؤمن بكلمة سر لوحة التحكم في فايربيس)
  document.getElementById("btn-clear-all-students")?.addEventListener("click", () => {
    requestDeleteWithPassword("تحذير أمني شديد جداً: هل أنت متأكد من رغبتك في مسح كافة الطلاب المسجلين بالكامل من السجل؟", async () => {
      const before = getStudents().slice();
      try {
        await saveStudents([]);
      } catch(err){
        console.error("clear students error:", err);
        STUDENTS = before;
        renderStudentsTable();
        showToast("⚠️ المسح ما كملش. جرّب تاني.");
        return;
      }
      renderStudentsTable();
      showToast("تم مسح جميع بيانات الطلاب نهائياً بعد التحقق من كلمة السر!");
    });
  });


  // Export to Excel (CSV with UTF-8 BOM)
  document.getElementById("btn-export-students-excel")?.addEventListener("click", () => {
    const list = getStudents();
    if(list.length === 0){
      alert("لا يوجد طلاب مسجلين لتصديرهم!");
      return;
    }

    let csv = "\uFEFFم,اسم الطالب,رقم الموبايل,البلد,الكلية,العمارة,الشقة والدور,العنوان,المالك,المشرف المسؤول,الإيجار الشهري,التأمين,الملاحظات,ش 10,ش 11,ش 12,ش 1,ش 2,ش 3,ش 4,ش 5,ش 6,ش 7,ش 8,ش 9\n";

    list.forEach((st, i) => {
      const row = [
        i + 1,
        csvCell(st.name || ''),
        csvCell(st.phone || ''),
        csvCell(st.city || ''),
        csvCell(st.college || ''),
        csvCell(st.building || ''),
        csvCell(st.apartment || ''),
        csvCell(st.address || ''),
        csvCell(st.owner || ''),
        csvCell(st.supervisor || ''),
        parseNum(st.rent),
        parseNum(st.insurance),
        csvCell(st.notes || ''),
        st.months && st.months["10"] ? "مدفوع" : "متبقي",
        st.months && st.months["11"] ? "مدفوع" : "متبقي",
        st.months && st.months["12"] ? "مدفوع" : "متبقي",
        st.months && st.months["1"] ? "مدفوع" : "متبقي",
        st.months && st.months["2"] ? "مدفوع" : "متبقي",
        st.months && st.months["3"] ? "مدفوع" : "متبقي",
        st.months && st.months["4"] ? "مدفوع" : "متبقي",
        st.months && st.months["5"] ? "مدفوع" : "متبقي",
        st.months && st.months["6"] ? "مدفوع" : "متبقي",
        st.months && st.months["7"] ? "مدفوع" : "متبقي",
        st.months && st.months["8"] ? "مدفوع" : "متبقي",
        st.months && st.months["9"] ? "مدفوع" : "متبقي"
      ];
      csv += row.join(",") + "\n";
    });

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `سجل_طلاب_كيان_سيتي_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("تم تصدير ملف الإكسيل بنجاح!");
  });

  // 4. Ads Manager in Admin
  const adminAdEnabled = document.getElementById("admin-ad-enabled");
  const adminAdText = document.getElementById("admin-ad-text");
  const adminAdTag = document.getElementById("admin-ad-tag");
  const adminAdBtnText = document.getElementById("admin-ad-btn-text");
  const btnSaveAd = document.getElementById("btn-save-ad");
  const btnDeleteAd = document.getElementById("btn-delete-ad");
  const adPreviewBox = document.getElementById("admin-ad-preview-box");
  const adPreviewText = document.getElementById("admin-ad-preview-text");
  const adPreviewBtn = document.getElementById("admin-ad-preview-btn");

  function loadAdminAd(){
    const a = getAd();
    if(adminAdEnabled) adminAdEnabled.checked = (a.enabled === true || a.enabled === "true");
    if(adminAdText) adminAdText.value = a.text || "";
    if(adminAdTag) adminAdTag.value = a.tag || "";
    if(adminAdBtnText) adminAdBtnText.value = a.btnText || "";
    updateAdPreview();
  }

  function updateAdPreview(){
    const enabled = adminAdEnabled && adminAdEnabled.checked;
    const txt = (adminAdText && adminAdText.value) || "";
    const btn = (adminAdBtnText && adminAdBtnText.value) || "احجز الآن";

    if(adPreviewText) adPreviewText.innerText = txt || "اكتب نص الإعلان الذي تريده...";
    if(adPreviewBtn) adPreviewBtn.innerText = btn || "احجز الآن";
    if(adPreviewBox){
      adPreviewBox.style.display = (enabled && txt.trim() !== "") ? "flex" : "none";
    }
  }

  adminAdText?.addEventListener("input", updateAdPreview);
  adminAdTag?.addEventListener("input", updateAdPreview);
  adminAdBtnText?.addEventListener("input", updateAdPreview);
  adminAdEnabled?.addEventListener("change", updateAdPreview);

  // جعل زر التبديل والـ Switch قابل للنقر والاستجابة الفورية
  document.getElementById("switch-toggle-ad")?.addEventListener("click", (e) => {
    e.preventDefault();
    if(adminAdEnabled){
      adminAdEnabled.checked = !adminAdEnabled.checked;
      adminAdEnabled.dispatchEvent(new Event("change"));
    }
  });

  btnSaveAd?.addEventListener("click", async () => {
    const txt = (adminAdText.value || "").trim();
    if(adminAdEnabled.checked && !txt){
      showToast("⚠️ يرجى كتابة نص الإعلان أولاً قبل الحفظ");
      adminAdText.focus();
      return;
    }
    const a = {
      enabled: adminAdEnabled.checked,
      text: txt,
      tag: (adminAdTag.value || "").trim(),
      btnText: (adminAdBtnText.value || "").trim() || "احجز الآن"
    };
    try { await saveAd(a); }
    catch(err){ console.error("saveAd error:", err); showToast("⚠️ الإعلان ما اتحفظش في قاعدة البيانات. جرّب تاني."); return; }
    renderPublicAd();
    updateAdPreview();
    showToast("✓ تم حفظ وتطبيق الإعلان فوراً في الموقع! ✨");
  });

  if(btnDeleteAd){
    btnDeleteAd.addEventListener("click", () => {
      requestDeleteWithPassword("هل تريد بالتأكيد حذف شريط الإعلان وإلغاء تفعيله تماماً من الموقع؟", async () => {
        adminAdEnabled.checked = false;
        adminAdText.value = "";
        adminAdTag.value = "";
        adminAdBtnText.value = "";
        try { await saveAd({ enabled: false, text: "", tag: "", btnText: "" }); }
        catch(err){ console.error("deleteAd error:", err); showToast("⚠️ الإعلان ما اتحذفش من قاعدة البيانات. جرّب تاني."); return; }
        localStorage.removeItem("kayan_ad_banner");
        renderPublicAd();
        updateAdPreview();
        showToast("تم حذف وإلغاء الإعلان بنجاح بعد التحقق من كلمة السر!");
      });
    });
  }

  // Admin Tabs Navigation
  const adminTabBtns = document.querySelectorAll(".admin-tab-btn");
  const adminTabPanes = document.querySelectorAll(".admin-tab-pane");
  const adminPageTitle = document.getElementById("admin-page-title");

  const adminTitles = {
    "admin-tab-units": "إدارة الشقق والوحدات المعروضة",
    "admin-tab-journal": "دفتر اليومية والحركات المالية",
    "admin-tab-students": "سجل الطلاب والسكن الجامعي",
    "admin-tab-ads": "نظام الإعلانات والعروض الترويجية",
    "admin-tab-requests": "طلبات الحجز واستفسارات العملاء",
    "admin-tab-stats": "الإحصائيات والمبيعات"
  };

  adminTabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-admin-tab");
      adminTabBtns.forEach(b => b.classList.remove("active"));
      adminTabPanes.forEach(p => p.style.display = "none");
      btn.classList.add("active");
      const targetPane = document.getElementById(targetId);
      if(targetPane) targetPane.style.display = "block";
      adminPageTitle.innerText = adminTitles[targetId] || "لوحة التحكم";
      if(targetId === "admin-tab-students"){ renderStudentsTable(); if(isAdmin && STUDENTS.length === 0){ loadStudents().then(renderStudentsTable).catch(e => console.error(e)); } }
      if(targetId === "admin-tab-journal") renderJournalTable();
      if(targetId === "admin-tab-units") renderAdminTable();
      if(targetId === "admin-tab-requests"){ renderRequestsTable(); if(isAdmin) loadRequests().catch(e => console.error(e)); }
    });
  });

  // 5. Authentication & Open/Close Admin Dashboard
  const floatTrigger = document.getElementById("floating-admin-trigger");
  const passcodeModal = document.getElementById("admin-passcode-modal");
  const passcodeForm = document.getElementById("passcode-form");
  const passcodeInput = document.getElementById("passcode-input");
  const passcodeCancel = document.getElementById("passcode-cancel");
  const passcodeErr = document.getElementById("passcode-err");

  const adminPanel = document.getElementById("integrated-admin-panel");
  const returnSiteBtn = document.getElementById("btn-return-site");
  const logoutPanelBtn = document.getElementById("btn-logout-panel");

  async function openDashboard(){
    if(!auth || !(await refreshAdminState(auth.currentUser))){
      showToast("غير مصرح لك بالدخول إلى لوحة التحكم.");
      return;
    }
    adminPanel.classList.add("open");
    document.body.style.overflow = "hidden";
    renderAdminTable();
    loadAdminAd();
    await Promise.allSettled([
      loadStudents().catch(e => { console.error(e); showToast("تعذر تحميل سجل الطلاب: " + (e.message || "")); }),
      loadRequests().catch(e => console.error(e))
    ]);
    renderStudentsTable();
    renderRequestsTable();
    try { await loadJournal(); } catch(e){ console.error(e); }
    renderJournalTable();
  }

  function closeDashboard(){
    adminPanel.classList.remove("open");
    document.body.style.overflow = "auto";
    renderPublicProperties();
    renderPublicAd();
  }

  function triggerLoginPrompt(){
    if(isAdmin){
      openDashboard();
    } else {
      passcodeModal.classList.add("show");
      passcodeInput.value = "";
      passcodeErr.style.display = "none";
      setTimeout(() => passcodeInput.focus(), 150);
    }
  }

  if(floatTrigger){
    floatTrigger.addEventListener("click", triggerLoginPrompt);
  }
  if(location.hash === "#admin") setTimeout(triggerLoginPrompt, 300);
  window.addEventListener("hashchange", () => { if(location.hash === "#admin") triggerLoginPrompt(); });

  if(passcodeCancel){
    passcodeCancel.addEventListener("click", () => {
      passcodeModal.classList.remove("show");
    });
  }

  if(passcodeModal){
    passcodeModal.addEventListener("click", (e) => {
      if(e.target === passcodeModal) passcodeModal.classList.remove("show");
    });
  }

  // ========================================================
  // نظام الحماية ضد الهجمات والتخمين وحقن البيانات (Anti-Brute Force & Anti-Injection)
  // ========================================================
  const STORAGE_LOCKOUT_KEY = "kayan_sec_lockout_until";
  const STORAGE_ATTEMPTS_KEY = "kayan_sec_failed_attempts";

  function getLockoutRemaining(){
    const until = parseInt(localStorage.getItem(STORAGE_LOCKOUT_KEY) || "0", 10);
    const now = Date.now();
    return until > now ? Math.ceil((until - now) / 1000) : 0;
  }

  function recordFailedLogin(){
    let count = parseInt(localStorage.getItem(STORAGE_ATTEMPTS_KEY) || "0", 10) + 1;
    localStorage.setItem(STORAGE_ATTEMPTS_KEY, String(count));
    if(count >= 10){
      const lockSeconds = 15 * 60; // 15 دقيقة بعد 10 محاولات
      localStorage.setItem(STORAGE_LOCKOUT_KEY, String(Date.now() + lockSeconds * 1000));
      return lockSeconds;
    } else if(count >= 5){
      const lockSeconds = 60; // دقيقة واحدة بعد 5 محاولات
      localStorage.setItem(STORAGE_LOCKOUT_KEY, String(Date.now() + lockSeconds * 1000));
      return lockSeconds;
    }
    return 0;
  }

  function clearLockout(){
    localStorage.removeItem(STORAGE_ATTEMPTS_KEY);
    localStorage.removeItem(STORAGE_LOCKOUT_KEY);
  }

  function validateAndSanitizePass(raw){
    if(typeof raw !== "string") return { valid: false, message: "صيغة الرقم السري غير صالحة" };
    const clean = raw.trim();
    if(clean.includes("\0")){
      return { valid: false, message: "تم اكتشاف رموز غير مسموح بها أمنياً" };
    }
    if(clean.length < 6){
      return { valid: false, message: "الرقم السري يجب ألا يقل عن 6 خانات" };
    }
    if(clean.length > 128){
      return { valid: false, message: "الرقم السري طويل جداً، غير مسموح به" };
    }
    return { valid: true, pass: clean };
  }

  let lockoutTimer = null;
  function updateLockoutUI(){
    const remaining = getLockoutRemaining();
    if(remaining > 0){
      if(passcodeErr){
        passcodeErr.textContent = `⚠️ تم حظر المحاولات مؤقتاً لحماية اللوحة من هجمات التخمين. يرجى الانتظار (${remaining}) ثانية.`;
        passcodeErr.style.display = "block";
      }
      const submitBtn = passcodeForm?.querySelector('button[type="submit"]');
      if(submitBtn) submitBtn.disabled = true;
      if(passcodeInput) passcodeInput.disabled = true;

      clearInterval(lockoutTimer);
      lockoutTimer = setInterval(() => {
        const rem = getLockoutRemaining();
        if(rem <= 0){
          clearInterval(lockoutTimer);
          if(passcodeErr) passcodeErr.style.display = "none";
          if(submitBtn) submitBtn.disabled = false;
          if(passcodeInput) {
            passcodeInput.disabled = false;
            passcodeInput.focus();
          }
        } else {
          if(passcodeErr){
            passcodeErr.textContent = `⚠️ تم حظر المحاولات مؤقتاً لحماية اللوحة من هجمات التخمين. يرجى الانتظار (${rem}) ثانية.`;
          }
        }
      }, 1000);
      return true;
    }
    return false;
  }

  if(passcodeForm){
    passcodeForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = passcodeForm.querySelector('button[type="submit"]');
      const fail = (m) => { passcodeErr.textContent = m; passcodeErr.style.display = "block"; };

      if(updateLockoutUI()) return;
      if(!auth) return fail("قاعدة البيانات غير مربوطة بعد — أضف إعدادات Firebase في أول السكريبت (KAYAN_CONFIG.FIREBASE).");

      const validation = validateAndSanitizePass(passcodeInput.value);
      if(!validation.valid){
        return fail(validation.message);
      }
      const pass = validation.pass;
      btn.disabled = true;
      const explain = (err) => {
        const c = (err && err.code) || "";
        if(c === "auth/network-request-failed") return "تعذر الاتصال بالإنترنت، حاول مرة أخرى";
        if(c === "auth/operation-not-allowed") return "فعّل Email/Password من Firebase: Authentication > Sign-in method";
        if(c === "auth/too-many-requests") return "محاولات كثيرة، انتظر قليلاً ثم حاول مجدداً";
        if(c === "auth/operation-not-supported-in-this-environment") return "افتح الموقع من رابط الاستضافة (https) وليس من الملف مباشرة";
        if(c === "auth/weak-password") return "الرقم السري لازم يكون 6 خانات على الأقل";
        if(c === "auth/api-key-not-valid" || c === "auth/invalid-api-key") return "مفتاح Firebase غير صحيح";
        return "تعذر الدخول (" + (c || "خطأ غير معروف") + ")";
      };
      try {
        await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION); await auth.signInWithEmailAndPassword(CFG.ADMIN_EMAIL, pass);
      } catch(err){
        btn.disabled = false;
        recordFailedLogin();
        updateLockoutUI();
        const c = (err && err.code) || "";
        if(c === "auth/invalid-credential" || c === "auth/user-not-found" || c === "auth/wrong-password" || c === "auth/invalid-login-credentials"){
          return fail("الرقم السري غير صحيح");
        }
        return fail(explain(err));
      }
      if(!(await refreshAdminState(auth.currentUser))){
        await auth.signOut();
        btn.disabled = false;
        return fail("هذا الحساب غير مصرح له بالدخول إلى لوحة التحكم.");
      }
      clearLockout();
      btn.disabled = false;
      passcodeInput.value = "";
      passcodeErr.style.display = "none";
      passcodeModal.classList.remove("show");
      openDashboard();
      showToast("مرحباً بك في لوحة تحكم كيان سيتي!");
    });
  }

  // ===== 6. تأكيد الحذف بكلمة سر لوحة التحكم في فايربيس =====
  const deleteModal = document.getElementById("admin-delete-modal");
  const deleteModalForm = document.getElementById("delete-modal-form");
  const deleteModalInput = document.getElementById("delete-modal-passcode");
  const deleteModalMsg = document.getElementById("delete-modal-msg");
  const deleteModalErr = document.getElementById("delete-modal-err");
  const deleteModalCancel = document.getElementById("delete-modal-cancel");
  const deleteModalSubmit = document.getElementById("delete-modal-submit");
  let pendingDeleteAction = null;

  function requestDeleteWithPassword(message, onConfirmAction){
    pendingDeleteAction = onConfirmAction;
    if(deleteModalMsg) deleteModalMsg.textContent = message || "هل أنت متأكد من الحذف؟";
    if(deleteModalInput) deleteModalInput.value = "";
    if(deleteModalErr) deleteModalErr.style.display = "none";
    if(deleteModalSubmit){
      deleteModalSubmit.disabled = false;
      deleteModalSubmit.textContent = "تأكيد الحذف نهائياً";
    }
    if(deleteModal) deleteModal.classList.add("show");
    setTimeout(() => { if(deleteModalInput) deleteModalInput.focus(); }, 150);
  }

  function closeDeleteModal(){
    if(deleteModal) deleteModal.classList.remove("show");
    pendingDeleteAction = null;
  }

  if(deleteModalCancel){
    deleteModalCancel.addEventListener("click", closeDeleteModal);
  }
  if(deleteModal){
    deleteModal.addEventListener("click", (e) => {
      if(e.target === deleteModal) closeDeleteModal();
    });
  }

  if(deleteModalForm){
    deleteModalForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const rem = getLockoutRemaining();
      if(rem > 0){
        deleteModalErr.textContent = `⚠️ تم حظر المحاولات مؤقتاً. يرجى الانتظار (${rem}) ثانية.`;
        deleteModalErr.style.display = "block";
        return;
      }
      const validation = validateAndSanitizePass(deleteModalInput.value);
      if(!validation.valid){
        deleteModalErr.textContent = validation.message;
        deleteModalErr.style.display = "block";
        return;
      }
      const pass = validation.pass;
      deleteModalSubmit.disabled = true;
      deleteModalSubmit.textContent = "جارٍ التحقق من كلمة السر...";

      try {
        if(!auth || !firebase.auth){
          throw new Error("قاعدة البيانات غير مربوطة");
        }
        const cred = firebase.auth.EmailAuthProvider.credential(CFG.ADMIN_EMAIL, pass);
        if(auth.currentUser){
          await auth.currentUser.reauthenticateWithCredential(cred);
        } else {
          await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION); await auth.signInWithEmailAndPassword(CFG.ADMIN_EMAIL, pass);
        }

        if(!(await refreshAdminState(auth.currentUser))){
          throw new Error("unauthorized");
        }
        clearLockout();
        deleteModalSubmit.disabled = false;
        deleteModalSubmit.textContent = "تأكيد الحذف نهائياً";
        const actionToRun = pendingDeleteAction;
        closeDeleteModal();
        if(typeof actionToRun === "function"){
          await actionToRun();
        }
      } catch(err){
        recordFailedLogin();
        deleteModalSubmit.disabled = false;
        deleteModalSubmit.textContent = "تأكيد الحذف نهائياً";
        const lockRem = getLockoutRemaining();
        deleteModalErr.textContent = lockRem > 0
          ? `⚠️ تم حظر المحاولات مؤقتاً. يرجى الانتظار (${lockRem}) ثانية.`
          : (err && err.message === "unauthorized" ? "هذا الحساب غير مصرح له بتنفيذ الحذف." : "الرقم السري غير صحيح! تعذر إجراء الحذف.");
        deleteModalErr.style.display = "block";
        if(deleteModalInput){
          deleteModalInput.focus();
          deleteModalInput.select();
        }
      }
    });
  }

  // Mobile Navbar Drawer Toggle
  const navMobileToggle = document.getElementById("nav-mobile-toggle");
  const mainNavLinks = document.getElementById("main-nav-links");
  if(navMobileToggle && mainNavLinks){
    navMobileToggle.addEventListener("click", () => {
      const open = mainNavLinks.classList.toggle("mobile-open");
      navMobileToggle.classList.toggle("active", open);
    });
    mainNavLinks.querySelectorAll("a").forEach(a => {
      a.addEventListener("click", () => {
        mainNavLinks.classList.remove("mobile-open");
        navMobileToggle.classList.remove("active");
      });
    });
  }

  // Return to public site
  if(returnSiteBtn){
    returnSiteBtn.addEventListener("click", closeDashboard);
  }

  // Lock and logout
  if(logoutPanelBtn){
    logoutPanelBtn.addEventListener("click", () => {
      isAdmin = false; STUDENTS = []; REQUESTS = []; snaps.students = new Map(); snaps.requests = new Map();
      clearTimeout(excelSaveDebounceTimer);
      excelRows = []; currentSheetKey = "journal";
      excelSheets = { journal: { id: "journal", title: "دفتر اليوميه", rows: [] } };
      savedClientList = []; activeLedgerClient = "";
      ["kayan_journal_backup","kayan_multi_sheets_backup","kayan_clients_list"].forEach(k => { try { localStorage.removeItem(k); } catch(e){} });
      if(auth) auth.signOut();
      closeDashboard();
      showToast("تم قفل لوحة التحكم بنجاح.");
    });
  }

  // Delegated handlers keep user data out of executable inline attributes.
  document.getElementById("admin-props-tbody")?.addEventListener("change", (e) => {
    const select = e.target.closest('[data-admin-action="change-property-status"]');
    if(select) window.adminChangeStatus(select.dataset.propertyId, select.value);
  });

  document.getElementById("admin-props-tbody")?.addEventListener("click", (e) => {
    const control = e.target.closest("[data-admin-action]");
    if(!control) return;
    if(control.dataset.adminAction === "edit-property") window.adminEditProp(control.dataset.propertyId);
    if(control.dataset.adminAction === "delete-property") window.adminDeleteProp(control.dataset.propertyId);
  });

  document.getElementById("admin-students-tbody")?.addEventListener("click", (e) => {
    const control = e.target.closest("[data-admin-action]");
    if(!control) return;
    if(control.dataset.adminAction === "toggle-student-month") window.adminToggleStudentMonth(control.dataset.studentId, control.dataset.month);
    if(control.dataset.adminAction === "edit-student") window.adminEditStudent(control.dataset.studentId);
    if(control.dataset.adminAction === "delete-student") window.adminDeleteStudent(control.dataset.studentId);
  });

  // ========================================================
  // 5. BOOKING REQUESTS SYSTEM (نظام طلبات الحجز والعملاء وقاعدة البيانات)
  // ========================================================
  function getRequests(){ return REQUESTS; }
  function saveRequests(r){ REQUESTS = r; return syncTable("requests", r); }

  async function loadRequests(){
    if(!db) return;
    try {
      const user = auth && auth.currentUser;
      if(!user) throw new Error("no-auth");
      const tok = await user.getIdToken(true);
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 10000);
      let val;
      try {
        const r = await firebaseRestFetch(FB.databaseURL.replace(/\/$/, "") + "/requests.json?auth=" + encodeURIComponent(tok), { signal: ctrl.signal });
        if(!r.ok) throw new Error("rest " + r.status);
        val = await r.json() || {};
      } finally { clearTimeout(timer); }
      created["requests"] = new Map();
      REQUESTS = Object.keys(val)
        .filter(id => /^[a-zA-Z0-9_-]{1,128}$/.test(id) && val[id] && typeof val[id] === "object" && !Array.isArray(val[id]))
        .map(id => { const row = Object.assign({}, val[id]); row.id = id; created["requests"].set(id, row.createdAt || 0); return row; })
        .sort((a, b) => (created["requests"].get(b.id) - created["requests"].get(a.id)) || String(a.id).localeCompare(String(b.id)));
    } catch(e){
      console.warn("requests REST load failed, SDK fallback", e);
      REQUESTS = await fetchAll("requests");
    }
    setSnap("requests", REQUESTS);
    renderRequestsTable();
  }

  function formatDateTime(ts){
    if(!ts) return "—";
    const d = new Date(ts);
    return d.toLocaleDateString("ar-EG", { month:"short", day:"numeric", hour:"2-digit", minute:"2-digit" });
  }

  function buildRequestWhatsAppText(req, idx){
    const dStr = req.createdAt ? new Date(req.createdAt).toLocaleString("ar-EG") : "";
    const num = req.orderNum || (req.id && /^req_\d+$/.test(req.id) ? req.id.replace("req_", "") : (idx != null ? (idx + 1) : ""));
    return encodeURIComponent(
      `السلام عليكم، تفاصيل طلب حجز جديد عبر موقع كيان سيتي:\n` +
      `👤 اسم العميل: ${req.name || ""}\n` +
      `📱 الهاتف: ${req.phone || ""}\n` +
      `🏢 نوع الطلب: ${req.type || ""}\n` +
      (req.notes ? `📝 تفاصيل إضافية: ${req.notes}\n` : '') +
      (dStr ? `⏰ تاريخ الطلب: ${dStr}\n` : '') +
      (num ? `🔢 رقم الطلب: #${num}` : '')
    );
  }

  function updateRequestsBadge(){
    const badge = document.getElementById("admin-requests-badge");
    if(!badge) return;
    const newCount = REQUESTS.filter(r => !r.status || r.status === "new").length;
    if(newCount > 0){
      badge.textContent = newCount;
      badge.style.display = "inline-block";
    } else {
      badge.style.display = "none";
    }
  }

  function renderRequestsTable(){
    const tbody = document.getElementById("admin-requests-tbody");
    if(!tbody) return;
    tbody.innerHTML = "";

    const search = (document.getElementById("requests-search-box")?.value || "").toLowerCase().trim();
    const statusFilter = document.getElementById("requests-status-filter")?.value || "all";

    let filtered = REQUESTS.filter(r => {
      const matchSearch = !search ||
        String(r.name || "").toLowerCase().includes(search) ||
        String(r.phone || "").includes(search) ||
        String(r.type || "").toLowerCase().includes(search) ||
        String(r.notes || "").toLowerCase().includes(search);
      const rStatus = r.status || "new";
      const matchStatus = statusFilter === "all" || rStatus === statusFilter;
      return matchSearch && matchStatus;
    });

    const totalEl = document.getElementById("kpi-total-requests");
    const newEl = document.getElementById("kpi-new-requests");
    const contactedEl = document.getElementById("kpi-contacted-requests");
    if(totalEl) totalEl.textContent = REQUESTS.length;
    if(newEl) newEl.textContent = REQUESTS.filter(r => !r.status || r.status === "new").length;
    if(contactedEl) contactedEl.textContent = REQUESTS.filter(r => r.status === "contacted" || r.status === "booked").length;
    updateRequestsBadge();

    if(filtered.length === 0){
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:36px; color:var(--text-muted); font-size:1.05rem;">لا توجد أي طلبات واردة حالياً</td></tr>`;
      return;
    }

    filtered.forEach((req, idx) => {
      const tr = document.createElement("tr");
      const cleanPhone = (req.phone || "").replace(/[^\d]/g, "");
      const waPhone = cleanPhone.startsWith("0") ? "2" + cleanPhone : cleanPhone;
      const status = ["new","contacted","booked","cancelled"].includes(req.status) ? req.status : "new";
      const reqNum = req.orderNum || (req.id && /^req_\d+$/.test(req.id) ? req.id.replace("req_", "") : (idx + 1));
      const encodedMsg = buildRequestWhatsAppText(req, idx);
      const reqDate = req.createdAt || (created["requests"] ? created["requests"].get(req.id) : null);

      tr.innerHTML = `
        <td style="font-weight:700; color:var(--text-muted);">${idx + 1}</td>
        <td>
          <div style="font-weight:600; color:#fff; font-size:0.9rem;">${formatDateTime(reqDate)}</div>
          <span style="font-size:0.8rem; color:var(--gold-light); font-weight:700;">طلب #${esc(reqNum)}</span>
        </td>
        <td>
          <strong style="color:var(--gold-light); font-size:1rem; display:block;">${esc(req.name || "عميل")}</strong>
          <span style="font-size:0.85rem; color:#cbd7e6; font-family:monospace;" dir="ltr">${esc(req.phone || "—")}</span>
        </td>
        <td>
          <div style="font-weight:600; color:#fff; font-size:0.92rem;">${esc(req.type || "معاينة")}</div>
          ${req.notes ? `<div style="font-size:0.82rem; color:var(--text-muted); margin-top:4px;">${esc(req.notes)}</div>` : ''}
        </td>
        <td>
          <div class="team-forward-grid" style="display:flex; gap:6px; flex-wrap:wrap;">
            <a href="https://wa.me/201017006541?text=${encodedMsg}" target="_blank" rel="noopener" class="btn-sm wa" style="padding:4px 8px; font-size:0.78rem;" title="تحويل واتساب إلى م. مصطفى طلعت">
              <span>م. مصطفى</span>
            </a>
            <a href="https://wa.me/201091048919?text=${encodedMsg}" target="_blank" rel="noopener" class="btn-sm wa" style="padding:4px 8px; font-size:0.78rem;" title="تحويل واتساب إلى أ. أحمد ناصر">
              <span>أ. أحمد</span>
            </a>
            <a href="https://wa.me/201029105138?text=${encodedMsg}" target="_blank" rel="noopener" class="btn-sm wa" style="padding:4px 8px; font-size:0.78rem;" title="تحويل واتساب إلى أ. عمرو جلال">
              <span>أ. عمرو</span>
            </a>
            <a href="https://wa.me/201070451554?text=${encodedMsg}" target="_blank" rel="noopener" class="btn-sm wa" style="padding:4px 8px; font-size:0.78rem;" title="تحويل واتساب إلى أ. عمر قاسم">
              <span>أ. عمر</span>
            </a>
          </div>
        </td>
        <td>
          <select class="req-status-select status-${status}" data-req-action="change-status" data-req-id="${esc(req.id)}" style="background:rgba(255,255,255,0.08); border:1px solid var(--border-subtle); color:#fff; padding:6px 10px; border-radius:6px; font-size:0.85rem; font-family:inherit; cursor:pointer;">
            <option value="new" ${status === 'new' ? 'selected' : ''}>جديد 🔴</option>
            <option value="contacted" ${status === 'contacted' ? 'selected' : ''}>تم التواصل 🟢</option>
            <option value="booked" ${status === 'booked' ? 'selected' : ''}>تم الحجز 🟡</option>
            <option value="cancelled" ${status === 'cancelled' ? 'selected' : ''}>ملغي ⚪</option>
          </select>
        </td>
        <td>
          <div class="action-group">
            <a href="https://wa.me/${waPhone}" target="_blank" rel="noopener" class="btn-wa-sm" title="واتساب مباشر مع العميل">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
            </a>
            <a href="tel:${cleanPhone}" class="btn-tel-sm" title="اتصال هاتفي بالعميل">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            </a>
            <button class="btn-icon delete" type="button" data-req-action="delete-request" data-req-id="${esc(req.id)}" title="حذف الطلب">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  // Requests Table Listeners
  document.getElementById("admin-requests-tbody")?.addEventListener("change", async (e) => {
    const sel = e.target.closest('[data-req-action="change-status"]');
    if(!sel) return;
    const reqId = sel.dataset.reqId;
    const newStatus = sel.value;
    const list = getRequests();
    const item = list.find(r => r.id === reqId);
    if(item){
      const was = item.status;
      item.status = newStatus;
      try { await saveRequests(list); }
      catch(err){
        console.error("request status save error:", err);
        item.status = was;
        renderRequestsTable();
        showToast("⚠️ حالة الطلب ما اتحفظتش. جرّب تاني.");
        return;
      }
      updateRequestsBadge();
      showToast("تم تحديث حالة الطلب بنجاح!");
    }
  });

  document.getElementById("admin-requests-tbody")?.addEventListener("click", (e) => {
    const btn = e.target.closest('[data-req-action="delete-request"]');
    if(!btn) return;
    const reqId = btn.dataset.reqId;
    const item = getRequests().find(r => r.id === reqId);
    const label = item && item.name ? `طلب العميل "${item.name}"` : "هذا الطلب";
    requestDeleteWithPassword(`هل أنت متأكد من حذف ${label} نهائياً؟`, async () => {
      const before = getRequests().slice();
      let list = getRequests().filter(r => r.id !== reqId);
      try {
        await saveRequests(list);
        const stillThere = await readDbRecord("requests", reqId);
        if(stillThere) throw new Error("delete-not-confirmed");
      } catch(err){
        console.error("request delete error:", err);
        REQUESTS = before;
        renderRequestsTable();
        updateRequestsBadge();
        showToast("⚠️ الطلب لسه ما اتحذفش. جرّب تاني، ولو فضل كده ابعت صورة للرسالة دي.");
        return;
      }
      renderRequestsTable();
      updateRequestsBadge();
      showToast("تم حذف الطلب نهائياً بعد التحقق من كلمة السر!");
    });
  });

  document.getElementById("btn-clear-all-requests")?.addEventListener("click", () => {
    requestDeleteWithPassword("تحذير: هل أنت متأكد من مسح جميع طلبات الحجز والاستفسارات الواردة؟", async () => {
      const before = getRequests().slice();
      try {
        await saveRequests([]);
      } catch(err){
        console.error("clear requests error:", err);
        REQUESTS = before;
        renderRequestsTable();
        updateRequestsBadge();
        showToast("⚠️ المسح ما كملش. جرّب تاني.");
        return;
      }
      renderRequestsTable();
      updateRequestsBadge();
      showToast("تم مسح كافة الطلبات نهائياً!");
    });
  });

  document.getElementById("requests-search-box")?.addEventListener("input", () => renderRequestsTable());
  document.getElementById("requests-status-filter")?.addEventListener("change", () => renderRequestsTable());

  // Public Booking Form Handler
  const bookingForm = document.getElementById("booking-request-form");
  const bookingSuccessModal = document.getElementById("booking-success-modal");
  const bookingSuccessClose = document.getElementById("booking-success-close");

  if(bookingSuccessClose && bookingSuccessModal){
    bookingSuccessClose.addEventListener("click", () => {
      bookingSuccessModal.classList.remove("show");
    });
    bookingSuccessModal.addEventListener("click", (e) => {
      if(e.target === bookingSuccessModal) bookingSuccessModal.classList.remove("show");
    });
  }

  function showBookingError(message, fieldId){
    const box = document.getElementById("booking-form-error");
    if(box){ box.textContent = message; box.classList.add("show"); }
    ["booking-name","booking-phone","booking-apartment","booking-appointment"].forEach(id => document.getElementById(id)?.removeAttribute("aria-invalid"));
    if(fieldId){
      const field = document.getElementById(fieldId);
      field?.setAttribute("aria-invalid", "true");
      field?.focus();
    }
  }
  function clearBookingError(){
    const box = document.getElementById("booking-form-error");
    if(box){ box.textContent = ""; box.classList.remove("show"); }
  }
  function setBookingTab(mode){
    const isOwn = mode === "own";
    document.querySelectorAll("[data-booking-tab]").forEach(btn => {
      const active = btn.getAttribute("data-booking-tab") === mode;
      btn.setAttribute("aria-selected", active ? "true" : "false");
      btn.style.background = active ? "rgba(212,175,55,0.15)" : "transparent";
      btn.style.borderColor = active ? "var(--gold)" : "rgba(255,255,255,0.25)";
    });
    const typeEl = document.getElementById("booking-type");
    if(typeEl) typeEl.value = isOwn ? "طلب حجز تمليك" : "طلب حجز إيجار";
    const aptLabel = document.getElementById("booking-apartment-label");
    if(aptLabel) aptLabel.textContent = isOwn ? "الشقة أنهي شقة؟ *" : "إيجار لأنهي شقة؟ *";
    const apptGroup = document.getElementById("booking-appointment-group");
    if(apptGroup) apptGroup.hidden = !isOwn;
    const appt = document.getElementById("booking-appointment");
    if(appt) appt.required = isOwn;
    const notesLabel = document.getElementById("booking-notes-label");
    if(notesLabel) notesLabel.textContent = isOwn ? "ملاحظات (اختياري)" : "ملاحظة (المعاد إمتى؟)";
  }
  document.querySelectorAll("[data-booking-tab]").forEach(btn => {
    btn.addEventListener("click", () => setBookingTab(btn.getAttribute("data-booking-tab")));
  });
  if(bookingForm){
    bookingForm.addEventListener("input", clearBookingError);
    bookingForm.addEventListener("submit", async (e) => {
      clearBookingError();
      e.preventDefault();
      const submitBtn = document.getElementById("booking-submit-btn");

      // 1. فحص مصيدة البوتات الخفية (Honeypot Anti-Bot Protection)
      const hp = document.getElementById("booking-hp");
      if(hp && hp.value.trim() !== ""){
        console.warn("Spam bot submission blocked via honeypot.");
        if(submitBtn) submitBtn.disabled = false;
        localStorage.setItem("kayan_sec_last_booking_submit", String(Date.now()));
      bookingForm.reset();
        return;
      }

      // 2. نظام منع الإغراق وتكرار الطلبات (Anti-Flood / Anti-DDoS Rate Limiting)
      const LAST_REQ_KEY = "kayan_sec_last_booking_submit";
      const lastSubmit = parseInt(localStorage.getItem(LAST_REQ_KEY) || "0", 10);
      const now = Date.now();
      if(now - lastSubmit < 25000){
        const wait = Math.ceil((25000 - (now - lastSubmit)) / 1000);
        showBookingError(`يرجى الانتظار (${wait}) ثانية قبل إرسال طلب جديد.`);
        if(submitBtn) submitBtn.disabled = false;
        return;
      }

      const rawName = (document.getElementById("booking-name")?.value || "").trim();
      const rawPhone = (document.getElementById("booking-phone")?.value || "").trim();
      const rawType = (document.getElementById("booking-type")?.value || "").trim();
      const rawApartment = (document.getElementById("booking-apartment")?.value || "").trim();
      const rawAppointment = (document.getElementById("booking-appointment")?.value || "").trim();
      const rawNotes = (document.getElementById("booking-notes")?.value || "").trim();

      // 3. التحقق الأمني الصارم ومنع ثغرات XSS وحقن الأكواد البرمجية (Anti-XSS Validation)
      const xssCheck = /[<>'"`;\(\)\{\}\[\]\\]|javascript:|vbscript:|data:text\/html/i;
      if(xssCheck.test(rawName)){
        showBookingError("يرجى إدخال اسم حقيقي بدون رموز خاصة.", "booking-name");
        if(submitBtn) submitBtn.disabled = false;
        return;
      }

      const name = sanitizeInput(rawName, 60);
      if(!name || name.length < 2 || name.length > 60){
        showBookingError("يرجى إدخال اسم صحيح يتراوح بين 2 و 60 حرفاً.", "booking-name");
        if(submitBtn) submitBtn.disabled = false;
        return;
      }

      const phone = sanitizeInput(rawPhone, 20);
      const cleanPhoneDigits = phone.replace(/\D/g, "").replace(/^20(?=01\d{9}$)/, "");
      if(!/^01[0125]\d{8}$/.test(cleanPhoneDigits)){
        showBookingError("يرجى إدخال رقم موبايل مصري صحيح يبدأ بـ 01 ومكوّن من 11 رقماً.", "booking-phone");
        if(submitBtn) submitBtn.disabled = false;
        return;
      }

      const validTypes = ["طلب حجز إيجار", "طلب حجز تمليك"];
      const type = validTypes.includes(rawType) ? rawType : "طلب حجز إيجار";

      const apartment = sanitizeInput(rawApartment, 120);
      if(!apartment || apartment.length < 2){
        showBookingError("يرجى كتابة الشقة المطلوبة.", "booking-apartment");
        if(submitBtn) submitBtn.disabled = false;
        return;
      }
      let appointmentText = "";
      if(type === "طلب حجز تمليك"){
        const apptDate = rawAppointment ? new Date(rawAppointment) : null;
        if(!apptDate || isNaN(apptDate.getTime())){
          showBookingError("يرجى تحديد معاد المعاينة.", "booking-appointment");
          if(submitBtn) submitBtn.disabled = false;
          return;
        }
        appointmentText = apptDate.toLocaleString("ar-EG");
      }

      // تعقيم الملاحظات من أي وسوم HTML أو بروتوكولات خبيثة نهائياً
      const notes = sanitizeInput(
        "الشقة: " + apartment +
        (appointmentText ? " | المعاد: " + appointmentText : "") +
        (rawNotes ? " | " + rawNotes : ""), 400);

      if(submitBtn){
        submitBtn.disabled = true;
        submitBtn.textContent = "جارٍ حفظ وإرسال الطلب...";
      }

      const reqNum = Date.now();
      const reqId = "req_" + reqNum + "_" + Math.random().toString(36).slice(2, 8);
      const reqData = {
        id: reqId,
        orderNum: reqNum,
        name: name,
        phone: cleanPhoneDigits,
        type: type,
        notes: notes,
        status: "new",
        createdAt: Date.now()
      };

      try {
        const legacyType = type === "طلب حجز تمليك" ? "شراء واستثمار وحدات" : "معاينة وحجز شقة مفروشة";
        const legacyData = { ...reqData, type: legacyType, notes: ("[" + type + "] " + notes).slice(0, 400) };
        const withTimeout = (promise, ms) => Promise.race([promise, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);
        const restWrite = async (data) => {
          const base = (FB.databaseURL || "").replace(/\/$/, "");
          if(!base) throw new Error("database-unavailable");
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 10000);
          try {
            const r = await firebaseRestFetch(base + "/requests/" + encodeURIComponent(reqId) + ".json", {
              method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data), signal: ctrl.signal
            });
            if(!r.ok) throw new Error("rest " + r.status);
          } finally { clearTimeout(timer); }
        };
        let saved = false;
        // الحفظ المباشر أولاً: اتصال Firebase SDK ممكن يعلّق على الموبايل ويوقف الزر على «جارٍ الحفظ»
        try { await restWrite(reqData); saved = true; }
        catch(e1){
          try { await restWrite(legacyData); saved = true; }
          catch(e2){
            if(db){
              try { await withTimeout(db.ref("requests/" + reqId).set(reqData), 8000); saved = true; }
              catch(e3){ try { await withTimeout(db.ref("requests/" + reqId).set(legacyData), 8000); saved = true; } catch(e4){} }
            }
          }
        }
        if(!saved) throw new Error("database-unavailable");
      } catch(err){
        console.warn("Failed to write request to db:", err);
        if(submitBtn){ submitBtn.disabled = false; submitBtn.textContent = "إرسال طلب الحجز فوراً"; }
        showBookingError("تعذر حفظ الطلب الآن. حاول مرة أخرى، أو تواصل معنا مباشرة عبر واتساب.");
        return;
      }

      const encodedMsg = encodeURIComponent(
        `السلام عليكم، تفاصيل طلب حجز جديد عبر موقع كيان سيتي:\n` +
        `👤 الاسم: ${name}\n` +
        `📱 الهاتف: ${phone}\n` +
        `🏢 نوع الطلب: ${type}\n` +
        (notes ? `📝 تفاصيل إضافية: ${notes}\n` : '') +
        `🔢 رقم الطلب: #${reqNum}`
      );

      const team1 = document.getElementById("wa-send-company");
      if(team1) team1.href = `https://wa.me/201035418443?text=${encodedMsg}`;

      const reqIdEl = document.getElementById("success-req-id");
      if(reqIdEl) reqIdEl.textContent = `رقم الطلب: #${reqNum}`;

      if(submitBtn){
        submitBtn.disabled = false;
        submitBtn.textContent = "إرسال طلب الحجز فوراً";
      }

      localStorage.setItem("kayan_sec_last_booking_submit", String(Date.now()));
      bookingForm.reset();
      setBookingTab("rent");
      if(isAdmin) loadRequests().catch(() => {});

      if(bookingSuccessModal){
        bookingSuccessModal.classList.add("show");
      } else {
        alert(`تم استلام طلبك بنجاح برقم (#${reqNum})! سيتواصل معك فريق الإدارة فوراً.`);
      }
    });
  }

  // Initialize
  renderPublicAd();
  renderPublicProperties("all");
  if(db){
    auth.onAuthStateChanged(async user => {
      await refreshAdminState(user);
      if(isAdmin){ await Promise.allSettled([loadStudents(), loadRequests()]); }
    });
    // استماع لحظي لتحديثات الإعلان ليعمل على الفور بدون تأخير
    db.ref("settings/ad_banner").on("value", snapshot => {
      const val = snapshot.val();
      if(val){
        AD = (val.value && typeof val.value === "object") ? val.value : (val.text !== undefined ? val : EMPTY_AD);
      } else {
        AD = EMPTY_AD;
      }
      try { localStorage.setItem("kayan_ad_banner", JSON.stringify(AD)); } catch(e){}
      renderPublicAd();
      if(isAdmin) loadAdminAd();
    });
    loadPublic();
  } else {
    loaded = true;
    renderPublicProperties();
    console.warn("Kayan: قاعدة البيانات غير مربوطة — املأ KAYAN_CONFIG.FIREBASE في أول السكريبت.");
  }


  // ========================================================
  // ========================================================
  // ========================================================
  // ========================================================
  // ========================================================
  // 7. AUTHENTIC EXCEL SPREADSHEET (دفتر اليومية - واجهة إكسيل)
  // ========================================================
  const excelTableBody = document.getElementById("excel-table-body");
  const excelNameBox = document.getElementById("excel-name-box");
  const excelFormulaInput = document.getElementById("excel-formula-input");
  const excelFxCancel = document.getElementById("excel-fx-cancel");
  const excelFxConfirm = document.getElementById("excel-fx-confirm");
  const excelAutosaveBadge = document.getElementById("excel-autosave-badge");
  const excelBtnAddRow = document.getElementById("excel-btn-add-row");
  const excelBtnSaveNow = document.getElementById("excel-btn-save-now");
  const excelBtnExport = document.getElementById("excel-btn-export");
  const excelBtnDelActive = document.getElementById("excel-btn-del-active");
  const excelSearchInput = document.getElementById("excel-search-input");
  const excelTabAddSheet = document.getElementById("excel-tab-add-sheet");
  const excelSheetTabs = document.getElementById("excel-sheet-tabs");

  // KPI Elements
  const journalKpiCount = document.getElementById("journal-kpi-count");
  const journalKpiInflow = document.getElementById("journal-kpi-inflow");
  const journalKpiOutflow = document.getElementById("journal-kpi-outflow");
  const journalKpiCommissions = document.getElementById("journal-kpi-commissions");
  const journalKpiNet = document.getElementById("journal-kpi-net");

  // Status Bar Elements
  const excelStatusCount = document.getElementById("excel-status-count");
  const excelStatusSumAmount = document.getElementById("excel-status-sum-amount");
  const excelStatusSumCommission = document.getElementById("excel-status-sum-commission");
  const excelStatusNet = document.getElementById("excel-status-net");

  const EXCEL_COLUMNS = [
    { key: "date", letter: "A", name: "تاريخ", width: "115px", type: "text", className: "date-input" },
    { key: "ref", letter: "B", name: "رقم الحركة", width: "95px", type: "text", className: "ref-input" },
    { key: "commission", letter: "C", name: "اسم الموظف", width: "150px", type: "text", list: "excel-staff-options" },
    { key: "amount", letter: "D", name: "حضور", width: "150px", type: "text", list: "excel-attendance-options", className: "amount-input" },
    { key: "details", letter: "E", name: "تفاصيل الحركة", width: "230px", type: "text" },
    { key: "client", letter: "F", name: "اسم العميل", width: "160px", type: "text", list: "excel-client-options" },
    { key: "region", letter: "G", name: "موجه لـ (السادة الموظفين)", width: "180px", type: "text", list: "excel-staff-options" },
    { key: "name", letter: "H", name: "المنطقة", width: "140px", type: "text", list: "excel-region-options" },
    { key: "type", letter: "I", name: "نوع الحركة", width: "130px", type: "text", list: "excel-type-options" }
  ];

  let excelRows = [];
  let excelActivePos = { rowIdx: 0, colIdx: 0, key: "date" };
  let excelSaveDebounceTimer = null;
  let excelFilterQuery = "";
  let excelLoaded = false;

  created.journal = new Map();

  // إنشاء صف نظيف تماماً بدون أي بيانات افتراضية نهائياً
  function makeDefaultRow(rowNum){
    return {
      id: "j_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6),
      ref: String(rowNum),
      date: "",
      type: "",
      name: "",
      region: "",
      client: "",
      details: "",
      amount: "",
      commission: "",
      updatedAt: new Date().toISOString()
    };
  }

  async function loadJournal(){
    if(!isAdmin) return;
    excelRows = [];
    if(db){
      let loadedFromRest = false;
      try {
        const user = auth && auth.currentUser;
        const base = (FB.databaseURL || "").replace(/\/$/, "");
        if(user && base){
          const tok = await user.getIdToken(false).catch(() => "");
          if(tok){
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), 10000);
            try {
              const r = await firebaseRestFetch(base + "/journal_entries.json?auth=" + encodeURIComponent(tok), { signal: ctrl.signal, cache: "no-store" });
              if(!r.ok) throw new Error("rest " + r.status);
              const val = await r.json();
              if(val && typeof val === "object"){
                Object.keys(val).forEach(k => {
                  const row = val[k];
                  if(row && typeof row === "object" && k !== "j_init_1" && row.name !== "حجز وحدة سكنية VIP"){
                    excelRows.push({ id: k, ...row });
                  }
                });
              }
              loadedFromRest = true;
            } finally { clearTimeout(timer); }
          }
        }
      } catch(err){
        console.warn("journal REST load failed, SDK fallback:", err);
      }
      if(!loadedFromRest){
        try {
          const snap = await Promise.race([
            db.ref("journal_entries").once("value"),
            new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 10000))
          ]);
          if(snap && snap.exists()){
            snap.forEach(child => {
              const val = child.val();
              // تصفية أي عينات تجريبية قديمة
              if(val && typeof val === "object" && child.key !== "j_init_1" && val.name !== "حجز وحدة سكنية VIP"){
                excelRows.push({ id: child.key, ...val });
              }
            });
          }
        } catch(err){
          console.warn("Could not read journal from Firebase:", err);
        }
      }
    }

    if(excelRows.length === 0){
      const raw = localStorage.getItem("kayan_journal_backup");
      if(raw){
        try {
          const arr = JSON.parse(raw);
          if(Array.isArray(arr) && arr.length > 0){
            // تصفية أي عينات تجريبية قديمة مخزنة محلياً
            excelRows = arr.filter(r => r.id !== "j_init_1" && r.name !== "حجز وحدة سكنية VIP");
          }
        } catch(e){}
      }
    }

    // تصفية نهائية لأي صف افتراضي
    excelRows = excelRows.filter(r => r.id !== "j_init_1" && r.name !== "حجز وحدة سكنية VIP" && r.client !== "أحمد محمود سالم");

    // تجهيز 15 صفاً نظيفاً فارغاً تماماً للكتابة المباشرة
    while(excelRows.length < 15){
      excelRows.push(makeDefaultRow(excelRows.length + 1));
    }

    excelLoaded = true;
    syncCreatedJournalMap();
    persistJournalLocal();
    initMultiSheets(excelRows);
    // الشيتات المخصصة محفوظة في القاعدة أيضاً حتى لا تضيع عند تغيير الجهاز
    if(db){
      try {
        const snap2 = await Promise.race([
          db.ref("journal_custom_sheets").once("value"),
          new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 10000))
        ]);
        const val = snap2 && snap2.val();
        if(val && typeof val === "object"){
          Object.keys(val).forEach(k => {
            if(/^[a-zA-Z0-9_-]{1,64}$/.test(k) && k !== "journal" && k !== "__proto__" && k !== "constructor" && k !== "prototype" && val[k] && Array.isArray(val[k].rows)){
              const rows = val[k].rows.filter(r => r && typeof r === "object");
              while(rows.length < 15) rows.push(makeDefaultRow(rows.length + 1));
              excelSheets[k] = { id: k, title: String(val[k].title || k), rows };
            }
          });
          renderSheetTabsBar();
        }
      } catch(err){ console.warn("Could not read custom sheets:", err); }
    }
  }

  function syncCreatedJournalMap(){
    created.journal.clear();
    excelRows.forEach(row => {
      if(hasRowData(row)){
        created.journal.set(row.id, row);
      }
    });
  }

  function hasRowData(row){
    if(!row) return false;
    // أي خانة مكتوبة (غير رقم الحركة التلقائي) تعني صفاً حقيقياً يجب حفظه
    return ["date","commission","amount","details","client","region","name","type"]
      .some(k => row[k] !== undefined && row[k] !== null && String(row[k]).trim() !== "" && String(row[k]).trim() !== "0");
  }

  function persistJournalLocal(){
    if(!isAdmin) return;
    const rows = (typeof excelSheets !== "undefined" && excelSheets.journal && excelSheets.journal.rows)
      ? excelSheets.journal.rows : excelRows;
    try {
      localStorage.setItem("kayan_journal_backup", JSON.stringify(rows));
    } catch(e){}
  }

  function scheduleExcelAutoSave(){
    if(excelAutosaveBadge){
      excelAutosaveBadge.textContent = "🟡 جاري الحفظ...";
      excelAutosaveBadge.style.color = "#fef08a";
    }
    clearTimeout(excelSaveDebounceTimer);
    excelSaveDebounceTimer = setTimeout(async () => {
      excelSaveDebounceTimer = null;
      await saveExcelData();
    }, 500);
  }

  async function writeJournalRows(rows){
    if(!db) throw new Error("database-unavailable");
    const payload = {};
    rows.forEach(row => {
      if(row.id && hasRowData(row)){
        payload[row.id] = {
          ref: row.ref || "",
          date: row.date || "",
          type: row.type || "",
          name: row.name || "",
          region: row.region || "",
          client: row.client || "",
          details: row.details || "",
          // حفظ الحضور/المبلغ نصاً حتى لا تضيع قيم مثل "حاضر" أو "غائب" عند الحفظ
          amount: row.amount === undefined || row.amount === null ? "" : String(row.amount),
          // خانة الموظف نصاً، لا تُحوَّل لرقم حتى لا تضيع
          commission: row.commission === undefined || row.commission === null ? "" : String(row.commission),
          updatedAt: new Date().toISOString()
        };
      }
    });
    await Promise.race([
      db.ref("journal_entries").set(payload),
      new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 20000))
    ]);
  }

  async function saveExcelData(showToastMsg = false){
    if(!isAdmin) return false;
    if(excelSheets[currentSheetKey]){
      excelSheets[currentSheetKey].rows = excelRows;
    }
    syncCreatedJournalMap();
    persistJournalLocal();
    try {
      // دفتر اليومية وحده يُكتب في journal_entries؛ الشيتات المخصصة لا تكتب فوقه
      if(currentSheetKey === "journal") await writeJournalRows(excelRows);
      await persistAllSheets();
    } catch(err){
      console.error("Firebase journal save error:", err);
      if(excelAutosaveBadge){
        excelAutosaveBadge.textContent = "🔴 الحفظ ما تمش — جرّب تاني";
        excelAutosaveBadge.style.color = "#fca5a5";
      }
      if(showToastMsg) showToast("⚠️ دفتر اليومية ما اتحفظش. جرّب تاني.");
      return false;
    }
    if(excelAutosaveBadge){
      excelAutosaveBadge.textContent = "🟢 تم الحفظ تلقائياً";
      excelAutosaveBadge.style.color = "#ffffff";
    }
    if(showToastMsg){
      showToast("تم حفظ جميع خلايا دفتر اليومية بنجاح 💾");
    }
    return true;
  }

  function isPaymentType(type){
    const t = String(type || "").trim();
    if(t.includes("سداد تأمين")) return false; // رد التأمين يُحسب منصرفاً وليس تحصيلاً من العميل
    return t.includes("تحصيل") || t.includes("إيراد") || t.includes("سداد") || t.includes("دفعة") || t.includes("مستلم");
  }
  function isExpenseType(type){
    const t = String(type || "").trim();
    return t.includes("مصروف") || t.includes("سداد تأمين") || t.includes("سحب") || t.includes("سباكة") || t.includes("نظافة") || t.includes("كهرباء") || t.includes("صيانة");
  }

  function recalcExcelStats(){
    let totalInflow = 0;
    let totalOutflow = 0;
    let totalCommissions = 0;
    let staffRows = 0;
    let validCount = 0;

    excelRows.forEach(row => {
      const amt = parseNum(row.amount);
      const commRaw = String(row.commission == null ? "" : row.commission).trim();
      if(commRaw){
        if(/^-?\d+(?:\.\d+)?$/.test(commRaw)) totalCommissions += parseFloat(commRaw);
        else staffRows++;
      }
      if(isExpenseType(row.type)){
        totalOutflow += amt;
      } else {
        totalInflow += amt;
      }
      if(hasRowData(row)){
        validCount++;
      }
    });

    const net = totalInflow - totalOutflow;
    const commText = totalCommissions > 0
      ? totalCommissions.toLocaleString("ar-EG") + " ج.م"
      : (staffRows > 0 ? `${staffRows} حركة بموظف` : "0 ج.م");

    if(journalKpiCount) journalKpiCount.textContent = validCount;
    if(journalKpiInflow) journalKpiInflow.textContent = totalInflow.toLocaleString("ar-EG") + " ج.م";
    if(journalKpiOutflow) journalKpiOutflow.textContent = totalOutflow.toLocaleString("ar-EG") + " ج.م";
    if(journalKpiCommissions) journalKpiCommissions.textContent = commText;
    if(journalKpiNet){
      journalKpiNet.textContent = net.toLocaleString("ar-EG") + " ج.م";
      journalKpiNet.style.color = net >= 0 ? "var(--cyan)" : "#ef4444";
    }

    if(excelStatusCount) excelStatusCount.textContent = `العدد (COUNT): ${validCount}`;
    if(excelStatusSumAmount) excelStatusSumAmount.textContent = `إجمالي المقبوضات (SUM): ${totalInflow.toLocaleString("ar-EG")} ج.م`;
    if(excelStatusSumCommission) excelStatusSumCommission.textContent = totalCommissions > 0 ? `مجموع العمولات (SUM): ${commText}` : `حركات الموظفين: ${staffRows}`;
    if(excelStatusNet){
      excelStatusNet.textContent = `صافي الصندوق: ${net.toLocaleString("ar-EG")} ج.م`;
      excelStatusNet.style.color = net >= 0 ? "#f7e7b4" : "#fca5a5";
    }
  }

  function renderExcelGrid(){
    if(!excelTableBody) return;
    if(excelSheets[currentSheetKey]){
      excelRows = excelSheets[currentSheetKey].rows;
    }
    if(excelRows.length === 0){
      while(excelRows.length < 15){
        excelRows.push(makeDefaultRow(excelRows.length + 1));
      }
    }
    excelTableBody.innerHTML = "";

    const query = excelFilterQuery.trim().toLowerCase();

    excelRows.forEach((row, rIdx) => {
      if(query){
        const haystack = `${row.ref || ""} ${row.date || ""} ${row.type || ""} ${row.name || ""} ${row.region || ""} ${row.client || ""} ${row.details || ""} ${row.amount || ""} ${row.commission || ""}`.toLowerCase();
        if(!haystack.includes(query)) return;
      }

      const tr = document.createElement("tr");
      tr.setAttribute("data-row-idx", rIdx);

      // 1. Row Header (# number)
      const tdRowHeader = document.createElement("td");
      tdRowHeader.className = "excel-row-header";
      tdRowHeader.setAttribute("data-row-idx", rIdx);
      tdRowHeader.textContent = rIdx + 1;
      tr.appendChild(tdRowHeader);

      // 2. Data Cells A-I
      EXCEL_COLUMNS.forEach((col, cIdx) => {
        const td = document.createElement("td");
        td.style.width = col.width;

        const input = document.createElement("input");
        input.type = col.type || "text";
        input.className = `excel-cell-input ${col.className || ""}`;
        input.setAttribute("data-row", rIdx);
        input.setAttribute("data-col", cIdx);
        input.setAttribute("data-key", col.key);
        if(col.list) input.setAttribute("list", col.list);
        if(col.type === "number") input.setAttribute("step", "any");
        input.value = (row[col.key] !== undefined && row[col.key] !== null) ? row[col.key] : "";
        input.autocomplete = "off";

        // Focus event
        input.onfocus = () => {
          excelActivePos = { rowIdx: rIdx, colIdx: cIdx, key: col.key };
          highlightExcelHeaders(rIdx, cIdx);
          if(excelNameBox) excelNameBox.textContent = `${col.letter}${rIdx + 1}`;
          if(excelFormulaInput) excelFormulaInput.value = input.value;
        };

        // Live input event
        input.oninput = () => {
          row[col.key] = input.value;
          row.updatedAt = new Date().toISOString();
          if(excelFormulaInput && excelActivePos.rowIdx === rIdx && excelActivePos.colIdx === cIdx){
            excelFormulaInput.value = input.value;
          }
          recalcExcelStats();
          scheduleExcelAutoSave();
        };

        // Keyboard navigation
        input.onkeydown = (e) => {
          if(e.key === "Enter"){
            e.preventDefault();
            if(e.shiftKey){
              focusExcelCell(rIdx - 1, cIdx);
            } else {
              if(rIdx === excelRows.length - 1){
                addExcelRow(false);
              }
              focusExcelCell(rIdx + 1, cIdx);
            }
          } else if(e.key === "Tab"){
            if(e.shiftKey){
              if(cIdx > 0){
                e.preventDefault();
                focusExcelCell(rIdx, cIdx - 1);
              } else if(rIdx > 0){
                e.preventDefault();
                focusExcelCell(rIdx - 1, EXCEL_COLUMNS.length - 1);
              }
            } else {
              if(cIdx < EXCEL_COLUMNS.length - 1){
                e.preventDefault();
                focusExcelCell(rIdx, cIdx + 1);
              } else {
                e.preventDefault();
                if(rIdx === excelRows.length - 1){
                  addExcelRow(false);
                }
                focusExcelCell(rIdx + 1, 0);
              }
            }
          } else if(e.key === "ArrowDown" && (input.selectionStart === input.value.length || input.type === "number")){
            if(rIdx < excelRows.length - 1){
              focusExcelCell(rIdx + 1, cIdx);
            }
          } else if(e.key === "ArrowUp" && (input.selectionStart === 0 || input.type === "number")){
            if(rIdx > 0){
              focusExcelCell(rIdx - 1, cIdx);
            }
          }
        };

        td.appendChild(input);
        tr.appendChild(td);
      });

      // 3. Delete Row Button Column (يتطلب باسورد)
      const tdDel = document.createElement("td");
      tdDel.style.width = "50px";
      const delBtn = document.createElement("button");
      delBtn.className = "excel-row-del-btn";
      delBtn.innerHTML = "🔒 🗑️";
      delBtn.title = `حذف الصف رقم ${rIdx + 1} (يتطلب الرقم السري)`;
      delBtn.type = "button";
      delBtn.onclick = () => deleteExcelRow(rIdx);
      tdDel.appendChild(delBtn);
      tr.appendChild(tdDel);

      excelTableBody.appendChild(tr);
    });

    recalcExcelStats();
  }

  function highlightExcelHeaders(rIdx, cIdx){
    document.querySelectorAll(".excel-col-header").forEach(th => th.classList.remove("col-active"));
    document.querySelectorAll(".excel-row-header").forEach(td => td.classList.remove("row-active"));
    const activeColHeader = document.querySelector(`.excel-col-header[data-col="${cIdx}"]`);
    if(activeColHeader) activeColHeader.classList.add("col-active");
    const activeRowHeader = document.querySelector(`.excel-row-header[data-row-idx="${rIdx}"]`);
    if(activeRowHeader) activeRowHeader.classList.add("row-active");
  }

  function focusExcelCell(rIdx, cIdx){
    if(rIdx < 0 || rIdx >= excelRows.length) return;
    if(cIdx < 0 || cIdx >= EXCEL_COLUMNS.length) return;
    const target = document.querySelector(`.excel-cell-input[data-row="${rIdx}"][data-col="${cIdx}"]`);
    if(target){
      target.focus();
      if(target.select && target.type !== "number") target.select();
    }
  }

  function addExcelRow(autoFocus = true){
    const newRowNum = excelRows.length + 1;
    const newRow = makeDefaultRow(newRowNum);
    excelRows.push(newRow);
    renderExcelGrid();
    scheduleExcelAutoSave();
    if(autoFocus){
      setTimeout(() => {
        focusExcelCell(excelRows.length - 1, 0);
      }, 50);
    }
  }

  function deleteExcelRow(rIdx){
    if(rIdx < 0 || rIdx >= excelRows.length) return;
    const row = excelRows[rIdx];
    const confirmName = row.name || row.client || `حركة رقم (${row.ref || (rIdx + 1)})`;
    const deletePrompt = `هل أنت متأكد من حذف ${confirmName} نهائياً من دفتر اليومية؟ أدخل كلمة السر لتأكيد الحذف:`;

    if(typeof requestDeleteWithPassword === "function"){
      requestDeleteWithPassword(deletePrompt, async () => {
        await executeDeleteRow(rIdx);
      });
    } else {
      if(!confirm(deletePrompt)) return;
      executeDeleteRow(rIdx);
    }
  }

  async function executeDeleteRow(rIdx){
    if(rIdx < 0 || rIdx >= excelRows.length) return;
    clearTimeout(excelSaveDebounceTimer);
    const before = excelRows.slice();
    excelRows.splice(rIdx, 1);
    if(excelRows.length === 0){
      excelRows.push(makeDefaultRow(1));
    }
    excelRows.forEach((r, idx) => {
      if(/^\d+$/.test(r.ref || "")){
        r.ref = String(idx + 1);
      }
    });
    renderExcelGrid();
    const ok = await saveExcelData();
    if(!ok){
      excelRows = before;
      if(excelSheets[currentSheetKey]) excelSheets[currentSheetKey].rows = excelRows;
      renderExcelGrid();
      showToast("⚠️ الصف لسه ما اتحذفش. جرّب تاني.");
      return;
    }
    showToast("تم حذف الحركة بنجاح بعد التحقق من كلمة السر 🗑️");
  }

  // Two-way Formula Bar Binding
  if(excelFormulaInput){
    excelFormulaInput.oninput = () => {
      const { rowIdx, colIdx, key } = excelActivePos;
      if(rowIdx >= 0 && rowIdx < excelRows.length){
        excelRows[rowIdx][key] = excelFormulaInput.value;
        const cellInput = document.querySelector(`.excel-cell-input[data-row="${rowIdx}"][data-col="${colIdx}"]`);
        if(cellInput){
          cellInput.value = excelFormulaInput.value;
        }
        recalcExcelStats();
        scheduleExcelAutoSave();
      }
    };
  }

  if(excelFxConfirm){
    excelFxConfirm.onclick = () => {
      saveExcelData(true);
    };
  }

  if(excelFxCancel){
    excelFxCancel.onclick = () => {
      renderExcelGrid();
      showToast("تم إلغاء التعديل غير المحفوظ");
    };
  }

  // Buttons Event Handlers
  if(excelBtnAddRow) excelBtnAddRow.onclick = () => addExcelRow(true);
  if(excelTabAddSheet) excelTabAddSheet.onclick = () => addNewExcelSheet();

  if(excelBtnSaveNow){
    excelBtnSaveNow.onclick = () => saveExcelData(true);
  }

  if(excelBtnDelActive){
    excelBtnDelActive.onclick = () => {
      if(excelActivePos && typeof excelActivePos.rowIdx === "number"){
        deleteExcelRow(excelActivePos.rowIdx);
      }
    };
  }

  if(excelSearchInput){
    excelSearchInput.oninput = () => {
      excelFilterQuery = excelSearchInput.value;
      renderExcelGrid();
    };
  }

  // Export to Excel / CSV with UTF-8 BOM
  if(excelBtnExport){
    excelBtnExport.onclick = () => {
      const activeRows = excelRows.filter(r => hasRowData(r));
      if(activeRows.length === 0){
        showToast("لا توجد بيانات مسجلة في الإكسيل لتصديرها");
        return;
      }
      const headers = ["تاريخ", "رقم الحركة", "اسم الموظف", "حضور", "تفاصيل الحركة", "اسم العميل", "موجه لـ (السادة الموظفين)", "المنطقة", "نوع الحركة"];
      const lines = activeRows.map(r => [
        csvCell(r.date || ""),
        csvCell(r.ref || ""),
        csvCell(r.commission || ""),
        csvCell(r.amount || 0),
        csvCell(r.details || ""),
        csvCell(r.client || ""),
        csvCell(r.region || ""),
        csvCell(r.name || ""),
        csvCell(r.type || "")
      ]);

      const csvText = "\uFEFF" + [headers.join(","), ...lines.map(l => l.join(","))].join("\r\n");
      const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `دفتر_اليوميه_كيان_عقارات_${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(a.href);
      showToast("تم تصدير ملف الإكسيل بنجاح 📥");
    };
  }

  // Backward compatibility alias
  function renderJournalTable(){
    excelFilterQuery = "";
    if(excelSearchInput) excelSearchInput.value = "";
    if(excelSheetTabs){
      excelSheetTabs.querySelectorAll(".excel-tab-item").forEach(t => t.classList.remove("active-sheet"));
      const jTab = excelSheetTabs.querySelector('.excel-tab-item[data-sheet="journal"]');
      if(jTab) jTab.classList.add("active-sheet");
    }
    renderExcelGrid();
  }


  // ========================================================
  // 8. MULTI-SHEET ENGINE & CLIENT STATEMENTS (كشوف حسابات العملاء التلقائية)
  // ========================================================
  const escapeHtml = typeof esc === 'function' ? esc : (s => s ? String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') : '');
  let currentSheetKey = "journal";
  let excelSheets = {
    "journal": { id: "journal", title: "دفتر اليوميه", rows: [] }
  };
  let savedClientList = [];

  // تحميل الشيتات المتعددة وعزلها تماماً
  function initMultiSheets(initialJournalRows){
    if(!isAdmin) return;
    excelSheets["journal"] = {
      id: "journal",
      title: "دفتر اليوميه",
      rows: initialJournalRows && initialJournalRows.length > 0 ? initialJournalRows : excelRows
    };

    // استرجاع الشيتات الإضافية المخزنة محلياً إن وجدت
    try {
      const stored = localStorage.getItem("kayan_multi_sheets_backup");
      if(stored){
        const parsed = JSON.parse(stored);
        if(parsed && typeof parsed === "object"){
          Object.keys(parsed).forEach(k => {
            if(/^[a-zA-Z0-9_-]{1,64}$/.test(k) && k !== "journal" && k !== "__proto__" && k !== "constructor" && k !== "prototype" && parsed[k] && Array.isArray(parsed[k].rows)){
              excelSheets[k] = parsed[k];
            }
          });
        }
      }
    } catch(e){}

    // استرجاع قائمة العملاء
    try {
      const storedClients = localStorage.getItem("kayan_clients_list");
      if(storedClients){
        const cl = JSON.parse(storedClients);
        if(Array.isArray(cl)) savedClientList = Array.from(new Set([...savedClientList, ...cl]));
      }
    } catch(e){}

    renderSheetTabsBar();
    updateClientOptionsDatalist();
  }

  // حفظ جميع الشيتات المنفصلة
  function persistAllSheets(){
    if(!isAdmin) return;
    try {
      localStorage.setItem("kayan_multi_sheets_backup", JSON.stringify(excelSheets));
      localStorage.setItem("kayan_clients_list", JSON.stringify(savedClientList));
    } catch(e){}

    if(!db) return Promise.reject(new Error("database-unavailable"));
    const payload = {};
    Object.keys(excelSheets).forEach(k => {
      if(k !== "journal"){
        payload[k] = {
          title: excelSheets[k].title,
          rows: (excelSheets[k].rows || []).filter(r => hasRowData(r))
        };
      }
    });
    return Promise.race([
      db.ref("journal_custom_sheets").set(payload),
      new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 20000))
    ]);
  }

  // التبديل بين الشيتات المنفصلة
  function switchToSheet(sheetId){
    if(!excelSheets[sheetId]) return;
    // حفظ بيانات الشيت الحالي وتفريغ أي حفظ مؤجل قبل الانتقال حتى لا تضيع آخر التعديلات
    if(excelSheets[currentSheetKey]){
      excelSheets[currentSheetKey].rows = excelRows;
    }
    if(excelSaveDebounceTimer){
      clearTimeout(excelSaveDebounceTimer);
      excelSaveDebounceTimer = null;
      saveExcelData(false);
    }

    currentSheetKey = sheetId;
    excelRows = excelSheets[sheetId].rows || [];

    // التأكد من وجود 15 صفاً
    while(excelRows.length < 15){
      excelRows.push(makeDefaultRow(excelRows.length + 1));
    }
    excelSheets[sheetId].rows = excelRows;

    excelFilterQuery = "";
    if(excelSearchInput) excelSearchInput.value = "";
    excelActivePos = { rowIdx: 0, colIdx: 0, key: "date" };

    renderSheetTabsBar();
    renderExcelGrid();
    showToast(`تم فتح شيت: ${excelSheets[sheetId].title} 📄`);
  }

  // إضافة شيت جديد مستقل تماماً
  function addNewExcelSheet(customTitle){
    const title = customTitle || prompt("أدخل اسم ورقة العمل الجديدة (مثال: يومية 6-11 أو مصاريف...):");
    if(!title || !title.trim()) return;

    const sheetId = "sheet_" + Date.now();
    const newRows = [];
    while(newRows.length < 15){
      newRows.push(makeDefaultRow(newRows.length + 1));
    }

    excelSheets[sheetId] = {
      id: sheetId,
      title: title.trim(),
      rows: newRows
    };

    persistAllSheets().catch(err => { console.error("add sheet save error:", err); showToast("⚠️ الشيت الجديد ما اتحفظش في قاعدة البيانات."); });
    switchToSheet(sheetId);
  }

  // حذف شيت مخصص
  function deleteExcelSheet(sheetId){
    if(sheetId === "journal"){
      showToast("لا يمكن حذف دفتر اليومية الرئيسي!");
      return;
    }
    if(!confirm(`هل أنت متأكد من حذف ورقة العمل (${excelSheets[sheetId]?.title}) نهائياً؟`)) return;

    const removed = excelSheets[sheetId];
    delete excelSheets[sheetId];
    persistAllSheets().catch(err => {
      console.error("delete sheet error:", err);
      excelSheets[sheetId] = removed;
      renderSheetTabsBar();
      showToast("⚠️ الشيت ما اتحذفش من قاعدة البيانات. جرّب تاني.");
    });
    switchToSheet("journal");
  }

  // رسم وتحديث شريط التبويبات السفلي
  function renderSheetTabsBar(){
    if(!excelSheetTabs) return;
    excelSheetTabs.innerHTML = "";

    // 1. زر شيت دفتر اليومية الرئيسي
    const jTab = document.createElement("button");
    jTab.type = "button";
    jTab.className = "excel-tab-item" + (currentSheetKey === "journal" ? " active-sheet" : "");
    jTab.setAttribute("data-sheet", "journal");
    jTab.innerHTML = `<span>📊 دفتر اليوميه</span>`;
    jTab.onclick = () => switchToSheet("journal");
    excelSheetTabs.appendChild(jTab);

    // 2. زر كشوف حسابات العملاء المباشر
    const cTab = document.createElement("button");
    cTab.type = "button";
    cTab.className = "excel-tab-item";
    cTab.style.background = "rgba(212,175,55,0.18)";
    cTab.style.borderColor = "var(--gold)";
    cTab.style.color = "#b45309";
    cTab.innerHTML = `<span>👤 كشوف حسابات العملاء</span>`;
    cTab.onclick = () => openClientLedger();
    excelSheetTabs.appendChild(cTab);

    // 3. الشيتات المخصصة المستقلة
    Object.keys(excelSheets).forEach(k => {
      if(k === "journal") return;
      const sheet = excelSheets[k];
      const sTab = document.createElement("button");
      sTab.type = "button";
      sTab.className = "excel-tab-item" + (currentSheetKey === k ? " active-sheet" : "");
      sTab.setAttribute("data-sheet", k);
      sTab.innerHTML = `<span>📄 ${escapeHtml(sheet.title)}</span> <span style="font-size:10px; margin-right:4px; opacity:0.6;" title="حذف الشيت">✕</span>`;
      sTab.onclick = (e) => {
        if(e.target && e.target.textContent === "✕"){
          e.stopPropagation();
          deleteExcelSheet(k);
        } else {
          switchToSheet(k);
        }
      };
      excelSheetTabs.appendChild(sTab);
    });

    // 4. زر إضافة شيت جديد (+)
    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "excel-tab-add-btn";
    addBtn.id = "excel-tab-add-sheet";
    addBtn.title = "إضافة شيت إكسيل مستقل جديد (+)";
    addBtn.textContent = "+";
    addBtn.onclick = () => addNewExcelSheet();
    excelSheetTabs.appendChild(addBtn);
  }

  // ==========================================
  // محرك كشف حساب العميل التلقائي (Client Statement Engine)
  // ==========================================
  function getAllLedgerClients(){
    const map = new Map();
    // 1. العملاء المحفوظون مسبقاً
    savedClientList.forEach(name => {
      if(name && name.trim()) map.set(name.trim().toLowerCase(), name.trim());
    });
    // 2. استخراج أي اسم عميل كُتب في اليومية
    Object.values(excelSheets).forEach(sh => {
      (sh.rows || []).forEach(r => {
        const c = (r.client || "").trim();
        if(c && !map.has(c.toLowerCase())){
          map.set(c.toLowerCase(), c);
        }
      });
    });
    return Array.from(map.values());
  }

  function updateClientOptionsDatalist(){
    const dl = document.getElementById("excel-client-options");
    if(!dl) return;
    const clients = getAllLedgerClients();
    dl.innerHTML = clients.map(c => `<option value="${escapeHtml(c)}">`).join("");
  }

  // استخراج كشف حساب كامل ومفصل لعميل معين (مثل فايق) مجمع 100% من اليومية
  function getClientStatement(clientName){
    const cleanName = String(clientName || "").trim();
    if(!cleanName){
      return {
        clientName: "",
        movements: [],
        totalExpenses: 0,
        totalPaid: 0,
        netBalance: 0
      };
    }
    const cLower = cleanName.toLowerCase();
    const movements = [];
    let totalExpenses = 0;
    let totalPaid = 0;

    // فحص جميع الحركات المسجلة في كل الشيتات
    Object.values(excelSheets).forEach(sh => {
      (sh.rows || []).forEach(r => {
        const rClient = (r.client || "").trim().toLowerCase();
        const rDetails = (r.details || "").trim().toLowerCase();
        const rName = (r.name || "").trim().toLowerCase();

        // مطابقة العميل سواء كُتب اسمه في خانة العميل أو في التفاصيل
        if(rClient === cLower || rClient.includes(cLower) || rDetails.includes(cLower) || rName.includes(cLower)){
          const amt = parseNum(r.amount);
          if(amt > 0 || (r.type && r.type.trim()) || (r.name && r.name.trim()) || (r.details && r.details.trim())){
            const t = (r.type || "").trim();
            // تصنيف الحركة: هل هي سداد من العميل أم مصروف منصرف على شقته؟
            const isPayment = isPaymentType(t);
            if(isPayment){
              totalPaid += amt;
            } else {
              totalExpenses += amt;
            }

            movements.push({
              id: r.id,
              ref: r.ref || "",
              date: r.date || "—",
              type: r.type || "مصروف صيانة",
              name: r.name || "—",
              region: r.region || "أسيوط",
              details: r.details || "—",
              amount: amt,
              isPayment: isPayment,
              sheetName: sh.title
            });
          }
        }
      });
    });

    // ترتيب الحركات تصاعدياً حسب التاريخ
    movements.sort((a, b) => (a.date || "").localeCompare(b.date || ""));

    return {
      clientName: cleanName,
      movements,
      totalExpenses,
      totalPaid,
      netBalance: totalExpenses - totalPaid
    };
  }

  let activeLedgerClient = "";

  // فتح نافذة كشف حساب العميل
  function openClientLedger(clientName){
    const modal = document.getElementById("client-ledger-modal");
    if(!modal) return;

    const clients = getAllLedgerClients();
    if(clientName){
      activeLedgerClient = clientName;
    } else if(clients.length > 0){
      activeLedgerClient = clients[0];
    } else {
      activeLedgerClient = "";
    }

    // تعبئة القائمة المنسدلة بالعملاء الحقيقيين فقط بدون أي أسماء افتراضية
    const select = document.getElementById("ledger-client-select");
    if(select){
      if(clients.length === 0){
        select.innerHTML = '<option value="">(لا يوجد عملاء مسجلين بعد)</option>';
      } else {
        select.innerHTML = clients.map(c => `<option value="${escapeHtml(c)}" ${c === activeLedgerClient ? "selected" : ""}>${escapeHtml(c)}</option>`).join("");
      }
      select.onchange = () => {
        if(select.value) openClientLedger(select.value);
      };
    }

    renderClientLedgerContent();
    modal.style.display = "flex";
  }

  // رسم محتويات كشف حساب العميل فايق
  function renderClientLedgerContent(){
    const data = getClientStatement(activeLedgerClient);

    // تحديث العناوين
    const headerTitle = document.getElementById("ledger-header-client-name");
    if(headerTitle) headerTitle.textContent = `كشف حساب ومصروفات الشقة — العميل: ${data.clientName}`;

    const printTitle = document.getElementById("ledger-print-title");
    if(printTitle) printTitle.textContent = `كشف حساب مفصل لمصروفات الشقة — العميل: ${data.clientName}`;

    const printDate = document.getElementById("ledger-print-date");
    if(printDate) printDate.textContent = `تاريخ الاستخراج: ${new Date().toLocaleDateString("ar-EG")}`;

    // تحديث بطاقات KPI
    const kpiExpenses = document.getElementById("ledger-kpi-expenses");
    if(kpiExpenses) kpiExpenses.textContent = data.totalExpenses.toLocaleString("ar-EG") + " ج.م";

    const kpiPaid = document.getElementById("ledger-kpi-paid");
    if(kpiPaid) kpiPaid.textContent = data.totalPaid.toLocaleString("ar-EG") + " ج.م";

    const kpiNet = document.getElementById("ledger-kpi-net");
    if(kpiNet){
      kpiNet.textContent = data.netBalance.toLocaleString("ar-EG") + " ج.م";
      kpiNet.style.color = data.netBalance > 0 ? "#ef4444" : (data.netBalance < 0 ? "#22c55e" : "#fef08a");
    }

    const kpiCount = document.getElementById("ledger-kpi-count");
    if(kpiCount) kpiCount.textContent = `${data.movements.length} حركة مسجلة`;

    // رسم جدول الحركات
    const tbody = document.getElementById("ledger-table-body");
    if(!tbody) return;
    tbody.innerHTML = "";

    if(data.movements.length === 0){
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align:center; padding:36px; color:#64748b;">
            ${data.clientName ? `لا توجد أي حركات مسجلة باسم <strong>(${escapeHtml(data.clientName)})</strong> حتى الآن.<br>اكتب اسم العميل في دفتر اليومية مع أي مصروف (سباكة، نظافة...) وسيظهر هنا تلقائياً.` : 'لم يتم تسجيل أي عملاء بعد. اكتب اسم العميل في دفتر اليومية أو اضغط على زر <strong>+ عميل جديد</strong> بالأعلى.'}
          </td>
        </tr>
      `;
      return;
    }

    data.movements.forEach((m, idx) => {
      const tr = document.createElement("tr");
      tr.style.borderBottom = "1px solid #e2e8f0";
      tr.style.background = idx % 2 === 0 ? "#ffffff" : "#f8fafc";

      tr.innerHTML = `
        <td style="padding:10px; text-align:center; font-weight:700; color:#64748b; border:1px solid #e2e8f0;">${idx + 1}</td>
        <td style="padding:10px; font-weight:600; color:#0f172a; border:1px solid #e2e8f0; white-space:nowrap;">${escapeHtml(m.date)}</td>
        <td style="padding:10px; font-weight:700; color:${m.isPayment ? "#16a34a" : "#b45309"}; border:1px solid #e2e8f0;">
          <span style="display:inline-block; padding:2px 8px; border-radius:4px; background:${m.isPayment ? "#dcfce7" : "#fef3c7"};">
            ${escapeHtml(m.type)}
          </span>
        </td>
        <td style="padding:10px; color:#334155; border:1px solid #e2e8f0;">
          <strong>${escapeHtml(m.name !== "—" ? m.name : "")}</strong>
          <div>${escapeHtml(m.details)}</div>
        </td>
        <td style="padding:10px; color:#64748b; border:1px solid #e2e8f0;">${escapeHtml(m.region || "أسيوط")}</td>
        <td style="padding:10px; font-weight:800; font-size:1rem; color:${m.isPayment ? "#16a34a" : "#dc2626"}; border:1px solid #e2e8f0; text-align:left; direction:ltr;">
          ${m.isPayment ? "- " : "+ "}${m.amount.toLocaleString("ar-EG")} ج.م
        </td>
        <td style="padding:10px; text-align:center; font-size:0.75rem; color:#64748b; border:1px solid #e2e8f0;">
          ${escapeHtml(m.sheetName)}
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  // إرسال كشف الحساب لفايق عبر الواتساب برسالة منسقة جداً
  function sendClientLedgerWhatsApp(){
    const data = getClientStatement(activeLedgerClient);
    let msg = `🏢 *كشف حساب ومصروفات الشقة — شركة كيان سيتي*
`;
    msg += `👤 *العميل:* ${data.clientName}
`;
    msg += `📅 *تاريخ الاستخراج:* ${new Date().toLocaleDateString("ar-EG")}
`;
    msg += `------------------------------------
`;
    msg += `📌 *تفاصيل العمليات والمصروفات المنصرفة على الشقة:*
`;

    if(data.movements.length === 0){
      msg += `لا توجد حركات مسجلة حالياً.
`;
    } else {
      data.movements.forEach((m, idx) => {
        msg += `${idx + 1}) ${m.date} | *${m.type}*: ${m.amount.toLocaleString("ar-EG")} ج.م
   البيان: ${m.name} - ${m.details}
`;
      });
    }

    msg += `------------------------------------
`;
    msg += `💵 *إجمالي المصروفات:* ${data.totalExpenses.toLocaleString("ar-EG")} ج.م
`;
    msg += `✅ *إجمالي المسدد:* ${data.totalPaid.toLocaleString("ar-EG")} ج.م
`;
    msg += `⚠️ *الصافي المطلوب للتسوية:* ${data.netBalance.toLocaleString("ar-EG")} ج.م
`;
    msg += `------------------------------------
`;
    msg += `شكراً لتعاملكم مع كيان سيتي للاستثمار العقاري 🤝
للاستفسار: 01070451554`;

    const url = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  // تصدير كشف حساب العميل بصيغة Excel CSV
  function exportClientLedgerCsv(){
    const data = getClientStatement(activeLedgerClient);
    let csv = "\uFEFF"; // UTF-8 BOM
    csv += "م,التاريخ,نوع الصرف,الاسم والبيان,تفاصيل الحركة,المنطقة,المبلغ (ج.م),النوع\n";

    data.movements.forEach((m, idx) => {
      csv += [idx + 1, m.date, m.type, m.name, m.details, m.region, m.amount, m.isPayment ? "سداد" : "مصروف"].map(csvCell).join(",") + "\n";
    });

    csv += `\n,${csvCell("إجمالي المصروفات")},,${csvCell(data.totalExpenses)},,${csvCell("إجمالي المسدد")},${csvCell(data.totalPaid)},${csvCell("الصافي المطلوب: " + data.netBalance)}\n`;

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `كشف_حساب_${String(data.clientName || "عميل").replace(/[^\p{L}\p{N}_-]+/gu, "_")}_${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`تم تصدير كشف حساب (${data.clientName || "عميل"}) إلى ملف Excel بنجاح 📥`);
  }

  // طباعة كشف حساب رسمي للعميل
  function printClientLedger(){
    window.print();
  }

  // إضافة مصروف سريع لحساب العميل
  async function quickAddLedgerExpense(){
    if(!activeLedgerClient){
      showToast("⚠️ اختر عميلاً أو أضف عميلاً جديداً أولاً.");
      return;
    }
    const type = prompt("أدخل نوع الصرف (مثال: سباكة / نظافة / كهرباء / صيانة):", "سباكة");
    if(!type || !type.trim()) return;
    const desc = prompt("أدخل تفاصيل وبيان الصرف على الشقة:", "صيانة وتصليح");
    if(!desc || !desc.trim()) return;
    const amountStr = prompt("أدخل المبلغ بالجنيه (مثال: 500):", "500");
    const amount = parseNum(amountStr);
    if(amount <= 0) return;

    // إضافة صف جديد في شيت دفتر اليومية الرئيسي
    const beforeLen = excelSheets.journal.rows.length;
    const newRow = makeDefaultRow(beforeLen + 1);
    newRow.date = new Date().toISOString().split("T")[0];
    newRow.type = type.trim();
    newRow.name = type.trim() + " - " + desc.trim();
    newRow.client = activeLedgerClient;
    newRow.details = desc.trim();
    newRow.amount = amount;
    newRow.region = "أسيوط";

    excelSheets.journal.rows.push(newRow);
    if(currentSheetKey === "journal") excelRows = excelSheets.journal.rows;

    try {
      await writeJournalRows(excelSheets.journal.rows);
      persistJournalLocal();
    } catch(err){
      console.error("quickAdd save error:", err);
      excelSheets.journal.rows.splice(beforeLen, 1);
      if(currentSheetKey === "journal") excelRows = excelSheets.journal.rows;
      renderExcelGrid();
      renderClientLedgerContent();
      showToast("⚠️ المصروف ما اتحفظش في دفتر اليومية. جرّب تاني.");
      return;
    }
    renderExcelGrid();
    renderClientLedgerContent();
    updateClientOptionsDatalist();
    showToast(`تم إضافة مصروف (${type.trim()} - ${amount} ج.م) لحساب ${activeLedgerClient} ودفتر اليومية بنجاح 💾`);
  }

  // ربط أزرار كشف الحساب
  function bindClientLedgerEvents(){
    const btnOpen = document.getElementById("excel-btn-client-ledger");
    if(btnOpen) btnOpen.onclick = () => openClientLedger(activeLedgerClient);

    const ledgerModal = document.getElementById("client-ledger-modal");
    const closeLedger = () => { if(ledgerModal) ledgerModal.style.display = "none"; };
    const btnClose = document.getElementById("ledger-btn-close");
    if(btnClose) btnClose.onclick = closeLedger;
    if(ledgerModal){
      ledgerModal.addEventListener("click", (e) => { if(e.target === ledgerModal) closeLedger(); });
    }
    document.addEventListener("keydown", (e) => {
      if(e.key === "Escape" && ledgerModal && ledgerModal.style.display === "flex") closeLedger();
    });

    const btnAddClient = document.getElementById("ledger-btn-add-client");
    if(btnAddClient){
      btnAddClient.onclick = () => {
        const name = prompt("أدخل اسم العميل الجديد (مثال: د. حسام...):");
        if(name && name.trim()){
          const clean = name.trim();
          if(!savedClientList.includes(clean)) savedClientList.push(clean);
          persistAllSheets().catch(err => {
            console.error("add client save error:", err);
            showToast("⚠️ تعذر حفظ قائمة العملاء في قاعدة البيانات.");
          });
          openClientLedger(clean);
          updateClientOptionsDatalist();
          showToast(`تم إضافة العميل (${clean}) وتجهيز صفحته بنجاح!`);
        }
      };
    }

    const btnWa = document.getElementById("ledger-btn-whatsapp");
    if(btnWa) btnWa.onclick = sendClientLedgerWhatsApp;

    const btnPrint = document.getElementById("ledger-btn-print");
    if(btnPrint) btnPrint.onclick = printClientLedger;

    const btnCsv = document.getElementById("ledger-btn-export-csv");
    if(btnCsv) btnCsv.onclick = exportClientLedgerCsv;

    const btnAddExp = document.getElementById("ledger-btn-add-expense");
    if(btnAddExp) btnAddExp.onclick = quickAddLedgerExpense;
  }

  bindClientLedgerEvents();

  // Expose global helpers for interactive console / testing
  window.openClientLedger = openClientLedger;
  window.addNewExcelSheet = addNewExcelSheet;
  window.switchToSheet = switchToSheet;
  window.getClientStatement = getClientStatement;

  // Initial load and render
  loadJournal().then(() => renderExcelGrid()).catch(() => renderExcelGrid());

})();

