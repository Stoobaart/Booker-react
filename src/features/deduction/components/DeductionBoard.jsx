import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  closeBoard,
  connectNodes,
  disconnectNodes,
  removeLooseStrings,
  moveNode,
  settleNode,
  placeNode,
  removeNode,
  selectBoardConnections,
  selectBoardNodes,
  nodeIdFor,
} from '../slices/deductionSlice';
import { selectNotebookTabs } from '../../investigation/slices/investigationSlice';
import { GENERAL_TAB } from '../../investigation/data/investigations';
import { investigationNotes } from '../../investigation/data/investigationNotes';
import { inventoryItems } from '../../inventory/data/items';
import { boards, boardForScene, canPinOn } from '../data/boards';
import deductions, { deductionsById } from '../data/deductions';
import { connectionIdFor, looseStrings, makesDeduction, stringMaking } from '../utils/deductionStrings';
import { clampToBoard, findFreeSpot, innerBox, isInside, toFraction, toLocal } from '../utils/boardMath';
import BoardSidebar from './BoardSidebar';
import BoardNode from './BoardNode';
import BoardStrings, { MISS_MS } from './BoardStrings';
import StringSpool from './StringSpool';
import { useToggleSound } from '../../../shared/hooks/useToggleSound';
import woodenDrawerSfx from '../../../assets/sfx/wooden-drawer.wav';
import { useT } from '../../i18n/hooks/useLanguage';
import './DeductionBoard.scss';

const DeductionBoard = () => {
  const isOpen = useSelector((state) => state.deduction.isBoardOpen);
  useToggleSound(isOpen, woodenDrawerSfx);
  if (!isOpen) return null;
  return <OpenBoard />;
};

