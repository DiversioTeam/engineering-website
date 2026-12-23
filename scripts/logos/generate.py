#!/usr/bin/env python3
"""Draw the logo of every tool on this site, in the style Dev Center set.

    python3 scripts/logos/generate.py              # writes src/logos/<slug>.svg
    python3 scripts/logos/generate.py --tiles DIR  # the same logos on the family's tile, for READMEs and app icons

The recipe: the Diversio symbol is the character, and what it carries says what
the tool does. Dev Center and rextop are the logos from their own repositories,
redrawn from the same numbers. The rest were drawn here.

Class names in the SVGs are handles for src/styles/logos.css and
src/scripts/alive.ts, which move the parts. Without them it is a still logo.
"""

import math
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE.parent.parent / "src" / "logos"

# The Diversio symbol, 150 x 148 units: a rounded pentagon with a smile cut out.
OUTLINE = (
    "M142.825 47.5162C148.902 51.9514 151.459 59.7776 149.172 66.9448L127.439 135.069C125.126 142.32 "
    "118.386 147.24 110.776 147.234L39.7654 147.182C32.2089 147.176 25.5119 142.315 23.1654 135.132L0.865148 "
    "66.8675C-1.48133 59.6846 1.05425 51.8072 7.15009 47.3417L64.4346 5.37815C70.5742 0.880621 78.9184 "
    "0.873318 85.0659 5.36009L142.825 47.5162Z"
)
SMILE = (
    "M118.841 83.5791C121.846 78.7128 119.019 72.6799 113.654 "
    "70.7C108.288 68.7201 102.442 71.6361 98.8205 76.0626C97.137 78.1204 95.1883 79.9652 93.0141 "
    "81.5446C88.0258 85.1682 82.0749 87.2313 75.9141 87.4729C69.7532 87.7145 63.659 86.1237 58.4023 "
    "82.9018C56.1111 81.4976 54.0239 79.811 52.1844 77.8913C48.2276 73.762 42.1708 71.3127 36.9768 "
    "73.7067C31.7828 76.1007 29.4375 82.3364 32.8137 86.9526C36.7834 92.3801 41.7904 97.0115 47.5796 "
    "100.56C56.3288 105.922 66.4716 108.57 76.7256 108.168C86.9795 107.766 96.8839 104.332 105.186 "
    "98.3008C110.68 94.3102 115.309 89.3009 118.841 83.5791Z"
)
SYMBOL = OUTLINE + SMILE

GREEN, AMBER, BLUE, PINK, LILAC = "#36B37E", "#EAAC3C", "#4F9CF5", "#E87FC6", "#DDD6EE"
INK, DEEP, SLEEP, SLEEP_DEEP = "#231052", "#4726BD", "#B4A8DC", "#9A8CCB"

DEFS = """<defs>
<linearGradient id="tile" x1="176" y1="132" x2="878" y2="904" gradientUnits="userSpaceOnUse"><stop stop-color="#FFFDF9"/><stop offset="1" stop-color="#F3F1EC"/></linearGradient>
<linearGradient id="edge" x1="140" y1="118" x2="872" y2="920" gradientUnits="userSpaceOnUse"><stop stop-color="#9084FF"/><stop offset=".58" stop-color="#B49EFF"/><stop offset="1" stop-color="#E8B4EE"/></linearGradient>
<linearGradient id="symbol" x1="0" y1="0" x2="0" y2="148" gradientUnits="userSpaceOnUse"><stop stop-color="#6E55F8"/><stop offset="1" stop-color="#4E2CD7"/></linearGradient>
<linearGradient id="chip" x1="600" y1="700" x2="820" y2="850" gradientUnits="userSpaceOnUse"><stop stop-color="#2F1A6B"/><stop offset="1" stop-color="#231052"/></linearGradient>
<linearGradient id="fur" x1="0" y1="0" x2="0" y2="148" gradientUnits="userSpaceOnUse"><stop stop-color="#F59CC4"/><stop offset="1" stop-color="#DE6BA3"/></linearGradient>
</defs>"""


def symbol(cx, cy, scale, fill="url(#symbol)", extra=""):
    """The symbol centred on a point, with anything drawn on its face in its own 150 x 148 units."""
    return (
        f'<g transform="translate({cx - 75 * scale:.1f} {cy - 74 * scale:.1f}) scale({scale:.4f})">'
        # The smile is a hole in the symbol. White behind it keeps lines and panes from showing through.
        f'<path d="{SMILE}" fill="#fff"/>'
        f'<path class="skin" fill-rule="evenodd" clip-rule="evenodd" d="{SYMBOL}" fill="{fill}"/>{extra}</g>'
    )


