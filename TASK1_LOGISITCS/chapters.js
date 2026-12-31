import { ease, route } from "./motion";
const services = [
  [
    "Air freight",
    "Priority flights and time-sensitive cargo.",
    "M2 14 22 10 32 1 36 1 32 10 46 12 46 16 31 16 21 27 17 27 20 16 4 18Z",
  ],
  [
    "Ocean freight",
    "Full and shared containers on global routes.",
    "M2 14H46L39 24H10ZM8 14V6H18V14M21 14V6H31V14M34 14V2H41V14M4 28H44",
  ],
  [
    "Customs brokerage",
    "Documentation and clearance at the border.",
    "M10 28V2H30L39 10V28ZM29 2V11H39M16 15H31M16 21H27",
  ],
  [
    "Warehousing",
    "Secure storage, picking and distribution.",
    "M3 27V11L24 1 45 11V27ZM13 27V14H35V27M13 19H35M13 23H35",
  ],
];
export function chapters() {
  const root = document.querySelector("#panels");
  root.innerHTML = `
 <div class="ghost">Our services</div>
 <div class="road"></div>
 <svg class="junction" preserveAspectRatio="none" aria-hidden="true">
 <g fill="none" stroke="#090b13" stroke-width="11.2">
 <path d="M-250 0 H-20 A20 20 0 0 1 0 20 V500"/>
 <path d="M-20 0 C-3 0 -10 12 12 12 H250"/>
 </g>
 <path fill="#090b13" d="M-4 6 Q-1 12 12 12 V17.6 H7.6 Q5.6 17.6 5.6 19.6 V25 H-3Z"/>
 </svg>
 <div class="strip">
 <section class="intro"><h2>Everything your<br>freight needs.<br><span>Under one group.</span></h2>
 <p>From the first pickup to the last mile, our team coordinates transport, clearance and storage across your supply chain.</p></section>
 <section class="services">${services.map(([name, desc, path]) => `<article><svg viewBox="0 0 48 30" fill="none" stroke="currentColor" stroke-width="2"><path d="${path}"/></svg><h3>${name}</h3><p>${desc}</p></article>`).join("")}</section>
 </div>
 <section class="milestones"><h2><span>Reliability</span><br>at every<br>milestone</h2>
 <p>Follow your shipment from departure to delivery. Your dedicated coordinator keeps you informed at every handoff.</p>
 <div><b>01</b> Pickup<hr><b>02</b> In transit<hr><b>03</b> Delivered</div></section>`;
  const [ghost, road, junction, strip, info] = root.children;
  const footer = document.querySelector("footer");
  return (t) => {
    const s = (a, b) => ease(t, a, b);
    const zoom = s(3.36, 4.24),
      tilt = s(6.37, 7.03),
      exit = s(8.4, 9.55);
    const path = route(t, innerWidth / innerHeight);
    junction.style.display = t >= 7.08 ? "block" : "none";
    if (t >= 7.08)
      junction.setAttribute(
        "viewBox",
        [
          -path.width / 2 - path.startX,
          -path.height / 2 - path.startY,
          path.width,
          path.height,
        ].join(" "),
      );
    const boundary =
      97.1 -
      53 * zoom -
      31.5 *
        Math.min(1, Math.max(0, (1.1 - innerWidth / innerHeight) * 1.55)) *
        (1 - zoom);
    const top = boundary - tilt * (boundary - 50);
    road.style.top = top + "%";
    const band = (100 * 11.2) / path.height;
    road.style.height = 110 * (1 - tilt) + band * tilt + "%";
    road.style.transform = "translate(-50%," + -50 * tilt + "%)";
    road.style.opacity = t >= 7.08 ? 0 : s(3.3, 3.4);
    ghost.style.opacity = zoom * (1 - tilt);
    ghost.style.transform = "translateX(" + (60 - 110 * s(4, 6.6)) + "vw)";
    strip.style.top = boundary + "%";
    strip.style.opacity = s(4.12, 4.74) * (1 - s(6.3, 6.79));
    strip.style.transform = "translateX(" + -100 * s(5, 5.85) + "vw)";
    info.style.opacity = s(7.55, 7.98);
    info.lastElementChild.style.opacity = s(7.84, 8.12);
    info.style.transform =
      "translateY(" + (31 * (1 - s(7.55, 8.04)) - 100 * exit) + "%)";
    footer.classList.toggle("crossing", t >= 7.08 && t < 7.52);
    footer.classList.toggle("light", (t > 3.6 && t < 6.65) || t > 8.62);
  };
}