// Remounted on each open, so it starts on the board for Frank's scene
const OpenBoard = () => {
  const dispatch = useDispatch();
  const t = useT();
  const tabs = useSelector(selectNotebookTabs);
  const scene = useSelector((state) => state.game?.currentScene);
  // A board shows once its investigation's notebook tab does
  const available = boards.filter((b) => tabs.some((tab) => tab.id === b.id));
  const [boardId, setBoardId] = useState(() => boardForScene(scene, available).id);
  const board = boards.find((b) => b.id === boardId);
  const nodes = useSelector((state) => selectBoardNodes(state, board.id));
  const connections = useSelector((state) => selectBoardConnections(state, board.id));
  const carried = useSelector((state) => state.inventory.items);
  const madeIds = useSelector((state) => state.deduction.madeDeductionIds);
  // Sprites from the definitions, since a saved sprite URL can go stale between builds
  const inventory = carried.map((item) => inventoryItems[item.id] ?? item);
  const overlayRef = useRef(null);
  const boardRef = useRef(null);
  const ghostRef = useRef(null);
  const pressedOverlay = useRef(false);
  // { from: 'sidebar' | 'board', kind, refId, ghost?, pos?, offset?, size? }
  const [drag, setDrag] = useState(null);
  // A string picked up: { from } with from null until it's tied to a node
  const [held, setHeld] = useState(null);
  const [selectedString, setSelectedString] = useState(null);
  // A string just tied that made no deduction: { connectionId, n }, while its X shows
  const [miss, setMiss] = useState(null);
  // Read each frame by the strings, in board px
  const pointerRef = useRef({ x: 0, y: 0 });

  const placed = new Set(nodes.map((node) => node.id));
  const notSeen = (kind) => (thing) => !placed.has(nodeIdFor(kind, thing.id));
  const pinnableNotes = (tab) => tab.groups.flatMap((group) => group.notes).filter((note) => note.pinnable !== false);
  // Only this board's investigation's notes, and any that belong to none
  const boardTabs = tabs.filter((tab) => tab.id === board.id || tab.id === GENERAL_TAB.id);
  const allNotes = boardTabs.flatMap(pinnableNotes);
  const sections = boardTabs
    .map((tab) => ({ id: tab.id, name: tab.name, notes: pinnableNotes(tab).filter(notSeen('note')) }))
    .filter((section) => section.notes.length);
  // Post-its made on this board and since taken off it
  const postIts = deductions.filter((d) => d.boardId === board.id && madeIds?.includes(d.id)).filter(notSeen('deduction'));
  // Likewise only this investigation's evidence, and any that belongs to none
  const boardItems = inventory.filter((item) => canPinOn(board.id, 'item', item.id));
  const items = boardItems.filter(notSeen('item'));

  const contentFor = (kind, refId) => {
    if (kind === 'note') return investigationNotes[refId];
    if (kind === 'deduction') return deductionsById[refId];
    return inventoryItems[refId] ?? carried.find((item) => item.id === refId);
  };

  // Each post-it's string, tied to the middle of the string that made it
  // Memoised, since the strings restart their animation when it changes
  const branches = useMemo(() => nodes
    .filter((node) => node.kind === 'deduction' && deductionsById[node.refId])
    .map((node) => ({
      id: `branch:${node.refId}`,
      nodeId: node.id,
      parentId: stringMaking(deductionsById[node.refId], connections),
    }))
    .filter((branch) => branch.parentId), [nodes, connections]);

  const boardBox = () => {
    const el = boardRef.current;
    return { rect: innerBox(el.getBoundingClientRect(), el), size: { width: el.clientWidth, height: el.clientHeight } };
  };

  // The cards on the board in board px, centred on their spots, leaving out those that `skip`
  const cardsOnBoard = (skip) => {
    const el = boardRef.current;
    return nodes.filter((node) => !skip(node)).flatMap((node) => {
      const card = el.querySelector(`[data-node-id="${node.id}"]`);
      if (!card) return [];
      return [{ x: node.x * el.clientWidth, y: node.y * el.clientHeight, width: card.offsetWidth, height: card.offsetHeight }];
    });
  };

  // A new post-it goes in the free space nearest where it was put, before it's painted; one at a time,
  // so each misses those settled before it
  useLayoutEffect(() => {
    const postIt = nodes.find((node) => node.needsSpot);
    const card = postIt && boardRef.current?.querySelector(`[data-node-id="${postIt.id}"]`);
    if (!card) return;
    const { size } = boardBox();
    const others = cardsOnBoard((node) => node.id === postIt.id || node.needsSpot);
    const spot = findFreeSpot({ x: postIt.x, y: postIt.y }, { width: card.offsetWidth, height: card.offsetHeight }, others, size);
    dispatch(settleNode({ boardId: board.id, nodeId: postIt.id, ...spot }));
  });

  const trackPointer = (clientX, clientY) => {
    const el = boardRef.current;
    pointerRef.current = toLocal(clientX, clientY, innerBox(el.getBoundingClientRect(), el), el.clientWidth);
  };

  const labelFor = (nodeId) => {
    const node = nodes.find((n) => n.id === nodeId);
    const content = node && contentFor(node.kind, node.refId);
    return t(content?.title ?? content?.name ?? content?.text ?? nodeId);
  };

  const handleSpoolPress = (e) => {
    setSelectedString(null);
    if (held) {
      setHeld(null);
      return;
    }
    trackPointer(e.clientX, e.clientY);
    setHeld({ from: null });
  };

  // Ties the held string to a node; the second node connects them. The same node again lets go.
  const tieString = (e, node) => {
    e.preventDefault();
    e.stopPropagation();
    if (!held.from) {
      setHeld({ from: node.id });
      return;
    }
    const id = connectionIdFor(held.from, node.id);
    if (node.id !== held.from && !connections.some((c) => c.id === id)) {
      const strung = { id, from: held.from, to: node.id };
      dispatch(connectNodes({ boardId: board.id, from: held.from, to: node.id }));
      const boardDeductions = deductions.filter((d) => d.boardId === board.id);
      if (!makesDeduction(boardDeductions, connections, strung)) setMiss((m) => ({ connectionId: id, n: (m?.n ?? 0) + 1 }));
    }
    setHeld(null);
  };

  useEffect(() => {
    if (!miss) return undefined;
    const timer = setTimeout(() => setMiss(null), MISS_MS);
    return () => clearTimeout(timer);
  }, [miss]);

  useEffect(() => {
    if (!held && !selectedString) return undefined;
    const handleMove = (e) => trackPointer(e.clientX, e.clientY);
    const handleKey = (e) => {
      if (e.key !== 'Escape') return;
      setHeld(null);
      setSelectedString(null);
    };
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('keydown', handleKey);
    };
  }, [held, selectedString]);

  const ghostAt = (clientX, clientY) => {
    const el = overlayRef.current;
    return toLocal(clientX, clientY, el.getBoundingClientRect(), el.offsetWidth);
  };

  const nodePosition = (current, clientX, clientY) => {
    const { rect, size } = boardBox();
    const pointer = toFraction(clientX, clientY, rect);
    const pos = { x: pointer.x + current.offset.x, y: pointer.y + current.offset.y };
    return clampToBoard(pos, current.size, size);
  };

  // A card the edge pushes back onto the cork goes in free space rather than onto another card;
  // one let go of on top of another stays there
  const dropPosition = (current, nodeId, clientX, clientY) => {
    const pos = nodePosition(current, clientX, clientY);
    const { rect, size } = boardBox();
    const pointer = toFraction(clientX, clientY, rect);
    const pushed = pos.x !== pointer.x + current.offset.x || pos.y !== pointer.y + current.offset.y;
    return pushed ? findFreeSpot(pos, current.size, cardsOnBoard((node) => node.id === nodeId), size) : pos;
  };

  const startSidebarDrag = (e, kind, refId) => {
    if (e.button !== 0) return;
    e.preventDefault();
    setDrag({ from: 'sidebar', kind, refId, ghost: ghostAt(e.clientX, e.clientY) });
  };

  const startNodeDrag = (e, node) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const pointer = toFraction(e.clientX, e.clientY, boardBox().rect);
    setDrag({
      from: 'board',
      nodeId: node.id,
      offset: { x: node.x - pointer.x, y: node.y - pointer.y },
      size: { width: e.currentTarget.offsetWidth, height: e.currentTarget.offsetHeight },
      pos: { x: node.x, y: node.y },
    });
  };

  useEffect(() => {
    if (!drag) return undefined;

    const handleMove = (e) => {
      setDrag((current) => current && (current.from === 'sidebar'
        ? { ...current, ghost: ghostAt(e.clientX, e.clientY) }
        : { ...current, pos: nodePosition(current, e.clientX, e.clientY) }));
    };

    const handleUp = (e) => {
      if (drag.from === 'board') {
        const { x, y } = dropPosition(drag, drag.nodeId, e.clientX, e.clientY);
        dispatch(moveNode({ boardId: board.id, nodeId: drag.nodeId, x, y }));
      } else if (isInside(toFraction(e.clientX, e.clientY, boardBox().rect))) {
        const ghost = ghostRef.current;
        const size = { width: ghost?.offsetWidth ?? 0, height: ghost?.offsetHeight ?? 0 };
        const { x, y } = dropPosition({ offset: { x: 0, y: 0 }, size }, nodeIdFor(drag.kind, drag.refId), e.clientX, e.clientY);
        dispatch(placeNode({ boardId: board.id, kind: drag.kind, refId: drag.refId, x, y }));
      }
      setDrag(null);
    };

    const handleCancel = () => setDrag(null);

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleCancel);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleCancel);
    };
  });

  const handleClose = () => dispatch(closeBoard());

  const switchBoard = (id) => {
    setBoardId(id);
    setDrag(null);
    setHeld(null);
    setSelectedString(null);
    setMiss(null);
  };

  // Pressing anywhere else lets go of a held string or deselects one; only a press that does neither can close the board
  const handleOverlayPointerDown = (e) => {
    const busy = held || selectedString;
    setHeld(null);
    setSelectedString(null);
    pressedOverlay.current = !busy && e.target === e.currentTarget;
  };

  // A drag let go outside the dialog also ends in a click on the overlay
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && pressedOverlay.current) handleClose();
    pressedOverlay.current = false;
  };

  const ghostContent = drag?.from === 'sidebar' ? contentFor(drag.kind, drag.refId) : null;

  return (
    <div
      ref={overlayRef}
      className={`deduction-overlay${drag ? ' deduction-overlay--dragging' : ''}${held ? ' deduction-overlay--holding' : ''}`}
      onPointerDown={handleOverlayPointerDown}
      onClick={handleOverlayClick}
    >
      <div className="deduction-board" role="dialog" aria-label={t("ui.hud.deductions")} onClick={(e) => e.stopPropagation()}>
        <button className="deduction-board__close" onClick={handleClose}>X</button>
        <BoardSidebar
          sections={sections}
          postIts={postIts}
          items={items}
          hasNotes={allNotes.length > 0 || postIts.length > 0}
          hasItems={boardItems.length > 0}
          onStartDrag={startSidebarDrag}
        />
        <div className="deduction-board__main">
          {available.length > 1 && (
            <div className="deduction-board__tabs" role="tablist">
              {available.map((b) => (
                <button
                  key={b.id}
                  role="tab"
                  aria-selected={b.id === board.id}
                  className={`deduction-board__tab${b.id === board.id ? ' deduction-board__tab--active' : ''}`}
                  onClick={() => switchBoard(b.id)}
                >
                  {t(b.name)}
                </button>
              ))}
            </div>
          )}
          {/* Keyed, so the strings start afresh on another board */}
          <div key={board.id} ref={boardRef} className="deduction-board__cork" aria-label={t('ui.board.cork', { name: t(board.name) })}>
            <span className="deduction-board__label">{t(board.name)}</span>
            <button
              className="deduction-board__tidy"
              data-tip={t("ui.board.tidyTip")}
              aria-description={t("ui.board.tidyTip")}
              disabled={held !== null || looseStrings(deductions, connections).length === 0}
              onClick={() => {
                dispatch(removeLooseStrings({ boardId: board.id }));
                setSelectedString(null);
              }}
            >
              {t('ui.board.tidy')}
            </button>
            {nodes.map((node) => {
              const content = contentFor(node.kind, node.refId);
              if (!content) return null;
              const dragging = drag?.nodeId === node.id;
              const { x, y } = dragging ? drag.pos : node;
              return (
                <BoardNode
                  key={node.id}
                  kind={node.kind}
                  content={content}
                  className={dragging ? 'board-node--dragging' : ''}
                  style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
                  onPointerDown={(e) => (held ? tieString(e, node) : startNodeDrag(e, node))}
                  onRemove={held ? undefined : () => dispatch(removeNode({ boardId: board.id, nodeId: node.id }))}
                />
              );
            })}
            <BoardStrings
              connections={connections}
              branches={branches}
              held={held}
              pointerRef={pointerRef}
              selectedId={selectedString}
              miss={miss}
              onSelect={setSelectedString}
              onCut={(id) => {
                dispatch(disconnectNodes({ boardId: board.id, connectionId: id }));
                setSelectedString(null);
              }}
              labelFor={labelFor}
            />
          </div>
          <div className="deduction-board__ledge">
            <StringSpool held={held !== null} onPress={handleSpoolPress} />
          </div>
        </div>
      </div>
      {ghostContent && (
        <BoardNode
          nodeRef={ghostRef}
          kind={drag.kind}
          content={ghostContent}
          className="board-node--ghost"
          style={{ left: drag.ghost.x, top: drag.ghost.y }}
        />
      )}
    </div>
  );
};

export default DeductionBoard;