def eyes(y=50, gap=25, r=11.5, pupil=5.2, look=(0, 0)):
    """Eyes in the symbol's units. .gaze follows things, .eyes blinks."""
    whites = "".join(f'<circle cx="{75 + s * gap}" cy="{y}" r="{r}" fill="#fff"/>' for s in (-1, 1))
    pupils = "".join(
        f'<circle cx="{75 + s * gap + look[0]}" cy="{y + look[1]}" r="{pupil}" fill="{INK}"/>'
        f'<circle cx="{75 + s * gap + look[0] + pupil * 0.35:.1f}" cy="{y + look[1] - pupil * 0.4:.1f}" r="{pupil * 0.32:.1f}" fill="#fff"/>'
        for s in (-1, 1)
    )
    return f'<g class="eyes" style="transform-origin:75px {y}px">{whites}<g class="gaze">{pupils}</g></g>'


def closed_eye(x, y, r=10):
    return f'<path d="M{x - r} {y}Q{x} {y + r * 0.95:.1f} {x + r} {y}" stroke="{INK}" stroke-width="4.2" stroke-linecap="round"/>'


def chip(x=640, y=752, prompt="#43E09E", back="url(#chip)", scale=1):
    """The terminal it is driven from, by people and agents alike."""
    return (
        f'<g class="chip"><g transform="translate({x} {y}) scale({scale})"><rect width="208" height="116" rx="32" fill="{back}"/>'
        f'<path d="M40 32L76 58L40 84" stroke="{prompt}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>'
        f'<path class="cursor" d="M94 84H162" stroke="#fff" stroke-width="15" stroke-linecap="round"/></g></g>'
    )


def sparkle(x, y, s, colour):
    k = s * 0.18
    return (
        f'<path class="sparkle" style="transform-origin:{x}px {y}px" d="M{x} {y - s}C{x + k:.2f} {y - k:.2f} {x + k:.2f} {y - k:.2f} {x + s} {y}C{x + k:.2f} {y + k:.2f} {x + k:.2f} {y + k:.2f} {x} {y + s}'
        f'C{x - k:.2f} {y + k:.2f} {x - k:.2f} {y + k:.2f} {x - s} {y}C{x - k:.2f} {y - k:.2f} {x - k:.2f} {y - k:.2f} {x} {y - s}Z" fill="{colour}"/>'
    )


def bubble(x, y, w, h, colour, inside="", tail="left", cls="bubble"):
    """A speech bubble centred on a point."""
    l, t, r, b = x - w / 2, y - h / 2, x + w / 2, y + h / 2
    k = min(h * 0.42, 40)
    tip = (
        f"L{l + k + 40:.0f} {b:.0f}L{l + k - 6:.0f} {b + 34:.0f}L{l + k:.0f} {b:.0f}" if tail == "left"
        else f"L{r - k:.0f} {b:.0f}L{r - k + 6:.0f} {b + 34:.0f}L{r - k - 40:.0f} {b:.0f}L{l + k:.0f} {b:.0f}"
    )
    return (
        f'<g class="{cls}" style="transform-origin:{x}px {b}px"><path d="M{l + k:.0f} {t:.0f}H{r - k:.0f}Q{r:.0f} {t:.0f} {r:.0f} {t + k:.0f}V{b - k:.0f}Q{r:.0f} {b:.0f} {r - k:.0f} {b:.0f}'
        f'{tip}Q{l:.0f} {b:.0f} {l:.0f} {b - k:.0f}V{t + k:.0f}Q{l:.0f} {t:.0f} {l + k:.0f} {t:.0f}Z" fill="{colour}" stroke="{colour}" stroke-width="10" stroke-linejoin="round"/>{inside}</g>'
    )


def gear(cx, cy, outer, inner, hole, teeth, fill, cls="gear"):
    points = []
    for i in range(teeth):
        for offset, radius in ((-0.30, inner), (-0.19, outer), (0.19, outer), (0.30, inner)):
            a = (i + offset) / teeth * 2 * math.pi - math.pi / 2
            points.append(f"{cx + radius * math.cos(a):.1f} {cy + radius * math.sin(a):.1f}")
    ring = f"M{cx - hole} {cy}a{hole} {hole} 0 1 0 {2 * hole} 0a{hole} {hole} 0 1 0 {-2 * hole} 0Z"
    return (
        f'<path class="{cls}" style="transform-origin:{cx}px {cy}px" fill-rule="evenodd" d="M{"L".join(points)}Z{ring}" fill="{fill}" '
        f'stroke="{fill}" stroke-width="{outer * 0.07:.1f}" stroke-linejoin="round"/>'
    )


# --- Dev Center: the dazed head, from its own generate.py -------------------------------------

