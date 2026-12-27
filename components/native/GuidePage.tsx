import { Faq, inline } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "./registry";
import { Checklist, Evidence } from "./SiftTools";

const scenes = {
  islands: "Pink trees and waterfalls on floating islands",
  rift: "A red-cloaked explorer approaching a glowing rift",
  horn: "A goat horn and wooden note blocks in an ancient cavern",
};
type Scene = keyof typeof scenes;
const covers: Record<string, Scene> = {
  "release-date": "islands", biomes: "islands", dungeons: "rift", mielons: "horn", mod: "horn",
};

function Artwork({ scene, card = false }: { scene: Scene; card?: boolean }) {
  const base = "/images/guides/" + scene;
  return <img src={base + "640.webp"} width={640} height={360}
    srcSet={base + "640.webp 640w, " + base + "1280.webp 1280w"}
    sizes={card ? "(max-width: 720px) 92vw, 360px" : "(max-width: 760px) 92vw, 540px"}
    alt={card ? "" : scenes[scene]} decoding="async" />;
}

export function GameLinks(){
  return <figure className="sift-art">
    <nav aria-label="Choose your game" className="sift-grid">
      <a href="/release-date/"><Artwork scene="islands" card/><small>Official · 2027</small><strong>Java &amp; Bedrock →</strong>Track the release window and vanilla portal status.</a>
      <a href="/dungeons-ii/"><Artwork scene="rift" card/><small>Playable now</small><strong>Dungeons II →</strong>Enter through rifts and unlock The Humblers Awaken.</a>
      <a href="/mods/mielons-the-sift/"><Artwork scene="horn" card/><small>Community mod</small><strong>Mielon’s The Sift →</strong>Prepare the Ancient City portal with a saved checklist.</a>
    </nav>
    <figcaption>Fan illustrations · AI-generated</figcaption>
  </figure>
}

export default function GuidePage({route,content,config}: NativeRouteProps) {
  const key = route.contentKey;
  return <>
    <SiteHeader config={config} route={route}/>
    <main id="main" tabIndex={-1} className="sift-guide">
      <div className={covers[key] ? "sift-cover" : undefined}>
        <div>
          <h1 className="page-h1">{content.h1}</h1>
          <p className="hero-intro">{content.heroText}</p>
        </div>
        {covers[key] && <figure className="sift-art">
          <Artwork scene={covers[key]}/>
          <figcaption>Fan illustration · AI-generated</figcaption>
        </figure>}
      </div>
      {key==="home" && <GameLinks/>}
      {key==="checker" && <Evidence/>}
      {key==="update" && <section id="changelog"><p><a href="/updates.xml">Subscribe via RSS</a></p><Evidence timeline/></section>}
      {key==="mielons" && <Checklist/>}
      {content.sections.map(s=><section key={s.id} id={s.id}>
        <h2>{s.title}</h2><p>{inline(s.body)}</p>
        {s.id==="overview-tables" && <Evidence/>}
      </section>)}
      {content.faq?.length ? <section><h2>Frequently asked questions</h2><Faq items={content.faq}/></section> : null}
      <nav className="cta-row" aria-label="Related guides">
        {key!=="checker" && <a className="btn btn-primary" href="/tools/fact-checker/">Check a claim</a>}
        {key!=="update" && <a className="btn btn-secondary" href="/update/">Update tracker</a>}
        <a className="btn btn-secondary" href="/portal/">Portal guide</a>
      </nav>
    </main>
    <SiteFooter config={config}/>
  </>
}
