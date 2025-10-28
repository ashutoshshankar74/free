"use strict";
// import { BrowserWindow, screen } from "electron"
// import { AppState } from "main"
// import path from "node:path"
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WindowHelper = void 0;
// const isDev = process.env.NODE_ENV === "development"
// const startUrl = isDev
//   ? "http://localhost:5180"
//   : `file://${path.join(__dirname, "../dist/index.html")}`
// export class WindowHelper {
//   private mainWindow: BrowserWindow | null = null
//   private isWindowVisible: boolean = false
//   private windowPosition: { x: number; y: number } | null = null
//   private windowSize: { width: number; height: number } | null = null
//   private appState: AppState
//   // Initialize with explicit number type and 0 value
//   private screenWidth: number = 0
//   private screenHeight: number = 0
//   private step: number = 0
//   private currentX: number = 0
//   private currentY: number = 0
//   constructor(appState: AppState) {
//     this.appState = appState
//   }
//   public setWindowDimensions(width: number, height: number): void {
//     if (!this.mainWindow || this.mainWindow.isDestroyed()) return
//     // Get current window position
//     const [currentX, currentY] = this.mainWindow.getPosition()
//     // Get screen dimensions
//     const primaryDisplay = screen.getPrimaryDisplay()
//     const workArea = primaryDisplay.workAreaSize
//     // Use 75% width if debugging has occurred, otherwise use 60%
//     const maxAllowedWidth = Math.floor(
//       workArea.width * (this.appState.getHasDebugged() ? 0.75 : 0.5)
//     )
//     // Ensure width doesn't exceed max allowed width and height is reasonable
//     const newWidth = Math.min(width + 32, maxAllowedWidth)
//     const newHeight = Math.ceil(height)
//     // Center the window horizontally if it would go off screen
//     const maxX = workArea.width - newWidth
//     const newX = Math.min(Math.max(currentX, 0), maxX)
//     // Update window bounds
//     this.mainWindow.setBounds({
//       x: newX,
//       y: currentY,
//       width: newWidth,
//       height: newHeight
//     })
//     // Update internal state
//     this.windowPosition = { x: newX, y: currentY }
//     this.windowSize = { width: newWidth, height: newHeight }
//     this.currentX = newX
//   }
//   public createWindow(): void {
//     if (this.mainWindow !== null) return
//     const primaryDisplay = screen.getPrimaryDisplay()
//     const workArea = primaryDisplay.workAreaSize
//     this.screenWidth = workArea.width
//     this.screenHeight = workArea.height
//     this.step = Math.floor(this.screenWidth / 10) // 10 steps
//     this.currentX = 0 // Start at the left
//     const windowSettings: Electron.BrowserWindowConstructorOptions = {
//       height: 600,
//       minWidth: undefined,
//       maxWidth: undefined,
//       x: this.currentX,
//       y: 0,
//       webPreferences: {
//         nodeIntegration: true,
//         contextIsolation: true,
//         preload: path.join(__dirname, "preload.js")
//       },
//       show: true,
//       alwaysOnTop: true,
//       frame: false,
//       transparent: true,
//       fullscreenable: false,
//       hasShadow: false,
//       backgroundColor: "#00000000",
//       focusable: true
//     }
//     this.mainWindow = new BrowserWindow(windowSettings)
//     // this.mainWindow.webContents.openDevTools()
//     this.mainWindow.setContentProtection(true)
//     if (process.platform === "darwin") {
//       this.mainWindow.setVisibleOnAllWorkspaces(true, {
//         visibleOnFullScreen: true
//       })
//       this.mainWindow.setHiddenInMissionControl(true)
//       this.mainWindow.setAlwaysOnTop(true, "floating")
//     }
//     if (process.platform === "linux") {
//       // Linux-specific optimizations for stealth overlays
//       if (this.mainWindow.setHasShadow) {
//         this.mainWindow.setHasShadow(false)
//       }
//       this.mainWindow.setFocusable(false)
//     } 
//     this.mainWindow.setSkipTaskbar(true)
//     this.mainWindow.setAlwaysOnTop(true)
//     this.mainWindow.loadURL(startUrl).catch((err) => {
//       console.error("Failed to load URL:", err)
//     })
//     const bounds = this.mainWindow.getBounds()
//     this.windowPosition = { x: bounds.x, y: bounds.y }
//     this.windowSize = { width: bounds.width, height: bounds.height }
//     this.currentX = bounds.x
//     this.currentY = bounds.y
//     this.setupWindowListeners()
//     this.isWindowVisible = true
//   }
//   private setupWindowListeners(): void {
//     if (!this.mainWindow) return
//     this.mainWindow.on("move", () => {
//       if (this.mainWindow) {
//         const bounds = this.mainWindow.getBounds()
//         this.windowPosition = { x: bounds.x, y: bounds.y }
//         this.currentX = bounds.x
//         this.currentY = bounds.y
//       }
//     })
//     this.mainWindow.on("resize", () => {
//       if (this.mainWindow) {
//         const bounds = this.mainWindow.getBounds()
//         this.windowSize = { width: bounds.width, height: bounds.height }
//       }
//     })
//     this.mainWindow.on("closed", () => {
//       this.mainWindow = null
//       this.isWindowVisible = false
//       this.windowPosition = null
//       this.windowSize = null
//     })
//   }
//   public getMainWindow(): BrowserWindow | null {
//     return this.mainWindow
//   }
//   public isVisible(): boolean {
//     return this.isWindowVisible
//   }
//   public hideMainWindow(): void {
//     if (!this.mainWindow || this.mainWindow.isDestroyed()) {
//       console.warn("Main window does not exist or is destroyed.")
//       return
//     }
//     const bounds = this.mainWindow.getBounds()
//     this.windowPosition = { x: bounds.x, y: bounds.y }
//     this.windowSize = { width: bounds.width, height: bounds.height }
//     this.mainWindow.hide()
//     this.isWindowVisible = false
//   }
//   public showMainWindow(): void {
//     if (!this.mainWindow || this.mainWindow.isDestroyed()) {
//       console.warn("Main window does not exist or is destroyed.")
//       return
//     }
//     if (this.windowPosition && this.windowSize) {
//       this.mainWindow.setBounds({
//         x: this.windowPosition.x,
//         y: this.windowPosition.y,
//         width: this.windowSize.width,
//         height: this.windowSize.height
//       })
//     }
//     this.mainWindow.showInactive()
//     this.isWindowVisible = true
//   }
//   public toggleMainWindow(): void {
//     if (this.isWindowVisible) {
//       this.hideMainWindow()
//     } else {
//       this.showMainWindow()
//     }
//   }
//   // New methods for window movement
//   public moveWindowRight(): void {
//     if (!this.mainWindow) return
//     const windowWidth = this.windowSize?.width || 0
//     const halfWidth = windowWidth / 2
//     // Ensure currentX and currentY are numbers
//     this.currentX = Number(this.currentX) || 0
//     this.currentY = Number(this.currentY) || 0
//     this.currentX = Math.min(
//       this.screenWidth - halfWidth,
//       this.currentX + this.step
//     )
//     this.mainWindow.setPosition(
//       Math.round(this.currentX),
//       Math.round(this.currentY)
//     )
//   }
//   public moveWindowLeft(): void {
//     if (!this.mainWindow) return
//     const windowWidth = this.windowSize?.width || 0
//     const halfWidth = windowWidth / 2
//     // Ensure currentX and currentY are numbers
//     this.currentX = Number(this.currentX) || 0
//     this.currentY = Number(this.currentY) || 0
//     this.currentX = Math.max(-halfWidth, this.currentX - this.step)
//     this.mainWindow.setPosition(
//       Math.round(this.currentX),
//       Math.round(this.currentY)
//     )
//   }
//   public moveWindowDown(): void {
//     if (!this.mainWindow) return
//     const windowHeight = this.windowSize?.height || 0
//     const halfHeight = windowHeight / 2
//     // Ensure currentX and currentY are numbers
//     this.currentX = Number(this.currentX) || 0
//     this.currentY = Number(this.currentY) || 0
//     this.currentY = Math.min(
//       this.screenHeight - halfHeight,
//       this.currentY + this.step
//     )
//     this.mainWindow.setPosition(
//       Math.round(this.currentX),
//       Math.round(this.currentY)
//     )
//   }
//   public moveWindowUp(): void {
//     if (!this.mainWindow) return
//     const windowHeight = this.windowSize?.height || 0
//     const halfHeight = windowHeight / 2
//     // Ensure currentX and currentY are numbers
//     this.currentX = Number(this.currentX) || 0
//     this.currentY = Number(this.currentY) || 0
//     this.currentY = Math.max(-halfHeight, this.currentY - this.step)
//     this.mainWindow.setPosition(
//       Math.round(this.currentX),
//       Math.round(this.currentY)
//     )
//   }
// }
const electron_1 = require("electron");
const node_path_1 = __importDefault(require("node:path"));
const isDev = process.env.NODE_ENV === "development";
const startUrl = isDev
    ? "http://localhost:5180"
    : `file://${node_path_1.default.join(__dirname, "../dist/index.html")}`;
