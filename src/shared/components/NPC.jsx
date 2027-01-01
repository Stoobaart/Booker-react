import { useState, useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { usePlayer } from '../../features/player/context/PlayerContext';
import NPCDialogueModal from './NPCDialogueModal';
import { useT } from '../../features/i18n/hooks/useLanguage';
import useInteractionMenu from '../hooks/useInteractionMenu';
import useNpcName from '../hooks/useNpcName';
import useIdleAnimation from '../hooks/useIdleAnimation';
import usePatrol from '../hooks/usePatrol';
import usePhotoShoot from '../hooks/usePhotoShoot';
import CameraFlash from './CameraFlash';
import InteractionMenu from './InteractionMenu';
import { isSpriteHit } from '../utils/spriteHitTest';
import { depthScaleAt } from '../utils/pedestrianWalk';
import { getFacingDirection } from '../../features/player/utils/playerMath';
import usePlayerBehind from '../../features/player/hooks/usePlayerBehind';
import { reportTutorialAction } from '../../features/tutorial/slices/tutorialSlice';
import inspectSprite from '../../assets/images/objects/inspect.png';
import talkSprite from '../../assets/images/objects/talk.png';
import './NPC.scss';

// lens: where the camera is, from the feet of a sprite drawn facing right
const lensPosition = (feet, lens, facing, size = 1) => ({
  x: parseFloat(feet.x) + (facing === 'left' ? -lens.x : lens.x) * size,
  y: parseFloat(feet.y) + lens.y * size,
});

// depth: Frank's perspective for the scene ({ top, bottom, scale, backScale }) and sizedAt, the feet y at which the
// sprite sheet is drawn its given size; nearer or further back, it's drawn bigger or smaller, as Frank is
const sizeAt = (feetY, depth) => (depth ? depthScaleAt(feetY, depth) / depthScaleAt(depth.sizedAt, depth) : 1);

const NPC = ({ npc, onInspect }) => {
  const t = useT();
  const name = useNpcName(npc);
  const [showMenu, setShowMenu] = useInteractionMenu();
  const [showDialogue, setShowDialogue] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  // Frank is on his way over to talk: stay put for him
  const [approaching, setApproaching] = useState(false);
  const spriteRef = useRef(null);
  const npcRef = useRef(null);
  const dispatch = useDispatch();
  const { walkTo, setMovingObstacle } = usePlayer();
  const { spriteSheet } = npc;
  const held = showMenu || approaching || showDialogue;
  const patrol = usePatrol(npc.patrol, held);
  const position = patrol?.position ?? npc.position;
  const idleAnimation = useIdleAnimation(spriteSheet);
  const standing = Boolean(patrol) && !patrol.walking && !held;
  const photo = usePhotoShoot(patrol?.spot, standing, spriteSheet?.photograph?.duration);
  const animation = patrol?.walking ? spriteSheet.walk : photo.subject ? spriteSheet.photograph : idleAnimation;
  // position.y is the NPC's feet
  const feetY = parseFloat(position.y) * (position.y.endsWith('rem') ? 16 : 1);
  const playerBehind = usePlayerBehind(feetY);
  const size = sizeAt(feetY, npc.depth);

  const interactive = npc.interactive !== false;
  // facing left, its frame is flipped
  const mirrored = patrol?.facing === 'left';
  // A hotspot under the sprite wins: drawn over Frank, the NPC mustn't take clicks meant for what's behind them
  const hotspotUnder = (e) =>
    document.elementsFromPoint?.(e.clientX, e.clientY).find((el) => el.classList?.contains('hotspot__area'));
  const isOnSprite = (e) =>
    interactive && isSpriteHit(spriteRef.current, e.clientX, e.clientY, mirrored) && !hotspotUnder(e);

  // Clicks on the sprite's transparent pixels, or on a hotspot, go to whatever is underneath
  const passThrough = (e) => {
    const below = hotspotUnder(e) ?? document
      .elementsFromPoint(e.clientX, e.clientY)
      .find((el) => !e.currentTarget.contains(el));
    below?.dispatchEvent(
      new MouseEvent(e.type, { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY }),
    );
  };

  const handleClick = (e) => {
    e.stopPropagation();
    if (!isOnSprite(e)) {
      setShowMenu(false);
      passThrough(e);
      return;
    }
    if (!showMenu) dispatch(reportTutorialAction(`menu:${npc.id}`));
    setShowMenu(!showMenu);
  };

  const handleDoubleClick = (e) => {
    e.stopPropagation();
    if (!isOnSprite(e)) passThrough(e);
  };

  const approach = (then) => {
    const talkPosition = patrol?.spot.talkPosition ?? npc.talkPosition;
    const { x, y } = talkPosition ?? position;
    const face = talkPosition ? getFacingDirection(x, position.x) : undefined;
    setApproaching(true);
    walkTo(x, y, () => {
      setApproaching(false);
      then?.();
    }, { face });
  };

  // Frank walks round a patrolling NPC wherever it is (or is heading)
  const footprint = npc.patrol?.footprint;
  useEffect(() => {
    if (!footprint) return;
    const [x, y] = [parseFloat(position.x), parseFloat(position.y)];
    setMovingObstacle(npc.id, {
      left: x - footprint.width / 2,
      right: x + footprint.width / 2,
      top: y - footprint.depth,
      bottom: y + footprint.depth / 4,
    });
    return () => setMovingObstacle(npc.id, null);
  }, [footprint, npc.id, position.x, position.y, setMovingObstacle]);

  // Another click sends Frank elsewhere, and his walk here never finishes
  useEffect(() => {
    if (!approaching) return;
    const giveUp = () => setApproaching(false);
    document.addEventListener('click', giveUp);
    return () => document.removeEventListener('click', giveUp);
  }, [approaching]);

  const handleInspect = (e) => {
    e.stopPropagation();
    setShowMenu(false);
    approach(onInspect);
  };

  const handleTalk = (e) => {
    e.stopPropagation();
    setShowMenu(false);
    approach(() => setShowDialogue(true));
  };

  return (
    <>
      <div
        ref={npcRef}
        className={`npc${isHovered ? ' npc--hovered' : ''}${playerBehind ? ' npc--over-player' : ''}${interactive ? '' : ' npc--scenery'}${patrol?.facing === 'left' ? ' npc--facing-left' : ''}`}
        style={{
          top: position.y,
          left: position.x,
          transition: patrol?.walking ? `top ${patrol.legMs}ms linear, left ${patrol.legMs}ms linear` : 'none',
        }}
        data-id={npc.id}
        {...(interactive && {
          onClick: handleClick,
          onDoubleClick: handleDoubleClick,
          onMouseMove: (e) => setIsHovered(isOnSprite(e)),
          onMouseLeave: () => setIsHovered(false),
        })}
      >
        {showMenu && (
          <InteractionMenu anchorRef={npcRef} menuFor={npc.id}>
            {onInspect && (
              <button className="interaction-btn" aria-label={t('ui.interaction.inspect', { name })} onClick={handleInspect}>
                <div className="inspect-icon" style={{ backgroundImage: `url(${inspectSprite})` }} />
              </button>
            )}
            {npc.talks !== false && (
              <button className="interaction-btn" aria-label={t('ui.interaction.talk', { name })} onClick={handleTalk}>
                <div
                  className="talk-icon"
                  style={{ backgroundImage: `url(${talkSprite})` }}
                />
              </button>
            )}
          </InteractionMenu>
        )}
        {spriteSheet ? (
          <div className="npc__shadow">
            <div
              className="npc__sprite-frame"
              // Sized, not scaled, so the pixels stay sharp; grows or shrinks as it walks, in step
              style={{
                width: size === 1 ? spriteSheet.width : `calc(${spriteSheet.width} * ${size})`,
                height: size === 1 ? spriteSheet.height : `calc(${spriteSheet.height} * ${size})`,
                transition: patrol?.walking ? `width ${patrol.legMs}ms linear, height ${patrol.legMs}ms linear` : 'none',
              }}
            >
              {/* Keyed so the CSS animation restarts from frame 0 on each change */}
              <img
                key={animation.name}
                ref={spriteRef}
                src={npc.sprite}
                alt={name}
                className="npc__sprite npc__sprite--sheet"
                data-animation={animation.name}
                style={{
                  '--columns': spriteSheet.columns,
                  '--rows': spriteSheet.rows,
                  '--row': animation.row,
                  '--frames': animation.frames,
                  '--duration': `${animation.duration}ms`,
                }}
              />
            </div>
          </div>
        ) : (
          <img ref={spriteRef} src={npc.sprite} alt={name} className="npc__sprite" />
        )}
      </div>

      {photo.subject && (
        <CameraFlash
          key={photo.shot}
          from={lensPosition(position, spriteSheet.lens, patrol.facing, size)}
          to={photo.subject}
          delay={spriteSheet.photograph.flashAt}
        />
      )}

      {showDialogue && (
        <NPCDialogueModal npc={npc} script={npc.script} onClose={() => setShowDialogue(false)} />
      )}
    </>
  );
};

export default NPC;
