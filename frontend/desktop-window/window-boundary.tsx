// A page in our desktop window: upstream's pages are Big Picture pages, so the
// window carries Big Picture's root classes, controls and focus navigation.
// Adapted from SteamGridDB-Millennium.
import { useCallback, useRef } from 'react';
import type { ReactNode } from 'react';
import { startAppearance } from './appearance';
import { BigPicturePresentation, bigPictureRootClasses } from './big-picture-presentation';
import { DesktopNavigation } from './navigation';
import { tabbedPageSelector } from './steam-classes';
import { isolateFromTheme } from './theme-isolation';
import { dropDesktopUIClass } from './ui-class';

const pageStyles = (header = tabbedPageSelector('TabHeaderRowWrapper')) => `
html:has(.audioLoaderDesktopPage), body:has(.audioLoaderDesktopPage) {
  height: 100% !important;
  overflow: hidden !important;
}
body:has(.audioLoaderDesktopPage) .PopupFullWindow { height: 100% !important; }
body:has(.audioLoaderDesktopPage) .TitleBar {
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  z-index: 10 !important;
  background: transparent !important;
  pointer-events: none !important;
}
body:has(.audioLoaderDesktopPage) .TitleBar .window-controls { pointer-events: auto !important; }
.audioLoaderDesktopPage {
  position: relative !important;
  box-sizing: border-box !important;
  width: 100% !important;
  height: 100% !important;
  overflow: hidden !important;
  color: #fff !important;
  background: #0e141b !important;
  --gamepadui-current-footer-height: 0px !important;
}
/* Upstream's pages leave 40px for Big Picture's top bar, which this window
   doesn't have: the tab header shares its row with the window controls. */
.audioLoaderDesktopPage [id^="AudioLoaderDesktopPage-"] > div[style*="margin-top: 40px"] {
  margin-top: 0 !important;
  height: 100% !important;
}
.audioLoaderDesktopPage ${header} {
  background: rgba(14, 20, 27, .45) !important;
  backdrop-filter: blur(18px) saturate(1.25) !important;
  -webkit-app-region: drag !important;
}
/* The title bar's drag area lies over the top of the page, and the system
   takes clicks in a drag area before the page sees them: controls opt out. */
.audioLoaderDesktopPage :is([role="tab"], button, a, input, select, textarea, .Focusable) { -webkit-app-region: no-drag !important; }
`;

export const PageWindowBoundary = ({ pageClass, onWindow, onCancel, children }: {
  pageClass: string;
  onWindow: (owner: Window) => void;
  // Esc or B; without it, they close the window.
  onCancel?: () => void;
  children: ReactNode;
}) => {
  const release = useRef<(() => void) | undefined>(undefined);
  const attach = useCallback((node: HTMLDivElement | null) => {
    release.current?.();
    release.current = undefined;
    const owner = node?.ownerDocument.defaultView;
    if (!node || !owner) return;
    onWindow(owner);
    const restoreTheme = isolateFromTheme(node.ownerDocument);
    const restoreUi = dropDesktopUIClass(node.ownerDocument);
    // After isolation: Follow Theme asks it to let the theme's own file through.
    const stopAppearance = startAppearance(node.ownerDocument);
    release.current = () => {
      stopAppearance();
      restoreUi();
      restoreTheme();
    };
  }, [onWindow]);

  return (
    <div ref={attach} className={`${pageClass} ${bigPictureRootClasses}`}>
      <style>{pageStyles()}</style>
      <DesktopNavigation onCancel={onCancel}><BigPicturePresentation>{children}</BigPicturePresentation></DesktopNavigation>
    </div>
  );
};