// Assuming AppState is defined elsewhere
// interface AppState { getHasDebugged(): boolean } 
class WindowHelper {
    mainWindow = null;
    isWindowVisible = false;
    windowPosition = null;
    windowSize = null;
    appState;
    // Initialize with explicit number type and 0 value
    screenWidth = 0;
    screenHeight = 0;
    step = 0; // Reinstated for movement
    currentX = 0; // Reinstated for movement
    currentY = 0; // Reinstated for movement
    constructor(appState) {
        this.appState = appState;
    }
    setWindowDimensions(width, height) {
        if (!this.mainWindow || this.mainWindow.isDestroyed())
            return;
        // Get current window position
        const [currentX, currentY] = this.mainWindow.getPosition();
        // Get screen work area (space available for apps)
        const primaryDisplay = electron_1.screen.getPrimaryDisplay();
        const workArea = primaryDisplay.workAreaSize;
        // Use 75% width if debugging has occurred, otherwise use 50%
        const maxAllowedWidth = Math.floor(workArea.width * (this.appState.getHasDebugged() ? 0.75 : 0.5));
        // Ensure width doesn't exceed max allowed width and height is reasonable
        // We use minWidth/maxWidth from settings in createWindow to constrain size.
        const newWidth = Math.min(width + 32, maxAllowedWidth);
        const newHeight = Math.ceil(height);
        // Center the window horizontally if it would go off screen
        // This logic is kept to handle centering on width change, though 
        // the movement functions will override this during user interaction.
        const maxX = workArea.width - newWidth;
        const newX = Math.min(Math.max(currentX, 0), maxX);
        const newY = currentY; // Keep Y fixed during dimension change
        // Update window bounds
        this.mainWindow.setBounds({
            x: newX,
            y: newY,
            width: newWidth,
            height: newHeight
        });
        // Update internal state
        this.windowPosition = { x: newX, y: newY };
        this.windowSize = { width: newWidth, height: newHeight };
        this.currentX = newX;
        this.currentY = newY;
    }
    createWindow() {
        if (this.mainWindow !== null)
            return;
        const primaryDisplay = electron_1.screen.getPrimaryDisplay();
        const workArea = primaryDisplay.workAreaSize;
        this.screenWidth = workArea.width;
        this.screenHeight = workArea.height;
        this.step = Math.floor(this.screenWidth / 10); // 10 steps for movement
        const initialWidth = 300; // Small initial width
        const initialHeight = 100; // Minimal initial height
        // 🎯 TOP-LEFT CORNER POSITION (for initial placement)
        const initialX = primaryDisplay.bounds.x + 0;
        const initialY = primaryDisplay.bounds.y + 0;
        this.currentX = initialX; // Start at the left
        this.currentY = initialY; // Start at the top
        const windowSettings = {
            width: initialWidth,
            height: initialHeight,
            minWidth: 300,
            maxWidth: 400, // Keep max width small
            minHeight: 100,
            maxHeight: 600, // Allow expansion downwards for content
            resizable: false, // Prevent manual resizing
            x: initialX,
            y: initialY,
            webPreferences: {
                nodeIntegration: true,
                contextIsolation: true,
                preload: node_path_1.default.join(__dirname, "preload.js")
            },
            show: false, // Use ready-to-show
            alwaysOnTop: true,
            frame: false,
            transparent: true,
            fullscreenable: false,
            hasShadow: true,
            backgroundColor: "#00000000",
            focusable: true
        };
        this.mainWindow = new electron_1.BrowserWindow(windowSettings);
        // this.mainWindow.webContents.openDevTools()
        this.mainWindow.setContentProtection(true);
        if (process.platform === "darwin") {
            this.mainWindow.setVisibleOnAllWorkspaces(true, {
                visibleOnFullScreen: true
            });
            this.mainWindow.setHiddenInMissionControl(true);
            this.mainWindow.setAlwaysOnTop(true, "screen-saver");
        }
        else if (process.platform === "win32") {
            // 🟢 FIX: Use type assertion for 'top-most' to solve TypeScript error
            this.mainWindow.setAlwaysOnTop(true, 'top-most');
            this.mainWindow.setFocusable(false);
        }
        else {
            this.mainWindow.setAlwaysOnTop(true, "normal");
        }
        this.mainWindow.setSkipTaskbar(true);
        this.mainWindow.loadURL(startUrl).catch((err) => {
            console.error("Failed to load URL:", err);
        });
        this.mainWindow.once('ready-to-show', () => {
            this.mainWindow?.showInactive(); // Show without stealing focus
            this.isWindowVisible = true;
        });
        const bounds = this.mainWindow.getBounds();
        this.windowPosition = { x: bounds.x, y: bounds.y };
        this.windowSize = { width: bounds.width, height: bounds.height };
        this.setupWindowListeners();
    }
    setupWindowListeners() {
        if (!this.mainWindow)
            return;
        this.mainWindow.on("move", () => {
            if (this.mainWindow) {
                const bounds = this.mainWindow.getBounds();
                this.windowPosition = { x: bounds.x, y: bounds.y };
                this.currentX = bounds.x; // Update currentX/Y on move
                this.currentY = bounds.y;
            }
        });
        this.mainWindow.on("resize", () => {
            if (this.mainWindow) {
                const bounds = this.mainWindow.getBounds();
                this.windowSize = { width: bounds.width, height: bounds.height };
            }
        });
        this.mainWindow.on("closed", () => {
            this.mainWindow = null;
            this.isWindowVisible = false;
            this.windowPosition = null;
            this.windowSize = null;
        });
    }
    getMainWindow() {
        return this.mainWindow;
    }
    isVisible() {
        return this.isWindowVisible;
    }
    hideMainWindow() {
        if (!this.mainWindow || this.mainWindow.isDestroyed()) {
            console.warn("Main window does not exist or is destroyed.");
            return;
        }
        const bounds = this.mainWindow.getBounds();
        this.windowPosition = { x: bounds.x, y: bounds.y };
        this.windowSize = { width: bounds.width, height: bounds.height };
        this.mainWindow.hide();
        this.mainWindow.setAlwaysOnTop(false);
        this.isWindowVisible = false;
    }
    showMainWindow() {
        if (!this.mainWindow || this.mainWindow.isDestroyed()) {
            console.warn("Main window does not exist or is destroyed.");
            return;
        }
        if (this.windowPosition && this.windowSize) {
            this.mainWindow.setBounds({
                x: this.windowPosition.x,
                y: this.windowPosition.y,
                width: this.windowSize.width,
                height: this.windowSize.height
            });
        }
        this.mainWindow.showInactive();
        // Re-assert Z-order
        if (process.platform === "win32") {
            this.mainWindow.setAlwaysOnTop(true, 'top-most'); // 🟢 FIX
        }
        else if (process.platform === "darwin") {
            this.mainWindow.setAlwaysOnTop(true, "screen-saver");
        }
        else {
            this.mainWindow.setAlwaysOnTop(true);
        }
        this.isWindowVisible = true;
    }
    toggleMainWindow() {
        if (this.isWindowVisible) {
            this.hideMainWindow();
        }
        else {
            this.showMainWindow();
        }
    }
    // New methods for window movement - Reinstated
    moveWindowRight() {
        if (!this.mainWindow)
            return;
        const windowWidth = this.windowSize?.width || 0;
        const halfWidth = windowWidth / 2;
        // Ensure currentX and currentY are numbers
        this.currentX = Number(this.currentX) || 0;
        this.currentY = Number(this.currentY) || 0;
        this.currentX = Math.min(this.screenWidth - windowWidth, // Corrected boundary check to use full width
        this.currentX + this.step);
        this.mainWindow.setPosition(Math.round(this.currentX), Math.round(this.currentY));
    }
    moveWindowLeft() {
        if (!this.mainWindow)
            return;
        // Ensure currentX and currentY are numbers
        this.currentX = Number(this.currentX) || 0;
        this.currentY = Number(this.currentY) || 0;
        this.currentX = Math.max(0, this.currentX - this.step);
        this.mainWindow.setPosition(Math.round(this.currentX), Math.round(this.currentY));
    }
    moveWindowDown() {
        if (!this.mainWindow)
            return;
        const windowHeight = this.windowSize?.height || 0;
        // Ensure currentX and currentY are numbers
        this.currentX = Number(this.currentX) || 0;
        this.currentY = Number(this.currentY) || 0;
        this.currentY = Math.min(this.screenHeight - windowHeight, this.currentY + this.step);
        this.mainWindow.setPosition(Math.round(this.currentX), Math.round(this.currentY));
    }
    moveWindowUp() {
        if (!this.mainWindow)
            return;
        // Ensure currentX and currentY are numbers
        this.currentX = Number(this.currentX) || 0;
        this.currentY = Number(this.currentY) || 0;
        this.currentY = Math.max(0, this.currentY - this.step);
        this.mainWindow.setPosition(Math.round(this.currentX), Math.round(this.currentY));
    }
}
exports.WindowHelper = WindowHelper;
//# sourceMappingURL=WindowHelper.js.map