STACK = [
    ("django", "#092E20"), ("react", "#149ECA"), ("python", "#3776AB"), ("redis", "#FF4438"),
    ("vite", "#9135FF"), ("javascript", "#E9C400"), ("postgresql", "#4169E1"), ("amazonwebservices", "#FF9900"),
]
ORBIT = {"cx": 512, "cy": 408, "rx": 312, "ry": 92, "tilt": -9}


def orbit_point(angle):
    t = math.radians(ORBIT["tilt"])
    x, y = ORBIT["rx"] * math.cos(math.radians(angle)), ORBIT["ry"] * math.sin(math.radians(angle))
    return ORBIT["cx"] + x * math.cos(t) - y * math.sin(t), ORBIT["cy"] + x * math.sin(t) + y * math.cos(t)


def orbit_angles(count):
    """Angles spacing points evenly along the ring; equal angles bunch up at its narrow ends."""
    n = 3600
    points = [orbit_point(90 + i * 360 / n) for i in range(n + 1)]
    lengths = [0.0]
    for a, b in zip(points, points[1:]):
        lengths.append(lengths[-1] + math.dist(a, b))
    return [90 + next(i for i, l in enumerate(lengths) if l >= (k + 0.5) * lengths[-1] / count) * 360 / n for k in range(count)]


def dev_center():
    behind, front = "", ""
    for (slug, colour), angle in zip(STACK, orbit_angles(len(STACK))):
        x, y = orbit_point(angle)
        depth = math.sin(math.radians(angle))
        size = 44 * (0.8 + 0.22 * depth)
        path = re.search(r'<path d="([^"]+)"', (HERE / "stack" / f"{slug}.svg").read_text()).group(1)
        icon = 1.12 / 24 * 44
        badge = (
            f'<g class="badge" data-angle="{angle:.1f}" opacity="{0.72 + 0.28 * (depth + 1) / 2:.2f}" transform="translate({x:.1f} {y:.1f}) scale({size / 44:.4f})">'
            f'<circle r="44" fill="#fff"/><circle r="41" stroke="{colour}" stroke-opacity=".18" stroke-width="3"/>'
            f'<path transform="scale({icon:.3f}) translate(-12 -12)" d="{path}" fill="{colour}"/></g>'
        )
        if depth > 0:
            front += badge
        else:
            behind += badge

    def arc(start):
        (x0, y0), (x1, y1), (x2, y2) = (orbit_point(start + step * 90) for step in range(3))
        rx, ry, tilt = ORBIT["rx"], ORBIT["ry"], ORBIT["tilt"]
        return (
            f'<path d="M{x0:.1f} {y0:.1f}A{rx} {ry} {tilt} 0 1 {x1:.1f} {y1:.1f}A{rx} {ry} {tilt} 0 1 {x2:.1f} {y2:.1f}" '
            f'stroke="#D9CCFF" stroke-width="6" stroke-dasharray="3 18" stroke-linecap="round"/>'
        )

    return (
        sparkle(214, 236, 22, "#F4BBD8") + sparkle(812, 226, 26, "#C9B8FF") + sparkle(258, 520, 14, "#FFD58C") + sparkle(790, 512, 16, "#9EE6C4")
        + arc(180) + f'<g class="orbit-behind">{behind}</g>'
        + f'<g class="who" style="transform-origin:512px 764px">{symbol(512, 596, 2.3)}</g>'
        + arc(0) + f'<g class="orbit-front">{front}</g>' + chip()
    ), "150 190 724 724"


# --- rextop: the glass over memory, from its own repository ------------------------------------

def rextop():
    segments = [
        ("M218.9 405.1A262 262 0 0 1 394.7 195.6", GREEN), ("M471.3 182.1A262 262 0 0 1 732.7 382.7", AMBER),
        ("M739.5 460.1A262 262 0 0 1 516.9 703.1", BLUE), ("M439.1 703.1A262 262 0 0 1 218.9 482.9", LILAC),
    ]
    ring = "".join(f'<path class="segment segment-{i + 1}" d="{d}" stroke="{c}" stroke-width="62" stroke-linecap="round"/>' for i, (d, c) in enumerate(segments))
    return (
        '<g class="glass"><path d="M694 660L800 766" stroke="url(#chip)" stroke-width="92" stroke-linecap="round"/>'
        '<circle cx="478" cy="444" r="262" fill="#fff" fill-opacity=".75"/>'
        f'<g class="ring" style="transform-origin:478px 444px">{ring}</g></g>'
        f'<g class="who" style="transform-origin:478px 591px">{symbol(478, 450.1, 1.9333)}</g>'
    ), "165 131 700 700"


