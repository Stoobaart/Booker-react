import { afterEach, describe, expect, it } from 'vitest';
import { useRef } from 'react';
import { render } from '@testing-library/react';
import InteractionMenu from './InteractionMenu';

const Owner = () => {
  const ref = useRef(null);
  return (
    <div className="owner" ref={ref}>
      <InteractionMenu anchorRef={ref} menuFor="derek">
        <button>Talk</button>
      </InteractionMenu>
    </div>
  );
};

describe('InteractionMenu', () => {
  afterEach(() => document.getElementById('interaction-menus')?.remove());

  it('is drawn in the menus layer over the scene, not inside what it belongs to', () => {
    const layer = document.createElement('div');
    layer.id = 'interaction-menus';
    document.body.append(layer);
    const { container } = render(<Owner />);
    const menu = layer.querySelector('.interaction-menu');
    expect(menu).not.toBeNull();
    expect(menu.dataset.menuFor).toBe('derek');
    expect(container.querySelector('.interaction-menu')).toBeNull();
  });

  it('without the layer (outside the game), goes in the page', () => {
    render(<Owner />);
    expect(document.body.querySelector('.interaction-menu button')).not.toBeNull();
  });
});
