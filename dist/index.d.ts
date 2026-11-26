import { EventEmitter } from 'node:events';
import { BrowserWindow, Rectangle, BrowserWindowConstructorOptions, WebPreferences } from 'electron';
import { type TrackerEvent } from './wayland/tracker';
export { layerShellUsable, probeWaylandHost, type HostFeatures, type WaylandOutput } from './wayland/host';
export { adoptLayerWindow, getLayerWindow, getLayerPointer, releaseLayerKeyboards, type LayerWindow, type LayerWindowOptions } from './wayland/layer-window';
export { setLayerShortcutHandler } from './wayland/layer-window';
export { FocusArbiter, type TrackerEvent } from './wayland/tracker';
/** Follows the target window once attached. */
interface TargetTracker {
    setTitles(titles: string[]): void;
    clear(): void;
    /** Returns keyboard focus to the target. */
    focusTarget(): void;
    stop(): void;
}
/** Follows the target for the layer-shell backend. */
export type LayerTracker = TargetTracker;
/** Builds an app's own layer-shell tracker, for example one that reads exact
 *  geometry from a compositor IPC. It reports through `emit`. */
export type LayerTrackerFactory = (titles: string[], emit: (event: TrackerEvent) => void) => LayerTracker;
export interface AttachEvent {
    hasAccess: boolean | undefined;
    isFullscreen: boolean | undefined;
    titleIndex: number;
    x: number;
    y: number;
    width: number;
    height: number;
}
export interface FullscreenEvent {
    isFullscreen: boolean;
}
export interface MoveresizeEvent {
    x: number;
    y: number;
    width: number;
    height: number;
}
export interface AttachOptions {
    hasTitleBarOnMac?: boolean;
}
export declare const OVERLAY_WINDOW_OPTS: BrowserWindowConstructorOptions;
/** Web preferences a window needs before `adoptLayerWindow` can present it
 *  as a layer-shell surface. Merge into the window's own webPreferences. */
export declare const LAYER_SHELL_WEB_PREFERENCES: WebPreferences;
/** Clipboard through the Wayland host's data-control connection. Chromium
 *  only sees the Wayland clipboard while one of its own windows is focused,
 *  which an overlay over a game never is. */
export declare const waylandClipboard: {
    available(): boolean;
    readText(): string;
    readHTML(): string;
    writeText(text: string): void;
    write(data: {
        text?: string;
        html?: string;
    }): void;
    clear(): void;
};
declare class OverlayControllerGlobal {
    private isInitialized;
    private electronWindow?;
    targetBounds: Rectangle;
    targetHasFocus: boolean;
    private focusNext;
    private macTitleBarHeight;
    private attachOptions;
    private tracker;
    private layerShell;
    private createLayerTracker;
    private x11Arbiter;
    readonly events: EventEmitter<[never]>;
    constructor();
    private handleFullscreen;
    private updateOverlayBounds;
    private handler;
    /** X11 target tracking while the overlay is a layer surface: keyboard focus
     *  in the overlay deactivates the X11 target, which must not hide it. */
    private arbitrateX11Event;
    private emitTrackerEvent;
    /**
     * Presents overlays as wlr-layer-shell surfaces through the Wayland host
     * (see src/lib/wayland/README.md). For Electron running with
     * `--ozone-platform=wayland`; call before `attachByTitle`. Overlay windows
     * must be created with `LAYER_SHELL_WEB_PREFERENCES`. Returns false when the
     * compositor lacks layer-shell v4 or the host is not installed.
     * `createTracker` replaces the built-in target tracking.
     */
    useLayerShell(createTracker?: LayerTrackerFactory): boolean;
    get isLayerShell(): boolean;
    /**
     * Create a dummy window to calculate the title bar height on Mac. We use
     * the title bar height to adjust the size of the overlay to not overlap
     * the title bar. This helps Mac match the behaviour on Windows/Linux.
     */
    private calculateMacTitleBarHeight;
    /** If we're on a Mac, adjust the bounds to not overlap the title bar */
    private adjustBoundsForMacTitleBar;
    activateOverlay(): void;
    focusTarget(): void;
    attachByTitle(electronWindow: BrowserWindow | undefined, targetWindowTitle: string, options?: AttachOptions): void;
    attachByTitles(electronWindow: BrowserWindow | undefined, targetWindowTitles: string[], options?: AttachOptions): void;
    /** Tracks the target once the Wayland host reports its globals. Until then
     *  the tracker only records the titles. */
    private attachLayerShell;
    private startLayerTracker;
    setTargetTitles(titles: string[]): void;
    clearTarget(): void;
    stopHook(): void;
    screenshot(): Buffer;
}
export declare const OverlayController: OverlayControllerGlobal;