# --- local-ci: redrawn in the family's style, keeping the house, gears and terminal of its first logo ---

def local_ci():
    """CI at home: the symbol is the house, the works turn behind it and passed runs come out of the chimney."""
    works = (
        gear(306, 470, 126, 97, 46, 10, AMBER, cls="gear gear-a")
        # Turned a little so the teeth of the two gears meet.
        + '<g transform="rotate(7 206 650)">' + gear(206, 650, 88, 63, 30, 7, BLUE, cls="gear gear-b") + "</g>"
    )
    chimney = f'<path d="M107 -12H129V34L107 18Z" fill="{DEEP}" stroke="{DEEP}" stroke-width="6" stroke-linejoin="round"/>'
    roof = f'<path class="roof" d="M-7 49L64 -2.5Q75 -10 86 -2.5L157 49" stroke="{INK}" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/>'
    puffs = (
        f'<g class="puff puff-1" style="transform-origin:652px 330px"><circle cx="652" cy="330" r="21" fill="{GREEN}" fill-opacity=".45"/></g>'
        f'<g class="puff puff-2" style="transform-origin:694px 278px"><circle cx="694" cy="278" r="30" fill="{GREEN}" fill-opacity=".7"/></g>'
        f'<g class="puff puff-3" style="transform-origin:772px 226px"><circle cx="772" cy="226" r="60" fill="{GREEN}"/>'
        '<path d="M744 228L764 248L802 206" stroke="#fff" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/></g>'
    )
    house = f'<g transform="translate({516 - 75 * 2.45:.1f} {604 - 74 * 2.45:.1f}) scale(2.45)">{chimney}</g>' + symbol(516, 604, 2.45, extra=roof)
    return works + puffs + f'<g class="who" style="transform-origin:516px 783px">{house}</g>' + chip(660, 744), "110 136 762 762"


# --- New logos ---------------------------------------------------------------------------------

def courage():
    """Our Slack teammate, named after Courage the Cowardly Dog: pink, dark ears, spots, one bad tooth and
    always worried, but it does the job anyway. Drawn on our own symbol, not copied from the cartoon."""
    fur, spot = "url(#fur)", "#3A2064"
    ear_left = f'<g class="ear ear-left" style="transform-origin:26px 38px"><path d="M38 24C18 8 -12 10 -28 38C-42 64 -38 96 -25 104C-10 112 0 88 6 70C11 55 24 46 38 40Z" fill="{INK}"/></g>'
    ear_right = f'<g class="ear ear-right" style="transform-origin:122px 32px"><path d="M108 24C110 0 130 -30 154 -31C176 -31 175 -4 160 6C149 13 144 28 140 48Z" fill="{INK}"/><path d="M125 18C129 2 141 -14 154 -16C162 -15 158 -6 150 -1C140 7 136 18 133 32Z" fill="#8A5AA8"/></g>'
    spots = f'<g fill="{spot}"><ellipse cx="128" cy="66" rx="10" ry="7.5" transform="rotate(58 128 66)"/><ellipse cx="121" cy="119" rx="10.5" ry="7" transform="rotate(-62 121 119)"/><ellipse cx="33" cy="121" rx="8.5" ry="6" transform="rotate(66 33 121)"/></g>'
    brows = f'<g class="brows" stroke="{INK}" stroke-width="5" stroke-linecap="round"><path d="M33 33L54 23"/><path d="M117 33L96 23"/></g>'
    nose = '<path d="M61 66C61 59 89 59 89 66C89 75 80 80 75 80C70 80 61 75 61 66Z" fill="#7A1839"/><ellipse cx="70" cy="65.5" rx="4.4" ry="2.2" fill="#fff" fill-opacity=".55"/>'
    # Teeth, and the one with a hole in it.
    teeth = f'<path d="M56 86L53 101M75 90V105.5M94 86L97 101" stroke="{INK}" stroke-opacity=".3" stroke-width="2.6" stroke-linecap="round"/><circle cx="85" cy="97" r="3.6" fill="{INK}"/>'
    head = symbol(486, 566, 2.6, fur, extra=spots + eyes(47, 20, 14.5, 4.8, (2, 1)) + brows + teeth + nose)
    # Ears sit behind the head, so draw them first in the same units.
    ears = f'<g transform="translate({486 - 75 * 2.6:.1f} {566 - 74 * 2.6:.1f}) scale(2.6)">{ear_left}{ear_right}</g>'
    dots = "".join(f'<circle class="dot dot-{i + 1}" cx="{268 + i * 42}" cy="290" r="12" fill="#fff"/>' for i in range(3))
    tick = '<path d="M728 408L752 432L794 384" stroke="#fff" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>'
    return (
        bubble(310, 290, 190, 118, BLUE, dots, "right", "bubble bubble-1") + f'<g class="who" style="transform-origin:486px 755px">{ears}{head}</g>'
        + bubble(762, 408, 148, 108, GREEN, tick, "left", "bubble bubble-2") + sparkle(560, 226, 17, "#FFD58C") + sparkle(214, 768, 18, "#8F7BFF")
    ), "158 130 700 700"


