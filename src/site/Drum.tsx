// How the food is cooked: the drum itself, over the whole width, with the story pasted across it.
import { useContent } from '../lib/content';
import { findItem, sameName } from '../lib/posters';
import { ems, halve, stack } from '../lib/type';
import { Dish, Lines, Pic, Sheet } from './Print';
import { useUi, WallLink } from './ui';

export function Drum() {
  const c = useContent();
  const { posters } = useUi();
  const image = c.image('story.image');
  const title = c.text('story.title');
  const top = findItem(posters, (i) => sameName(i.name, c.text('hero.item')));
  return (
    <div className="drum">
      <div className="drum-top">
        {image && <Pic path={image.path} w={image.w} alt={image.alt} sizes="(max-width: 700px) 180vw, 100vw" className="drum-pic" eager high />}
        <h1><span className="sr-only">{title}</span><Lines lines={stack(title, 99)} className="only-wide" /><Lines lines={halve(title).map((text) => ({ text, em: ems(text) }))} className="only-slim" /></h1>
      </div>
      <div className="drum-posters">
        <Sheet ink="mango-pink" className="drum-intro"><p className="big">{c.text('story.intro')}</p></Sheet>
        <Sheet ink="black" className="drum-part"><h2 className="line-title">The night before</h2><p className="big">{c.text('story.marinade')}</p></Sheet>
        <Sheet ink="coral-mango" className="drum-part"><h2 className="line-title">On the fire</h2><p className="big">{c.text('story.fire')}</p>{top && <Dish item={top.item} sizes="(max-width: 700px) 60vw, 26vw" className="drum-dish" />}</Sheet>
        <Sheet ink="blue-lilac" className="drum-part is-last"><h2 className="line-title">Who cooks what</h2><p className="big">{c.text('story.islands')}</p><p><WallLink className="slab">See the menu</WallLink></p></Sheet>
      </div>
    </div>
  );
}
