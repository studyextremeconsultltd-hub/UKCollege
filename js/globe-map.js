/* MSBT-style MapLibre globe: fly Manchester centre → Universal Square */
(function () {
  const root = document.querySelector("[data-globe-map]");
  if (!root || typeof maplibregl === "undefined") return;

  const DIRECTIONS_URL =
    "https://www.google.com/maps/dir/Manchester,+UK/Universal+Square,+universal+square,+Devonshire+St+N,+Manchester+M12+6JH,+United+Kingdom/@53.4739595,-2.2384646,15z/data=!3m2!4b1!5s0x487b012cf9138c41:0xde0521ef26e01525!4m13!4m12!1m5!1m1!1s0x487a4d4c5226f5db:0xd9be143804fe6baa!2m2!1d-2.2426305!2d53.4807593!1m5!1m1!1s0x487bb12e5ce554f5:0x2087e4e170fcf27c!2m2!1d-2.2149979!2d53.4710152?entry=ttu";

  const MANCHESTER = { lat: 53.4807593, lng: -2.2426305, text: "Manchester, UK" };
  const CAMPUS = {
    lat: 53.4710152,
    lng: -2.2149979,
    text: "Universal Square, Devonshire St N, M12 6JH",
  };

  const SATELLITE_STYLE = {
    version: 8,
    sources: {
      satellite: {
        type: "raster",
        tiles: [
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        ],
        tileSize: 256,
        attribution: "© Esri, Maxar, Earthstar Geographics",
        maxzoom: 19,
      },
      streets: {
        type: "raster",
        tiles: [
          "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}",
        ],
        tileSize: 256,
        maxzoom: 19,
      },
      labels: {
        type: "raster",
        tiles: [
          "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
        ],
        tileSize: 256,
        maxzoom: 19,
      },
    },
    layers: [
      { id: "satellite", type: "raster", source: "satellite" },
      { id: "streets", type: "raster", source: "streets", paint: { "raster-opacity": 0.85 } },
      { id: "labels", type: "raster", source: "labels" },
    ],
  };

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let marker = null;
  let map = null;
  let introDone = false;

  function setPin(pin) {
    if (!map) return;
    if (marker) marker.remove();
    const el = document.createElement("div");
    el.className = "ukc-map-pin";
    el.innerHTML = `<span>${pin.text}</span>`;
    marker = new maplibregl.Marker({ element: el, anchor: "bottom" })
      .setLngLat([pin.lng, pin.lat])
      .addTo(map);
  }

  async function runIntro(active) {
    map.setProjection({ type: "globe" });
    map.jumpTo({ center: [-20, 30], zoom: 1.4, pitch: 0, bearing: 0 });
    await sleep(1100);
    if (!active()) return;

    map.flyTo({
      center: [MANCHESTER.lng, MANCHESTER.lat],
      zoom: 12,
      pitch: 0,
      bearing: 0,
      duration: 5000,
      essential: true,
    });
    await sleep(5200);
    if (!active()) return;
    setPin(MANCHESTER);

    await sleep(700);
    if (!active()) return;

    map.flyTo({
      center: [CAMPUS.lng, CAMPUS.lat],
      zoom: 17.8,
      pitch: 58,
      bearing: -24,
      duration: 6500,
      essential: true,
    });
    await sleep(6600);
    if (!active()) return;
    setPin(CAMPUS);
    introDone = true;
  }

  let alive = true;
  const isAlive = () => alive;

  map = new maplibregl.Map({
    container: root,
    style: SATELLITE_STYLE,
    center: [-20, 30],
    zoom: 1.4,
    maxPitch: 70,
  });
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");

  map.on("load", () => {
    runIntro(isAlive);
  });

  const onResize = () => map && map.resize();
  window.addEventListener("resize", onResize);

  const form = document.querySelector("[data-fly-form]");
  const errorEl = document.querySelector("[data-fly-error]");
  const linkEl = document.querySelector("[data-directions-link]");
  if (linkEl) linkEl.href = DIRECTIONS_URL;

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const input = form.querySelector("input[type='search'], input[name='q']");
      const q = (input?.value || "").trim();
      if (!q || !map) return;

      while (!introDone && alive) await sleep(200);

      try {
        if (errorEl) errorEl.textContent = "";
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1`,
          { headers: { "Accept-Language": "en" } }
        );
        const data = await res.json();
        if (!data?.[0]) {
          if (errorEl) errorEl.textContent = "Address not found. Try a different search.";
          return;
        }
        const pin = {
          lat: Number(data[0].lat),
          lng: Number(data[0].lon),
          text: q,
        };
        setPin(pin);
        map.flyTo({
          center: [pin.lng, pin.lat],
          zoom: 17.5,
          pitch: 55,
          bearing: -20,
          duration: 4000,
          essential: true,
        });
      } catch (_) {
        if (errorEl) errorEl.textContent = "Search unavailable. Open directions instead.";
      }
    });
  }

  window.addEventListener(
    "beforeunload",
    () => {
      alive = false;
      window.removeEventListener("resize", onResize);
      if (marker) marker.remove();
      if (map) map.remove();
    },
    { once: true }
  );
})();