def little_person():
    """Our code reviewer: the small figure in an orange ring from its GitHub avatar, marking up a diff taller than it is."""
    added, removed, plain = ("#D3F2E1", GREEN), ("#FFE0D6", "#FF8B61"), ("#fff", "#D9CCFF")
    rows = ""
    for i, ((tint, ink), w) in enumerate([(plain, 210), (removed, 280), (added, 320), (added, 240), (plain, 290), (added, 200)]):
        y = 262 + i * 76
        mark = "" if ink == "#D9CCFF" else f'<path d="M392 {y}H420{"" if ink != GREEN else f"M406 {y - 14}V{y + 14}"}" stroke="{ink}" stroke-width="11" stroke-linecap="round"/>'
        rows += f'<g class="line line-{i + 1}"><rect x="352" y="{y - 38}" width="456" height="76" fill="{tint}"/>{mark}<path d="M456 {y}H{456 + w}" stroke="{ink}" stroke-width="17" stroke-linecap="round"/></g>'
    sheet = f'<g class="sheet" style="transform-origin:580px 740px"><rect x="346" y="188" width="468" height="560" rx="46" fill="#fff" stroke="#C9B8FF" stroke-width="10"/>{rows}</g>'
    pencil = (
        '<g class="pencil" style="transform-origin:482px 700px"><g transform="translate(34 34) rotate(40 470 640)">'
        f'<path d="M444 700V424L470 366L496 424V700Q496 716 480 716H460Q444 716 444 700Z" fill="{AMBER}" stroke="{AMBER}" stroke-width="10" stroke-linejoin="round"/>'
        f'<path d="M459 396L470 370L481 396Z" fill="{INK}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/><path d="M444 430H496" stroke="#fff" stroke-opacity=".75" stroke-width="9"/>'
        f'<path d="M444 676V700Q444 716 460 716H480Q496 716 496 700V676Z" fill="{PINK}" stroke="{PINK}" stroke-width="10" stroke-linejoin="round"/></g></g>'
    )
    arc = lambda sweep: f'<path d="M172 786A184 50 0 0 {sweep} 540 786" stroke="#F0913A" stroke-width="26" stroke-linecap="round"/>'
    who = f'<g class="who" style="transform-origin:356px 790px">{symbol(356, 664, 1.72, extra=eyes(48, 22, 12.5, 5.6, (4, -4)))}</g>'
    return sheet + arc(1) + who + pencil + arc(0), "140 164 700 700"


def rex_agents():
    """Three agents passing a question round."""
    def peer(cx, cy, s, fill, look, cls):
        return f'<g class="peer {cls}" style="transform-origin:{cx}px {cy + 60 * s}px">{symbol(cx, cy, s, fill, extra=eyes(48, 22, 12.5, 5.6, look))}</g>'
    path = "M322 366C400 236 624 236 702 366C770 486 700 640 512 690C324 640 254 486 322 366Z"
    note = (
        '<g class="message" transform="translate(512 268)"><rect x="-64" y="-44" width="128" height="88" rx="26" fill="#231052"/>'
        '<path d="M-28 34L-34 66L6 38Z" fill="#231052" stroke="#231052" stroke-width="8" stroke-linejoin="round"/>'
        '<path d="M-34 -12H34M-34 12H10" stroke="#fff" stroke-width="12" stroke-linecap="round"/></g>'
    )
    return (
        f'<path class="round" d="{path}" stroke="#CDBEFF" stroke-width="8" stroke-dasharray="3 22" stroke-linecap="round"/>'
        + peer(296, 420, 1.42, GREEN, (4, 2), "peer-1") + peer(728, 420, 1.42, AMBER, (-4, 2), "peer-2")
        + f'<g class="who peer peer-3" style="transform-origin:512px 800px">{symbol(512, 672, 1.95, extra=eyes(48, 22, 12.5, 5.6, (0, -4)))}</g>' + note
    ), "150 172 724 724"


