import React, { useState, useEffect, useRef } from "react"
import { IoLogOutOutline } from "react-icons/io5"

interface QueueCommandsProps {
  onTooltipVisibilityChange: (visible: boolean, height: number) => void
  screenshots: Array<{ path: string; preview: string }>
}

const QueueCommands: React.FC<QueueCommandsProps> = ({
  onTooltipVisibilityChange,
  screenshots
}) => {
  const [isTooltipVisible, setIsTooltipVisible] = useState(false)
  const tooltipRef = useRef<HTMLDivElement>(null)

  // 💡 FIX 1: Add containerRef for outside click logic
  const containerRef = useRef<HTMLDivElement>(null)

  const [isRecording, setIsRecording] = useState(false)
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null)
  const [audioResult, setAudioResult] = useState<string | null>(null)
  const chunks = useRef<Blob[]>([])

  useEffect(() => {
    let tooltipHeight = 0
    if (tooltipRef.current && isTooltipVisible) {
      tooltipHeight = tooltipRef.current.offsetHeight + 10
    }
    onTooltipVisibilityChange(isTooltipVisible, tooltipHeight)

    // 💡 FIX 2: Implement handleClickOutside logic
    const handleClickOutside = (event: MouseEvent) => {
      // Close if click is outside the entire component (containerRef)
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsTooltipVisible(false);
      }
    };

    if (isTooltipVisible) {
      // Add listener only when visible to prevent conflicts
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      // Clean up listener when not visible
      document.removeEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };

  }, [isTooltipVisible, onTooltipVisibilityChange])

  const handleMouseEnter = () => {
    setIsTooltipVisible(true)
  }

  const handleMouseLeave = () => {
    // NOTE: We rely on handleClickOutside to close the tooltip,
    // but the original code had this function, which conflicts with 
    // the outside-click logic if the mouse just leaves.
    // For a 'hover to open, click outside to close' model, you might remove this.
    // However, I'll keep the original function here to be safe:
    // setIsTooltipVisible(false) 
  }

  const handleRecordClick = async () => {
    if (!isRecording) {
      // Start recording
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        const recorder = new MediaRecorder(stream)
        recorder.ondataavailable = (e) => chunks.current.push(e.data)
        recorder.onstop = async () => {
          const blob = new Blob(chunks.current, { type: chunks.current[0]?.type || 'audio/webm' })
          chunks.current = []
          const reader = new FileReader()
          reader.onloadend = async () => {
            // TypeScript Note: window.electronAPI is assumed to exist globally.
            // You may need to declare its type globally (e.g., in a .d.ts file) 
            // if TypeScript is complaining.
            const base64Data = (reader.result as string).split(',')[1]
            try {
              const result = await (window as any).electronAPI.analyzeAudioFromBase64(base64Data, blob.type)
              setAudioResult(result.text)
            } catch (err) {
              setAudioResult('Audio analysis failed.')
            }
          }
          reader.readAsDataURL(blob)
        }
        setMediaRecorder(recorder)
        recorder.start()
        setIsRecording(true)
      } catch (err) {
        setAudioResult('Could not start recording.')
      }
    } else {
      // Stop recording
      mediaRecorder?.stop()
      setIsRecording(false)
      setMediaRecorder(null)
    }
  }

  return (
    // 💡 FIX 3: Apply containerRef to the outermost element
    <div ref={containerRef} className="pt-1 w-fit">
      {/* 1. Stealthy Styling: Reduced opacity, padding/gap */}
      <div className="text-[10px] text-white/50 backdrop-blur-sm bg-black/30 rounded-md py-1 px-3 flex items-center justify-center gap-3">
        {/* Show/Hide */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] leading-none">Show/Hide</span>
          <div className="flex gap-0.5">
            {/* 2. Stealthy Styling: Smaller button, fainter text */}
            <button className="bg-white/5 hover:bg-white/10 transition-colors rounded-sm px-1 py-0.5 text-[10px] leading-none text-white/50">
              ⌘
            </button>
            <button className="bg-white/5 hover:bg-white/10 transition-colors rounded-sm px-1 py-0.5 text-[10px] leading-none text-white/50">
              B
            </button>
          </div>
        </div>

        {/* Screenshot */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] leading-none truncate">
            {screenshots.length === 0 ? "Take first screenshot" : "Screenshot"}
          </span>
          <div className="flex gap-0.5">
            <button className="bg-white/5 hover:bg-white/10 transition-colors rounded-sm px-1 py-0.5 text-[10px] leading-none text-white/50">
              ⌘
            </button>
            <button className="bg-white/5 hover:bg-white/10 transition-colors rounded-sm px-1 py-0.5 text-[10px] leading-none text-white/50">
              H
            </button>
          </div>
        </div>

        {/* Solve Command */}
        {screenshots.length > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] leading-none">Solve</span>
            <div className="flex gap-0.5">
              <button className="bg-white/5 hover:bg-white/10 transition-colors rounded-sm px-1 py-0.5 text-[10px] leading-none text-white/50">
                ⌘
              </button>
              <button className="bg-white/5 hover:bg-white/10 transition-colors rounded-sm px-1 py-0.5 text-[10px] leading-none text-white/50">
                ↵
              </button>
            </div>
          </div>
        )}

        {/* Voice Recording Button */}
        <div className="flex items-center gap-1.5">
          <button
            className={`bg-white/5 hover:bg-white/10 transition-colors rounded-sm px-1.5 py-0.5 text-[10px] leading-none text-white/50 flex items-center gap-0.5 ${isRecording ? 'bg-red-500/50 hover:bg-red-500/70 text-white' : ''}`}
            onClick={handleRecordClick}
            type="button"
          >
            {isRecording ? (
              <span className="animate-pulse">● Stop Rec</span>
            ) : (
              <span>🎤 Record</span>
            )}
          </button>
        </div>

        {/* Question mark with tooltip */}
        <div
          className="relative inline-block"
          onMouseEnter={handleMouseEnter}
          // The onMouseLeave conflicts with the outside click logic if a user 
          // wants to click something inside the component but outside the tooltip. 
          // For a click-outside-to-close model, this should often be removed.
          onMouseLeave={handleMouseLeave}
        >
          {/* Smaller circle size and fainter text */}
          <div className="w-4 h-4 rounded-full bg-white/5 hover:bg-white/10 backdrop-blur-sm transition-colors flex items-center justify-center cursor-help z-10">
            <span className="text-[10px] text-white/50">?</span>
          </div>

          {/* Tooltip Content */}
          {isTooltipVisible && (
            <div
              ref={tooltipRef}
              className="absolute top-full right-0 mt-1 w-64"
            >
              {/* Tooltip must be readable, font size reduced to 10px */}
              <div className="p-2 text-[10px] bg-black/90 backdrop-blur-md rounded-md border border-white/10 text-white/90 shadow-lg">
                <div className="space-y-3">
                  <h3 className="font-medium truncate">Keyboard Shortcuts</h3>
                  <div className="space-y-2">
                    {/* Toggle Command */}
                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span className="truncate">Toggle Window</span>
                        <div className="flex gap-0.5 flex-shrink-0">
                          <span className="bg-white/10 px-1 py-0.5 rounded text-[8px] leading-none">⌘</span>
                          <span className="bg-white/10 px-1 py-0.5 rounded text-[8px] leading-none">B</span>
                        </div>
                      </div>
                      <p className="text-[8px] leading-relaxed text-white/70 truncate">
                        Show or hide this window.
                      </p>
                    </div>
                    {/* Screenshot Command */}
                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span className="truncate">Take Screenshot</span>
                        <div className="flex gap-0.5 flex-shrink-0">
                          <span className="bg-white/10 px-1 py-0.5 rounded text-[8px] leading-none">⌘</span>
                          <span className="bg-white/10 px-1 py-0.5 rounded text-[8px] leading-none">H</span>
                        </div>
                      </div>
                      <p className="text-[8px] leading-relaxed text-white/70 truncate">
                        Take a screenshot of the problem description. The tool will extract and analyze the problem.
                      </p>
                    </div>

                    {/* Solve Command */}
                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span className="truncate">Solve Problem</span>
                        <div className="flex gap-0.5 flex-shrink-0">
                          <span className="bg-white/10 px-1 py-0.5 rounded text-[8px] leading-none">⌘</span>
                          <span className="bg-white/10 px-1 py-0.5 rounded text-[8px] leading-none">↵</span>
                        </div>
                      </div>
                      <p className="text-[8px] leading-relaxed text-white/70 truncate">
                        Generate a solution based on the current problem.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Separator */}
        <div className="mx-1 h-3 w-px bg-white/10" />

        {/* Sign Out Button - Fainter red and smaller icon */}
        <button
          className="text-red-500/50 hover:text-red-500/70 transition-colors hover:cursor-pointer"
          title="Sign Out"
          onClick={() => (window as any).electronAPI.quitApp()}
        >
          <IoLogOutOutline className="w-3 h-3" />
        </button>
      </div>
      {/* Audio Result Display */}
      {audioResult && (
        <div className="mt-1 p-1 bg-white/10 rounded text-white text-[10px] max-w-md">
          <span className="font-semibold">Audio Result:</span> {audioResult}
        </div>
      )}
    </div>
  )
}
export default QueueCommands