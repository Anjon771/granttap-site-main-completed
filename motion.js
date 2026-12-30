// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // The watch knocks, shows the question, a finger taps Allow and the work goes on
  const fc = [...document.querySelectorAll(".fc")];
  function scene(p) {
    const n = p < 0.24 ? 0 : p < 0.76 ? 1 : 2, buzz = p > 0.17 && p < 0.33 ? 1 : 0; fc.forEach((f, i) => { f.style.opacity = i === n ? 1 : 0; });
    $("wv").style.opacity = buzz * (0.5 + 0.5 * Math.sin(p * 260)); document.querySelector(".show svg").style.transform = buzz ? `rotate(${Math.sin(p * 520) * 1.6}deg)` : "";
    const c = part(p, 0.4, 0.56), out = part(p, 0.62, 0.74), dn = Math.sin(part(p, 0.55, 0.62) * Math.PI); $("fin").setAttribute("transform", `translate(${366 + (1 - c) * 60 + out * 80} ${412 + (1 - c) * 330 + out * 330}) rotate(-8) scale(${1 - dn * 0.08})`);
    const r = part(p, 0.57, 0.67); $("fin").style.opacity = c > 0 && out < 1 ? 1 : 0; $("rip").setAttribute("r", 20 + r * 120); $("rip").style.opacity = r > 0 && r < 1 ? 1 - r : 0;
    const k = part(p, 0.66, 0.7) * (1 - part(p, 0.77, 0.82)), s = 0.6 + 0.4 * k; $("ok").style.opacity = k; $("ok").setAttribute("transform", `translate(300 306) scale(${s}) translate(-300 -306)`);
  }
  const AT = [0, 0.26, 0.52, 0.76]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