def agent_skills():
    """A pocket knife: one body, a different tool for each job."""
    def blade(angle, cls, shape):
        return f'<g transform="rotate({angle} 512 600)"><g class="blade {cls}" style="transform-origin:512px 600px">{shape}</g></g>'
    pencil = f'<path d="M480 600V292L512 226L544 292V600Z" fill="{AMBER}" stroke="{AMBER}" stroke-width="12" stroke-linejoin="round"/><path d="M497 262L512 230L527 262Z" fill="#231052" stroke="#231052" stroke-width="8" stroke-linejoin="round"/><path d="M480 300H544" stroke="#fff" stroke-opacity=".7" stroke-width="10"/>'
    lens = f'<path d="M512 600V330" stroke="{GREEN}" stroke-width="44" stroke-linecap="round"/><circle cx="512" cy="276" r="52" fill="#fff" stroke="{GREEN}" stroke-width="30"/>'
    wrench = f'<path d="M490 600V338C458 326 440 298 442 262C443 244 450 230 460 219L490 262H534L564 219C574 230 581 244 582 262C584 298 566 326 534 338V600Z" fill="{BLUE}" stroke="{BLUE}" stroke-width="10" stroke-linejoin="round"/>'
    brush = f'<path d="M512 600V340" stroke="{PINK}" stroke-width="40" stroke-linecap="round"/><path d="M472 330H552V296C552 270 536 262 530 226C500 238 472 262 472 296Z" fill="{PINK}" stroke="{PINK}" stroke-width="12" stroke-linejoin="round"/><path d="M472 330H552" stroke="#fff" stroke-opacity=".7" stroke-width="10"/>'
    check = '<circle cx="512" cy="278" r="62" fill="#8F7BFF"/><path d="M512 600V330" stroke="#8F7BFF" stroke-width="40"/><path transform="rotate(-38 512 278)" d="M484 280L505 301L542 258" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>'
    return (
        blade(-74, "blade-1", brush) + blade(74, "blade-5", lens) + blade(-38, "blade-2", wrench) + blade(38, "blade-4", check) + blade(0, "blade-3", pencil)
        + f'<g class="who" style="transform-origin:512px 808px">{symbol(512, 640, 2.3)}</g>'
    ), "136 134 752 752"


def site_lens():
    """Glasses on, reading your website."""
    rows = "".join(
        f'<g class="row row-{i + 1}"><circle cx="646" cy="{y}" r="17" fill="{c}"/><path d="M682 {y}H{w}" stroke="#D9CCFF" stroke-width="17" stroke-linecap="round"/></g>'
        for i, (y, w, c) in enumerate([(356, 790, GREEN), (418, 762, AMBER), (480, 800, GREEN), (542, 776, GREEN), (604, 796, "#FF8B61")])
    )
    page = (
        '<g class="page" style="transform-origin:560px 480px"><rect x="246" y="206" width="604" height="500" rx="46" fill="#fff" stroke="#C9B8FF" stroke-width="10"/>'
        '<path d="M246 292V252Q246 206 292 206H804Q850 206 850 252V292Z" fill="#E9E2FF"/>'
        f'<circle cx="296" cy="249" r="13" fill="{PINK}"/><circle cx="336" cy="249" r="13" fill="{AMBER}"/><circle cx="376" cy="249" r="13" fill="{GREEN}"/>'
        f'<rect x="424" y="235" width="376" height="28" rx="14" fill="#fff"/>{rows}</g>'
    )
    glasses = (
        '<g class="glasses"><g fill="#fff" stroke="#231052" stroke-width="6.5"><circle cx="48" cy="50" r="21"/><circle cx="102" cy="50" r="21"/></g>'
        '<path d="M69 47Q75 42 81 47M27 45L10 41M123 45L140 41" stroke="#231052" stroke-width="6.5" stroke-linecap="round"/></g>'
        '<g class="eyes" style="transform-origin:75px 50px"><g class="gaze"><circle cx="52" cy="50" r="7.5" fill="#231052"/><circle cx="106" cy="50" r="7.5" fill="#231052"/><circle cx="54.6" cy="47" r="2.4" fill="#fff"/><circle cx="108.6" cy="47" r="2.4" fill="#fff"/></g></g>'
    )
    return page + f'<g class="who" style="transform-origin:436px 806px">{symbol(436, 624, 2.5, extra=glasses)}</g>', "190 146 710 710"


def pi_cmux():
    """Pushing terminal panes apart without breaking what is in them."""
    def pane(cls, x, y, w, h, lines):
        return f'<g class="pane {cls}"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="40" fill="url(#chip)"/>{lines}</g>'
    def prompt(x, y, colour, rest):
        return (
            f'<path d="M{x} {y}L{x + 28} {y + 21}L{x} {y + 42}" stroke="{colour}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="M{x + 50} {y + 42}H{x + 50 + rest}" stroke="#fff" stroke-width="13" stroke-linecap="round"/>'
        )
    faint = lambda x, y, w: f'<path d="M{x} {y}H{x + w}" stroke="#8F7BFF" stroke-opacity=".75" stroke-width="12" stroke-linecap="round"/>'
    return (
        pane("pane-1", 190, 226, 300, 572, prompt(236, 282, "#43E09E", 78) + faint(238, 374, 150) + faint(238, 412, 104))
        + pane("pane-2", 534, 226, 300, 264, prompt(590, 282, "#FFD861", 90) + faint(592, 374, 120))
        + pane("pane-3", 534, 534, 300, 264, prompt(700, 700, "#E5AEF6", 40))
        + f'<g class="who" style="transform-origin:488px 738px">{symbol(488, 588, 2.05, extra=eyes(48, 22, 12.5, 5.6, (3, -1)))}</g>'
    ), "150 150 724 724"


def zeds(x, y):
    z = lambda px, py, s, o: f'<path class="zed" d="M{px} {py}H{px + s}L{px} {py + s}H{px + s}" stroke="#8361FF" stroke-opacity="{o}" stroke-width="{s * 0.24:.1f}" stroke-linecap="round" stroke-linejoin="round"/>'
    return f'<g class="zeds asleep">{z(x, y, 58, 1)}{z(x + 78, y - 74, 42, 0.75)}{z(x + 134, y - 128, 28, 0.5)}</g>'


def naboo():
    """Mostly retired, one eye open: it still has one job, putting labels on pull requests."""
    asleep = f'<g class="asleep">{closed_eye(52, 50)}<g class="eyes" style="transform-origin:98px 50px"><circle cx="98" cy="50" r="11.5" fill="#fff"/><g class="gaze"><circle cx="100" cy="52" r="5.2" fill="{INK}"/></g></g></g>'
    awake = f'<g class="awake">{eyes(50, 23)}</g>'
    tag = (
        '<g class="label" style="transform-origin:700px 560px"><path d="M612 520C640 508 660 520 688 556" stroke="#231052" stroke-width="9" stroke-linecap="round"/>'
        f'<path d="M690 520L836 520Q858 520 858 542V620Q858 642 836 642H690L642 594Q630 581 642 568Z" fill="{AMBER}"/><circle cx="688" cy="581" r="15" fill="#fff"/>'
        '<path d="M734 562H814M734 600H786" stroke="#fff" stroke-width="15" stroke-linecap="round"/></g>'
    )
    return f'<g class="who" style="transform-origin:456px 780px">{symbol(456, 590, 2.6, "url(#symbol)", extra=asleep + awake)}</g>' + tag + zeds(676, 372), "162 214 724 724"


def just_dev():
    """Gone, and quite happy about it. The terminal is off."""
    cross = lambda x: f'<path d="M{x - 7.5} 43L{x + 7.5} 58M{x + 7.5} 43L{x - 7.5} 58" stroke="{INK}" stroke-width="4.4" stroke-linecap="round"/>'
    gone = f'<g class="asleep">{cross(50)}{cross(100)}</g>'
    awake = f'<g class="awake">{eyes(50, 23)}</g>'
    halo = (
        '<g class="halo asleep" style="transform-origin:456px 330px"><ellipse cx="456" cy="330" rx="118" ry="32" stroke="#EAAC3C" stroke-width="22"/>'
        '<path d="M352 318C372 304 412 298 452 298" stroke="#FFD861" stroke-width="9" stroke-linecap="round"/></g>'
    )
    shadow = '<ellipse class="shadow asleep" style="transform-origin:456px 868px" cx="456" cy="868" rx="120" ry="15" fill="#9A8CCB" fill-opacity=".4"/>'
    off = (
        '<g class="chip"><g transform="translate(652 744)"><g class="asleep"><rect width="208" height="116" rx="32" fill="#5B4A8F"/><path d="M42 58H166" stroke="#B4A8DC" stroke-width="12" stroke-linecap="round"/></g>'
        '<g class="awake"><rect width="208" height="116" rx="32" fill="url(#chip)"/><path d="M40 32L76 58L40 84" stroke="#43E09E" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path class="cursor" d="M94 84H162" stroke="#fff" stroke-width="15" stroke-linecap="round"/></g></g></g>'
    )
    return shadow + f'<g class="ghost">{halo}<g class="who" style="transform-origin:456px 772px">{symbol(456, 590, 2.5, extra=gone + awake)}</g></g>' + off, "166 206 724 724"


def launchpad():
    """The rocket is still standing next to it, but nobody is going anywhere."""
    asleep = f'<g class="asleep">{closed_eye(50, 50)}{closed_eye(100, 50)}</g>'
    rocket = (
        '<g class="rocket" style="transform-origin:702px 760px">'
        f'<path d="M640 640L596 712V764L652 728Z" fill="{SLEEP_DEEP}" stroke="{SLEEP_DEEP}" stroke-width="12" stroke-linejoin="round"/><path d="M764 640L808 712V764L752 728Z" fill="{SLEEP_DEEP}" stroke="{SLEEP_DEEP}" stroke-width="12" stroke-linejoin="round"/>'
        '<path d="M702 356C764 420 784 520 772 624L756 740H648L632 624C620 520 640 420 702 356Z" fill="#fff" stroke="#C9B8FF" stroke-width="10" stroke-linejoin="round"/>'
        f'<path d="M702 356C734 389 755 431 766 478H638C649 431 670 389 702 356Z" fill="{PINK}" stroke="{PINK}" stroke-width="10" stroke-linejoin="round"/>'
        f'<circle cx="702" cy="566" r="40" fill="{BLUE}" stroke="{INK}" stroke-width="13"/><path d="M668 740H736V768H668Z" fill="{INK}" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/></g>'
    )
    pad = f'<path d="M214 806H830" stroke="{INK}" stroke-width="24" stroke-linecap="round"/><path d="M286 806L262 850M758 806L782 850" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
    return pad + rocket + f'<g class="who" style="transform-origin:400px 794px">{symbol(400, 630, 2.2, extra=asleep)}</g>' + zeds(468, 372), "162 180 724 724"


def survey_validator():
    """Asleep on a questionnaire it has already checked."""
    asleep = f'<g class="asleep">{closed_eye(50, 50)}{closed_eye(100, 50)}</g>'
    rows = ""
    for y, w, ok in [(452, 110, True), (540, 82, True), (628, 100, False)]:
        mark = f'<path d="M640 {y}L655 {y + 15}L681 {y - 14}"' if ok else f'<path d="M644 {y - 14}L676 {y + 14}M676 {y - 14}L644 {y + 14}"'
        rows += f'{mark} stroke="{GREEN if ok else "#FF8B61"}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M716 {y}H{716 + w}" stroke="#D9CCFF" stroke-width="17" stroke-linecap="round"/>'
    board = (
        '<g class="label" style="transform-origin:726px 340px"><rect x="592" y="352" width="272" height="360" rx="38" fill="#fff" stroke="#C9B8FF" stroke-width="10"/>'
        f'<path d="M668 334H788Q802 334 802 348V384H654V348Q654 334 668 334Z" fill="{AMBER}" stroke="{AMBER}" stroke-width="10" stroke-linejoin="round"/>{rows}</g>'
    )
    return board + f'<g class="who" style="transform-origin:436px 790px">{symbol(436, 614, 2.4, extra=asleep)}</g>' + zeds(478, 330), "170 160 724 724"


LOGOS = {
    "launchpad": launchpad, "survey-validator": survey_validator,
    "dev-center": dev_center, "rextop": rextop, "local-ci": local_ci, "courage": courage, "rex-agents": rex_agents,
    "little-person": little_person,
    "agent-skills": agent_skills, "site-lens": site_lens, "pi-cmux": pi_cmux, "naboo": naboo, "just-dev": just_dev,
}
RETIRED = {"naboo", "just-dev", "launchpad", "survey-validator"}


def tile(scene, box):
    """The rounded tile Dev Center's logo sits on, with the logo inside it."""
    x, y, w, _ = map(float, box.split())
    scale = 700 / w
    return (
        '<rect x="66" y="66" width="892" height="892" rx="212" fill="url(#tile)" stroke="url(#edge)" stroke-width="8"/>'
        f'<g transform="translate({162 - x * scale:.2f} {162 - y * scale:.2f}) scale({scale:.4f})">{scene}</g>'
    )


def write(slug, tiles=None):
    scene, box = LOGOS[slug]()
    if tiles:
        scene, box = tile(scene, box), "0 0 1024 1024"
    out = Path(tiles) if tiles else OUT
    # A still file has no stylesheet, so retired logos carry their sleeping colours with them.
    style = ""
    if slug in RETIRED:
        style = f"<style>.awake{{display:none}}.skin{{fill:{SLEEP}}}{'.ghost{opacity:.72}' if slug == 'just-dev' else ''}</style>"
    out.mkdir(parents=True, exist_ok=True)
    (out / f"{slug}.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}" fill="none">{DEFS}{style}{scene}</svg>\n'
    )


if __name__ == "__main__":
    folder = sys.argv[sys.argv.index("--tiles") + 1] if "--tiles" in sys.argv else None
    for name in LOGOS:
        write(name, folder)
    print(f"Wrote {len(LOGOS)} logos to {folder or OUT}")
